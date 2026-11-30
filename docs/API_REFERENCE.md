# API Reference

Base URL (local): `http://localhost:4000/api`. All bodies are JSON. Protected endpoints need `Authorization: Bearer <jwt>`.

**Access legend:** *Public* = no token · *Auth* = any active signed-in user · otherwise the named role(s).

## Conventions

Errors share one shape:

```json
{ "error": { "code": "VALIDATION_ERROR", "message": "human readable text" } }
```

| Status | Code(s) | Meaning |
|---|---|---|
| 400 | `VALIDATION_ERROR` | Missing/invalid input |
| 401 | `UNAUTHORIZED`, `INVALID_CREDENTIALS` | No/invalid/expired token, deactivated or deleted account, bad login |
| 403 | `FORBIDDEN` | Valid user, wrong role or not the owner |
| 404 | `NOT_FOUND`, `NOT_AVAILABLE` | Record missing (or not visible to you) |
| 409 | `PHONE_TAKEN`, `BOOKING_CONFLICT`, `OUTSIDE_AVAILABILITY`, `ALREADY_CLAIMED` | State conflict |
| 500 | `INTERNAL_ERROR` | Unhandled error (generic message when `NODE_ENV=production`) |
| 503 | `SERVICE_UNAVAILABLE` | Database unreachable during token check |

List endpoints return `{ "results": [...] }`. Request bodies are limited to 64 kB. A malformed UUID in a path currently produces a 500 rather than a 400/404 (see [KNOWN_ISSUES.md](KNOWN_ISSUES.md)). Dates are ISO-8601; timestamps are stored without time zone.

---

## Foundation

### `GET /health` — Public
`200 { "status": "ok" }`

### `POST /auth/register` — Public
| Field | Required | Notes |
|---|---|---|
| `name`, `phone`, `password`, `role` | yes | `role` ∈ `farmer`, `provider`, `labourer`. `admin` → 403 |
| `providerType` | if `role=provider` | `farmer` (equipment owner) or `mechanic` |
| `region`, `email` | no | |

`201 { id, name, role, providerType, token }` · `409 PHONE_TAKEN` if the phone exists. Passwords are bcrypt-hashed (cost 10). No length/format rules are enforced.

### `POST /auth/login` — Public
Body `{ phone, password }` → `200 { token, role }`. Token lifetime is 7 days. Deactivated accounts get the same `401 INVALID_CREDENTIALS` as a wrong password.

### `GET /profile` — Auth
`200 { id, name, phone, email, role, provider_type, region, created_at }`

### `PATCH /profile` — Auth
Body `{ name (required), region }`. Only these two fields are updated; `email` and farm details are ignored. Returns the updated user.

---

## Resources (equipment and services)

Types: `tractor`, `harvester`, `pump`, `rotavator`, `trailer`, `service`. `usage_charge` is per day (₹).

| Method & path | Access | Description |
|---|---|---|
| `GET /resources` | Public | Active listings. Query: `type`, `provider_id`, `available_from` + `available_to` (both needed; returns resources with a window fully covering the range). Each row includes `provider_name`, `provider_region`, `times_booked` (completed bookings; returned as a string) |
| `POST /resources` | provider | Body `type`, `usage_charge` (required, must be non-zero), `description`, `latitude`, `longitude` → `201` listing |
| `PATCH /resources/:id` | provider (owner) | Any of `type`, `description`, `usage_charge` (≥ 0). `404` if not yours or already retired |
| `DELETE /resources/:id` | provider (owner) | Soft delete (`is_active=false`) → `204` |
| `GET /resources/:id/availability` | Public | Availability windows, oldest first |
| `POST /resources/:id/availability` | provider (owner) | Body `{ start_time, end_time }`, start must precede end → `201` window |

**Availability rule.** If a resource has *no* windows it is treated as always available. Once any window exists, a booking must fit entirely inside a single window.

---

## Bookings

| Method & path | Access | Description |
|---|---|---|
| `GET /bookings` | Auth | Providers: bookings on their resources (adds `farmer_name`, `farmer_phone`). Everyone else: their own bookings as a farmer (adds `provider_name`). Group bookings include `group_members` |
| `POST /bookings` | farmer | Body `resource_id`, `start_time`, `end_time` (required); `is_group_booking`, `group_member_ids[]` (user IDs). Creates a `pending` booking → `201` |
| `PATCH /bookings/:id` | provider (owner of the resource) | Body `{ status }` ∈ `accepted`, `rejected`, `completed` |

Errors: `409 OUTSIDE_AVAILABILITY` (outside declared windows); `409 BOOKING_CONFLICT` (overlaps an **accepted** booking — checked inside a transaction with `FOR UPDATE`, and again when accepting). Pending bookings never block each other; only accepted ones do. There is no transition validation (e.g. a rejected booking can be set to accepted).

---

## Repairs (breakdowns)

Status flow: `open → accepted → in_progress → resolved`. A provider can reject an accepted job, which clears the assignment and returns it to `open`.

