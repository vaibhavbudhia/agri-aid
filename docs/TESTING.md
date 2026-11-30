# Testing

Results below were obtained on 30 November 2026 by running the suites against the code in this repository (Node 18+, fresh `npm install`).

## Summary

| Suite | Command | Result |
|---|---|---|
| Backend smoke tests (`node:test`) | `cd code/backend && npm test` | **6 / 6 pass** |
| Frontend unit tests (Vitest) | `cd code/frontend && npm test` | **2 / 4 pass, 2 fail** |
| Frontend production build | `npm run build` | Succeeds (52 modules, JS ≈ 230 kB / 67 kB gzip) |

There is **no CI workflow** in the repository (the README and week-3 journal mention `.github/workflows/ci.yml`; it is not present) and no integration tests that touch a database.

## Backend tests

`test/health.test.js`, `test/resources.test.js` only assert that controllers, middleware and `booking.model` **export the expected functions**. They need no database and do not exercise HTTP routes, validation, authorisation or SQL. In particular, the booking-conflict behaviour described in the journals was verified manually, not by an automated test.

## Live API spot checks (30 Nov 2026)

I ran the migrations twice on a scratch PostgreSQL 16 database (both runs succeeded: 15 tables, 5 seeded schemes) and exercised the API directly. Confirmed: registering `admin` → 403; `usage_charge: 0` on create → 400; farmer token on `/admin/users` → 403; provider token on `/ledger` → 403; no token → 401; admin setting a claim to `submitted` → 400; a non-UUID booking id → 500; a ledger PATCH without `amount` → 200 (should be 400); two concurrent accepts of overlapping bookings → one 200, one 409. These were one-off checks, not committed tests.

## Frontend tests

| Test | Status | Cause |
|---|---|---|
| `ResourceSearch › lists resources … for a farmer` | Fails | The test waits for the text `tractor`, which already exists in the type-filter `<option>` before listings load, so the next assertion (`Mahindra 575`) runs too early. Waiting on `/Mahindra 575/` instead makes it pass |
| `ResourceSearch › shows an empty state` | Passes | |
| `ResourceSearch › lets a provider list a resource` | Passes | |
| `Dashboard › greets the farmer by first name` | Fails | `Layout` now renders the sidebar, so the name appears twice (greeting and user card) and `findByText` throws on multiple matches. Using `findAllByText` or a heading query makes it pass |

Both failures are test defects, not application defects; I confirmed each by running a patched copy of the test, which passed. The fix has not been applied to the repository tests.

## Coverage gaps (highest value first)

1. Booking overlap and availability rules (`booking.model`, `bookings.controller`) — needs a test database.
2. Role and ownership enforcement: farmer-only, provider-only, admin-only routes; cross-user access to ledger, claims, labour applications.
3. Auth: register/login validation, duplicate phone, deactivated user rejected, admin registration blocked.
4. Ledger arithmetic (`summary` net = revenue − expense) and revenue/category rules.
5. Labour radius filtering and application → request status transitions.
6. Scheme region matching.
7. Frontend pages other than Dashboard/ResourceSearch (none tested), including `Protected` redirects.

**Suggested approach:** add `supertest`, run against a disposable Postgres (a CI service container or local database) after `npm run migrate`, and export the Express `app` from a separate file so tests can import it without calling `listen` (currently `server.js` listens on import).

## Manual end-to-end checklist

Use four accounts: farmer A, farmer B, equipment provider P, mechanic M (a provider who lists a `service`), plus a labourer L and an admin.

1. **Auth** — register A, P, M, L; log in; confirm `/dashboard` greets by name. Try registering with an existing phone (expect "already registered"). Try a wrong password.
2. **Listing** — as P, list a tractor at ₹1200/day; add an availability window; edit the charge; confirm A can see it under *Explore equipment*.
3. **Booking** — A requests a slot inside the window → `pending`. A request outside the window is refused. P accepts. Farmer B requesting an overlapping time gets a conflict message. P marks it completed; A's dashboard "Total spent" updates.
4. **Group booking** — A books with a second farmer's user ID in the group field; the member name appears on the booking.
5. **Repair** — M lists a `service` resource. A reports a breakdown with coordinates → M appears under "Nearby mechanics". M accepts → starts → resolves; A rates; the rating shows on M's queue.
6. **Labour** — A posts a requirement; L sees it under *Nearby open work* and applies; A (via `GET /labour-requests/:id/applications`) accepts; the request shows as `matched`. *(The UI has no screen for the farmer to review applicants — see [KNOWN_ISSUES.md](KNOWN_ISSUES.md).)*
7. **Ledger** — add expenses and a sale under the same crop season; totals and per-season net are correct; edit and delete work; another farmer cannot see these entries.
8. **Schemes** — set region on A's profile to a value matching a scheme's `regions` rule (create one as admin), and confirm "Region match"; save interest.
9. **Claims** — A files a claim; admin sets it to *Under review* then *Documents needed*; A sees the new status.
10. **Admin** — publish, edit and retire a scheme; deactivate a user and confirm that user's next request fails with 401 and login is refused.
11. **Security spot checks** — call `/api/admin/users` with a farmer token (403); call `/api/ledger` with a provider token (403); call any protected route with no token (401).

## Performance target

The proposal targets < 2 s response for 95 % of search/matching requests. No latency logging or load test exists; measure with a tool such as `autocannon` against `GET /api/resources` and `GET /api/schemes/eligible` and record the results here.
