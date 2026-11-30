# Data Model and Rules

PostgreSQL 15+. All primary keys are UUIDs (`gen_random_uuid()` from `pgcrypto`). Enum-like fields use `CHECK` constraints rather than native enum types. There is no ORM — SQL lives in `code/backend/src/models/`. The schema below is the result of running migrations `001`–`011`: **15 tables**.

## Entity relationships

```mermaid
erDiagram
  users ||--o| farmer_profiles : has
  users ||--o{ resources : lists
  resources ||--o{ resource_availability : "open windows"
  resources ||--o{ bookings : receives
  users ||--o{ bookings : requests
  bookings ||--o{ booking_group_members : splits
  users ||--o{ breakdown_reports : reports
  users ||--o{ breakdown_reports : "assigned to"
  users ||--o{ labour_requests : posts
  labour_requests ||--o{ labour_applications : receives
  users ||--o{ labour_applications : submits
  users ||--o{ labour_offers : advertises
  users ||--o{ ledger_entries : records
  schemes ||--o{ scheme_applications : "interest saved"
  users ||--o{ scheme_applications : saves
  users ||--o{ insurance_claims : files
  insurance_claims ||--o{ claim_documents : attaches
```

## Tables

### Identity
**`users`** — `id`, `name` (100), `phone` (15, **unique**, login key), `email` (100, unique, optional), `password_hash`, `role` (`farmer`/`provider`/`labourer`/`admin`), `provider_type` (`farmer`/`mechanic`/null), `region` (100), `is_active` (default true), `created_at`.

**`farmer_profiles`** — `user_id` (PK, FK→users, cascade), `land_size` decimal(6,2), `primary_crop` (50), `region`. *Defined but not read or written by any API today.*

### Equipment and repairs
**`resources`** — `provider_id`→users, `type` (`tractor`/`harvester`/`pump`/`rotavator`/`trailer`/`service`), `description`, `usage_charge` decimal(8,2) per day, `latitude`/`longitude` decimal(9,6), `is_active` (soft delete), `created_at`.

**`resource_availability`** — `resource_id`→resources, `start_time`, `end_time`.

**`bookings`** — `resource_id`, `farmer_id`, `status` (`pending`/`accepted`/`rejected`/`completed`, default `pending`), `start_time`, `end_time`, `is_group_booking`, `created_at`.

**`booking_group_members`** — `booking_id`, `farmer_id`. The member IDs are not checked against `users` roles or de-duplicated by the API.

**`breakdown_reports`** — `farmer_id`, `equipment_type` (free text, 50), `description`, `latitude`/`longitude`, `required_time`, `status` (`open`/`accepted`/`rejected`/`in_progress`/`resolved`), `assigned_provider_id`, `rating` (1–5), `rating_comment`, `created_at`. The API never sets `rejected`; rejecting returns a report to `open`.

### Farm operations
**`labour_requests`** — `farmer_id`, `work_type` (50), `workers_needed`, `work_date`, `duration_days`, `latitude`/`longitude`, `location_name` (120), `budget_per_worker`, `notes`, `status` (`open`/`matched`/`completed`), `created_at`. The API sets only `open` and `matched`.

**`labour_applications`** — `request_id`, `worker_id`, `message` (500), `status` (`pending`/`accepted`/`rejected`), `created_at`; **unique** `(request_id, worker_id)`.

**`labour_offers`** — `worker_id`, `work_type`, `available_from`, `available_to` (≥ from), `location_name`, `region`, `wage_per_day`, `notes`, `is_active`. *Table and index exist; no endpoint uses it yet.*

**`ledger_entries`** — `farmer_id`, `entry_type` (`expense`/`revenue`), `category` (`seeds`/`fertilizer`/`labour`/`fuel`/`machinery`/`transport`/`produce_sale`), `amount` decimal(10,2), `crop_cycle` (free text, 50), `entry_date`, `notes`, `created_at`.

### Benefits and claims
**`schemes`** — `name` (150), `description`, `eligibility_rules` JSONB (**used**), `required_documents` TEXT[], `is_active`, `last_updated`, `created_at`, `created_by`→users. A second JSONB column `eligibility_criteria` was added by migration 009 and copied from `eligibility_rules`; no code reads it.

