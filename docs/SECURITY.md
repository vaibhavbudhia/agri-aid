# Security

Reviewed against the code on 30 November 2026. This is a code review, not a penetration test.

## Controls in place

| Area | Control |
|---|---|
| Passwords | bcrypt (cost 10); hashes never returned by the API |
| Sessions | Signed JWT (`{id, role}`, 7 days). Every request re-checks the user in the database, so deactivated or deleted accounts are locked out immediately and role changes take effect without re-login |
| Authorisation | Role checks in controllers; ownership enforced in SQL or controller (listings, bookings, breakdown assignee, labour-request owner, ledger rows, claims). `/admin/*` requires `role === 'admin'` at router level |
| Privilege escalation | `POST /auth/register` rejects `role: "admin"` with 403 |
| SQL injection | All queries are parameterised (`$1…`); no user input is concatenated into SQL (the only dynamic fragments are fixed strings built by the code) |
| Error leakage | With `NODE_ENV=production` the 500 handler returns a generic message |
| Login enumeration | Wrong phone, wrong password and deactivated account return the same 401 message |
| Input size | JSON body limited to 64 kB |
| Privacy | Ledger and claims are scoped to the owning farmer; admin sees claims but not ledgers |
| Git hygiene | `.env`, `node_modules`, `dist` are git-ignored |

## Findings

Severity is the reviewer's judgement for a public deployment. IDs are referenced in [KNOWN_ISSUES.md](KNOWN_ISSUES.md).

| ID | Severity | Finding | Recommendation |
|---|---|---|---|
| S1 | **High** | The project archive contains a populated `code/backend/.env` with a real Supabase connection string and JWT secret. It is git-ignored, but any zip/share of the folder leaks it | Treat as exposed if the archive left the team: rotate the Supabase database password and `JWT_SECRET`; share archives without `.env`; keep only `.env.example` |
| S2 | **High** | If `JWT_SECRET` is unset, the code silently falls back to the public string `dev-secret-change-in-production` (in both `auth.controller.js` and `auth.middleware.js`), letting anyone forge tokens | Fail at startup when `JWT_SECRET` is missing and `NODE_ENV=production` |
| S3 | Medium (potential) | Possible double-booking race: when a provider accepts a booking the overlap check (`hasConflict`) is a plain `SELECT` followed by an `UPDATE`, with no lock or transaction, so two simultaneous accepts of overlapping requests could both succeed by inspection. I tried two concurrent accepts and the second was correctly refused (409), so this is **not reproduced**; the window is narrow. The `FOR UPDATE` in `create` only locks already-accepted rows, so it does not serialise pending requests | Wrap accept in a transaction with an advisory lock per resource, or add a Postgres exclusion constraint (`btree_gist`) on accepted bookings |
| S4 | Medium | No rate limiting or lockout on `/auth/login` and `/auth/register`; no password policy (any non-empty string), no phone-format validation | Add `express-rate-limit`, minimum password length, phone normalisation/validation |
| S5 | Medium | JWT stored in `localStorage`: any XSS can steal it. React escapes output by default and no `dangerouslySetInnerHTML` is used, which lowers the risk | Keep it that way; consider httpOnly cookies + CSRF protection and shorter token lifetime with refresh |
| S6 | Medium | Claim documents are arbitrary URL strings; there is no storage, signing, URL scheme check or access control (the proposal required private storage and signed expiring URLs — risk R6) | Use Supabase Storage with private buckets and signed URLs; validate `https:` URLs; do not display unchecked URLs as links |
| S7 | Medium | No security headers (`helmet`), no HTTPS enforcement at the app level, no request logging/audit trail for admin actions | Add `helmet`; terminate TLS at the host; log admin changes |
| S8 | Low | Ids that are not valid UUIDs in a path cause a Postgres error → 500 instead of 400/404 | Validate UUID format before querying |
| S9 | Low | Booking `group_member_ids` and similar free-form IDs are not verified to exist or to be farmers | Validate against `users` before insert |
| S10 | Low | No state-machine validation for bookings and repairs: a rejected booking can be set to `accepted`; a provider can reject (reopen) or change status on their assigned report at any stage, even after it is resolved | Define allowed transitions and enforce them in the models |
| S11 | Low | Client-side admin guard decodes the JWT without verifying it; a forged token only reveals an empty admin UI because the API still enforces roles | Acceptable; no action required |
| S12 | Low | Deactivated users cannot be reactivated through the API | Add `PATCH /admin/users/:id/activate` if needed |

## Pre-deployment hardening checklist
- [ ] Rotate any credential that has appeared in a shared archive (S1)
- [ ] `JWT_SECRET` set to 32+ random bytes; app refuses to start without it (S2)
- [ ] `NODE_ENV=production`; `CLIENT_ORIGIN` set to the exact frontend origin only
- [ ] Database user has least privilege; Supabase network restrictions/SSL on
- [ ] Rate limiting and `helmet` enabled (S4, S7)
- [ ] Booking acceptance made race-safe and covered by a concurrency test (S3)
- [ ] Claim document storage moved to private, signed URLs (S6)
- [ ] Dependency audit: `npm audit` in both packages; keep `package-lock.json` committed
- [ ] Backups enabled for the database; test a restore
- [ ] Admin accounts created manually, strong passwords, minimal in number