| Method & path | Access | Description |
|---|---|---|
| `POST /breakdowns` | farmer | Body `equipment_type` (required), `description`, `latitude`, `longitude`, `required_time` → `201 { report, nearby_mechanics[] }` |
| `GET /breakdowns` | Auth | Reports filed by the caller, with `mechanic_name`/`mechanic_phone` once assigned |
| `GET /breakdowns/provider` | provider | Open reports plus those assigned to the caller (adds farmer name/phone) |
| `PATCH /breakdowns/:id/accept` | provider | Claims an `open` report; `409 ALREADY_CLAIMED` otherwise |
| `PATCH /breakdowns/:id/reject` | provider (assignee) | Releases to `open` |
| `PATCH /breakdowns/:id/status` | provider (assignee) | Body `{ status }` ∈ `in_progress`, `resolved` |
| `POST /breakdowns/:id/rate` | farmer (reporter) | Body `{ rating 1–5, comment }`; only on `resolved` reports |

`nearby_mechanics` are users who own a `service`-type listing, each with `avg_rating`, `total_ratings`, `jobs_completed`. When the report has coordinates they gain `distance_km` (haversine) and are sorted nearest first; otherwise the list is unranked. Any provider (not just `provider_type=mechanic`) can see and accept the open queue.

---

## Labour

| Method & path | Access | Description |
|---|---|---|
| `POST /labour-requests` | farmer | Body `work_type`, `workers_needed` (≥1), `work_date` (not in the past), `duration_days` (≥1); optional `latitude` (±90), `longitude` (±180), `location_name`, `budget_per_worker` (≥0), `notes` → `201` |
| `GET /labour-requests/nearby` | Auth | Other people's `open` requests. Query `latitude`, `longitude`, `radius_km` (1–200, default 50). The radius filter applies only when both coordinates are given; requests without coordinates are always included. Adds `distance_km`, `my_application_status` |
| `GET /labour-requests/mine` | Auth | Caller's requests with `application_count` |
| `POST /labour-requests/:id/applications` | Auth (not the owner) | Body `{ message }`. Request must be `open`. Re-applying resets the application to `pending` |
| `GET /labour-requests/:id/applications` | request owner or admin | Applicants with name, phone, region |
| `PATCH /labour-requests/applications/:applicationId` | request owner or admin | Body `{ status }` ∈ `accepted`, `rejected`. The request becomes `matched` while at least one application is accepted, else `open` |

---

## Farm ledger (farmer only; always scoped to the caller)

Categories: `seeds`, `fertilizer`, `labour`, `fuel`, `machinery`, `transport`, `produce_sale`. `entry_type` is `expense` or `revenue`; revenue must use `produce_sale`.

| Method & path | Description |
|---|---|
| `POST /ledger` | Body `entry_type`, `category`, `amount` (> 0), `entry_date` (required); `crop_cycle`, `notes` → `201` |
| `GET /ledger` | Optional `?crop_cycle=`. Returns `{ results: [...], summary: [{ crop_cycle, revenue, expense, net }] }`. `summary` always covers every cycle (entries with no cycle appear as `Unassigned`) |
| `PATCH /ledger/:id` | Full replacement — send all of the POST fields |
| `DELETE /ledger/:id` | `204` |

---

## Schemes (advisory)

| Method & path | Access | Description |
|---|---|---|
| `GET /schemes` | Auth | Active schemes |
| `GET /schemes/eligible` | Auth | Active schemes plus `region_match`, `eligible` and `eligibility_summary`. Matching is **only** by region: if `eligibility_rules.regions` is a non-empty array, the user's `region` must equal one entry exactly (case-sensitive) |
| `POST /schemes/:id/applications` | farmer | Records interest (`status: applied`). Calling twice is harmless. This does **not** apply to the government |

`eligibility_rules` may also hold `maxLandSize` / `minLandSize`; these appear in the summary text but are not enforced.

---

## Insurance claims

| Method & path | Access | Description |
|---|---|---|
| `GET /claims` | farmer / admin | Farmers: own claims with a `documents[]` array. Admin: all claims with `farmer_name` (no documents). Others → 403 |
| `POST /claims` | farmer | Body `crop`, `incident_date`, `damage_description` (required); `latitude`, `longitude`, `supporting_details`. Created with status `submitted` |
| `POST /claims/:id/documents` | claim owner or admin | Body `{ file_url }`. Stores the URL string only; no file upload |

Claim statuses: `draft`, `submitted`, `documents_pending`, `under_review`, `approved`, `rejected`.

---

## Administration (admin only — everything under `/admin` returns 403 otherwise)

| Method & path | Description |
|---|---|
| `GET /admin/schemes` | All schemes, including retired |
| `POST /admin/schemes` | Body `name` (required), `description`, `eligibility_rules` (JSON object), `required_documents` (string array) |
| `PATCH /admin/schemes/:id` | Partial update of the same fields plus `is_active` (retire/restore) |
| `GET /admin/claims` | All claims with `farmer_name`, `region` |
| `PATCH /admin/claims/:id` | Body `{ status }` ∈ `under_review`, `documents_pending`, `approved`, `rejected` |
| `GET /admin/users` | All users (no password hash) |
| `PATCH /admin/users/:id/deactivate` | Sets `is_active=false`; an admin cannot deactivate themselves. There is no reactivate endpoint |

---

## Environment-dependent behaviour

- **CORS:** allowed origins come from `CLIENT_ORIGIN` (comma-separated); default `http://localhost:5173`.
- **Auth check cost:** every protected request re-reads the user row, so deactivation takes effect immediately, but each call costs one extra query.