**`scheme_applications`** — `farmer_id`, `scheme_id`, `status` (`eligible`/`applied`/`under_review`/`approved`/`rejected`), timestamps; **unique** `(farmer_id, scheme_id)`. The API only ever writes `applied` (saved interest).

**`insurance_claims`** — `farmer_id`, `crop`, `incident_date`, `latitude`/`longitude`, `damage_description`, `supporting_details`, `status` (`draft`/`submitted`/`documents_pending`/`under_review`/`approved`/`rejected`), `submitted_at`, `updated_at`.

**`claim_documents`** — `claim_id`, `file_url` (text), `uploaded_at`.

### `eligibility_rules` JSON
```json
{ "regions": ["Punjab", "Haryana"], "maxLandSize": 2, "minLandSize": 0.5 }
```
Only `regions` affects matching. `maxLandSize`/`minLandSize` (hectares) are shown to the user but not enforced. An empty object means "check official guidelines".

## Indexes

`labour_requests(status, work_date)`, `labour_requests(farmer_id, created_at DESC)`, `ledger_entries(farmer_id, entry_date DESC)`, `labour_applications(request_id, status)`, `labour_offers(is_active, region, available_from, available_to)`, `resources(provider_id)`, `resources(is_active)`, partial `bookings(resource_id, start_time, end_time) WHERE status='accepted'`, `schemes(is_active, name)`, `insurance_claims(farmer_id, updated_at DESC)`, `claim_documents(claim_id, uploaded_at DESC)`, unique `scheme_applications(farmer_id, scheme_id)`.

## Migration history

| File | Change |
|---|---|
| 001 | `users`, `farmer_profiles` (roles: farmer/provider/admin) |
| 002 | `resources`, `resource_availability` |
| 003 | `bookings`, `booking_group_members`, `breakdown_reports` |
| 004 | `labour_requests`, `ledger_entries` |
| 005 | `schemes`, `scheme_applications`, `insurance_claims`, `claim_documents` |
| 006 | Breakdown assignment, required time, rating; widened status check |
| 007 | `users.provider_type` |
| 008 | Labour/ledger extra columns, `labour_applications`, indexes |
| 009 | Adds `labourer` role, `users.is_active`, scheme columns/indexes, `labour_offers`, claim `submitted_at`/`updated_at` and wider status set |
| 010 | `resources.is_active`; seeds 5 schemes (PM-KISAN, PMFBY, KCC, PM Kisan Maan Dhan, Agriculture Infrastructure Fund) if absent |
| 011 | `insurance_claims.supporting_details`, claim documents index |

**Running migrations.** `npm run migrate` executes *every* file, in name order, on every run — there is no applied-migrations table. This works only because each file is idempotent. Write new migrations the same way and never edit an old file after it has run on a shared database. Migrations are not wrapped in a transaction per file, so a failure part-way leaves earlier statements applied.

## Business rules (as implemented)

**Accounts**
- Phone number is the unique login identifier. Admin accounts cannot self-register.
- Deactivated users are rejected on the next request; there is no reactivation path in the API.

**Equipment**
- Providers manage only their own listings; "delete" is a soft retire and retired listings disappear from search.
- Booking creation requires the farmer role, a start before end, a window inside declared availability (if any), and no overlap with an accepted booking. Pending requests do not block one another; the provider's accept re-checks overlaps.
- Only the resource's provider can accept, reject or complete its bookings.

**Repairs**
- The first provider to accept an open report wins (`WHERE status='open'`). Only the assignee can progress it. Only the reporting farmer can rate, and only once resolved (re-rating overwrites).

**Labour**
- Farmers post; applicants apply once per request (re-apply resets to pending). Owners (or admins) decide. A request is `matched` as soon as one applicant is accepted, regardless of `workers_needed`.

**Ledger**
- Entries are visible only to their farmer. Revenue must be `produce_sale`; expenses may use any category. Season totals are grouped by the free-text `crop_cycle`, so "Wheat Rabi 2026" and "wheat rabi 2026" are different seasons.

**Schemes and claims**
- Scheme matching is advisory, not an approval decision. "Save interest" records intent only.
- Claims organise incident details and document links; AgriAid does not adjudicate or pay claims. Admin status changes reflect an internal review stage, not an insurer decision.
- `file_url` is stored as supplied. Use private, access-controlled storage for real claim documents; never expose sensitive files through public URLs.
