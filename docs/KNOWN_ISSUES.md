# Known Issues and Gaps

Every item was found by reading the source or running the suites on 30 November 2026. Security items carry the IDs used in [SECURITY.md](SECURITY.md).

## A. Defects (behaviour is wrong today)

| # | Where | Problem | Suggested fix |
|---|---|---|---|
| D1 | `AdminDashboard.jsx` ↔ `admin.controller.js` | The claim status dropdown offers **Submitted**, but `PATCH /admin/claims/:id` rejects `submitted` (400, verified). Choosing it shows an error | Remove the option from the UI or allow the status in the controller |
| D2 | `bookings.controller.js` | **Potential race, not reproduced.** Accepting a booking is a plain check followed by an update with no lock, so by inspection two overlapping requests accepted at the same instant could both succeed (S3). A test firing two concurrent accepts returned one `200` and one `409`, so the conflict check worked in that run; the window is small and timing-dependent | Transaction + advisory lock, or an exclusion constraint; add a concurrency test |
| D3 | `ledger.controller.js` (PATCH) | A missing `amount` becomes `Number(undefined)` = `NaN`; `NaN <= 0` is false, so validation passes. Verified: the request returns **200** instead of 400 and the `NaN` is passed to the database | Use `!(Number(amount) > 0)` (POST is protected by an earlier `!amount` check) |
| D4 | `resources.controller.js` | `POST /resources` treats `usage_charge: 0` as missing (400) while `PATCH` allows 0; `latitude`/`longitude` of `0` are stored as null (`\|\|`) | Check `== null`, not falsiness; same in `breakdown.model`, `claim` controller |
| D5 | Several routes | Non-UUID path ids cause a Postgres error → 500 (S8). Verified with `PATCH /bookings/abc` | Validate ids |
| D6 | `Dashboard.jsx` | A provider's "Live listings" counts only the three listings fetched for the preview, so it never exceeds 3. "Total spent" sums `usage_charge` of completed bookings without multiplying by days | Fetch counts separately; compute cost from the booking duration |
| D7 | `Navbar.jsx`, `ResourceSearch.jsx` | Admins see *Explore equipment* and *Report breakdown* in the sidebar, and **Book now** appears for any non-provider who opens the resources page, though the API allows only farmers → every attempt returns 403 | Hide these for non-farmers |
| D8 | `breakdown.model.js` | `reject` and `updateStatus` do not check the current status, so an assignee can reopen or change a resolved job; ratings can be overwritten | Enforce allowed transitions (S10) |
| D9 | `labour.controller.js` / model | A request becomes `matched` after the *first* accepted applicant even if `workers_needed` is larger; `completed` status is never set | Compare accepted count with `workers_needed`; add a completion action |
| D10 | `schemes.model.js` | Region match is an exact, case-sensitive string comparison (`"punjab"` ≠ `"Punjab"`) and `maxLandSize`/`minLandSize` are shown but not applied | Normalise regions; apply land-size rules using farmer land size |
| D11 | `ResourceSearch.test.jsx`, `Dashboard.test.jsx` | Two frontend tests fail because of test defects ([TESTING.md](TESTING.md)) | Wait for the description text; use `findAllByText` |

## B. Specified but not wired up

| # | Item | State |
|---|---|---|
| G1 | Applicant review for labour | API exists (`GET/PATCH …/applications`); the Labour page has no UI to view or accept applicants, only a response count |
| G2 | `labour_offers` | Table and index exist; no API or UI. Labourers cannot advertise availability |
| G3 | `farmer_profiles` (land size, primary crop) | Never read or written. `Profile.jsx` collects email, crop and farm size but is **not routed**, and `PATCH /profile` ignores those fields. Land size is therefore unavailable to scheme matching |
| G4 | Claim documents | Stored as URL strings; there is no upload UI, no list of documents in the Claims page, and admins do not see documents. The proposal called for photo upload to Supabase Storage |
| G5 | `schemes.eligibility_criteria` | Duplicate JSONB column added in 009; unused. `scheme_applications` statuses other than `applied` are never used |
| G6 | `insurance_claims.draft` status | Claims are created directly as `submitted`; no draft flow |
| G7 | Booking lifecycle | No cancel by farmer, no reschedule by provider, no notifications (proposal core workflow steps 4–5). Pending requests cannot be withdrawn |
| G8 | Maps | Coordinates are typed by hand; the proposal's Leaflet/OpenStreetMap integration and pin-drop fallback are absent |
| G9 | Dual role | The proposal described one person acting as both farmer and provider; the implementation requires two accounts |
| G10 | Provider listing expiry | "Auto-expire stale listings" (risk R2) is not implemented |
| G11 | Transport pooling to mandis | Mentioned in the proposal; only generic group booking exists |
| G12 | Localisation / regional languages | Stretch goal; all strings are hard-coded English |
| G13 | Support page | Static placeholder |
| G14 | Seeds and pagination | No seed script for demo users/listings; list endpoints are unpaginated |

## C. Consistency issues in the repository

| # | Item |
|---|---|
| C1 | `README.md` is out of date: it says labour, ledger, schemes, claims and admin are "scaffolded but not implemented" and stubbed (501), refers to "13 tables" and "5 SQL files", lists "9 route files", and cites a `.github/workflows/ci.yml` that is not in the repository. It also claims conflict detection is tested, but the automated tests only check exports. Update it to match [PLAN.md](PLAN.md) |
| C2 | Code comments still say "Labour, ledger, schemes, claims, and admin remain 501 stubs" (`server.js`), and `package.json` description reads "Foundation phase" with version `0.2.0` |
| C3 | `.env.example` omits `CLIENT_ORIGIN` and `NODE_ENV` |
| C4 | Journals stop at week 4; `journals/1024030285-anisa/index.md` links only to week 1, and other indexes link only to week 1 though week 3–4 files exist. Weeks 5+ (labour, ledger, benefits, admin) are not logged |
| C5 | Proposal says Tailwind CSS, Jest, Supertest and Postman; the implementation uses hand-written CSS, `node:test` and Vitest |
| C6 | Migration 009 re-declares `land_size`/`primary_crop` with different sizes, but because the columns already exist the change has no effect (`land_size` stays `DECIMAL(6,2)`, `primary_crop` `VARCHAR(50)`) |
| C7 | `migrate.js` has no applied-migrations table; the "never edit a run migration" rule depends on idempotent SQL |
| C8 | `frontend/dist/` is present in the archive although it is git-ignored |
| C9 | Backend files written in 2026-10/11 use a dense single-line style that is hard to review and diff |
| C10 | The frontend does not handle expired tokens globally: a 401 shows an error message instead of redirecting to login |

## D. Suggested priority
1. Rotate credentials and stop shipping `.env` (S1); require `JWT_SECRET` (S2).
2. Add integration tests, including a concurrent-accept test, and make booking acceptance race-safe (D2).
3. Fix D1, D3, D4, D7 (quick wins) and the two failing frontend tests (D11).
4. Add labour applicant review UI (G1) and routed profile page with farm details (G3) so scheme matching is meaningful.
5. Private storage for claim documents (G4, S6).
6. Update the README and add CI ([DEPLOYMENT.md](DEPLOYMENT.md)).
