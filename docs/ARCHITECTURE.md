# Architecture

## Overview

AgriAid is a three-tier web application.

```text
┌──────────────────────────┐   HTTPS/JSON    ┌──────────────────────────┐      SQL      ┌─────────────┐
│ React 18 SPA (Vite)      │ ──────────────▶ │ Express 4 API            │ ────────────▶ │ PostgreSQL  │
│ react-router 6           │ Bearer JWT      │ routes → controllers →   │  pg Pool      │ (Supabase / │
│ localStorage token       │ ◀────────────── │ models                   │               │  local)     │
└──────────────────────────┘                 └──────────────────────────┘               └─────────────┘
```

| Layer | Technology | Location |
|---|---|---|
| Frontend | React 18, react-router-dom 6, plain CSS (`index.css`), Vite 5 | `code/frontend` |
| Backend | Node.js 18+, Express 4, `express-async-errors`, `cors`, `jsonwebtoken`, `bcryptjs`, `pg` | `code/backend` |
| Database | PostgreSQL 15+ with `pgcrypto` | migrations in `code/backend/migrations` |
| Tests | `node:test` (backend), Vitest + Testing Library (frontend) | `test/`, `*.test.jsx` |

The proposal named Tailwind CSS; the implementation uses a hand-written stylesheet instead.

## Backend

### Request lifecycle
1. `app.js` (started by `server.js`; tests import `app.js` directly) applies CORS (`CLIENT_ORIGIN`), `express.json({ limit: '64kb' })`, then mounts ten routers under `/api`.
2. Routers attach `requireAuth` to protected paths (the whole `/admin` router also requires `role === 'admin'`).
3. **Controllers** validate input, enforce role/ownership, call model functions and shape the response.
4. **Models** contain parameterised SQL (`$1…`) only — no string-built user input.
5. `express-async-errors` forwards rejected promises to the final error handler, which logs the message and returns `{ error: { code: 'INTERNAL_ERROR', … } }`.

### Folder map
```text
routes/        auth, profile, resources, bookings, breakdown, labour, ledger, schemes, claims, admin
controllers/   one per route file; validation + authorisation
models/        user, resource, booking, breakdown, labour, ledgerEntry, scheme, claim
middleware/    auth.middleware.js
config/db.js   pg Pool(DATABASE_URL)
```
Newer controllers/models (labour, ledger, claims, schemes, admin) are written in a dense one-line style; behaviour is documented in [API_REFERENCE.md](API_REFERENCE.md).

### Authentication and authorisation
- Login verifies a bcrypt hash and signs `{ id, role }` with `JWT_SECRET`, expiring in 7 days.
- `requireAuth` verifies the token, then loads the user row. Missing/deactivated users get 401; a database failure gives 503. `req.user` is `{ id, role }` taken from the **database**, so role changes and deactivation apply immediately even to old tokens.
- Authorisation is role checks in controllers (`req.user.role !== 'farmer'` → 403) plus ownership checks in SQL (`WHERE id=$1 AND farmer_id=$2`) or controllers (resource provider, labour-request owner, claim owner).
- Roles are exclusive: a farmer cannot list equipment, a provider cannot book.

### Key algorithms
- **Booking conflict detection** (`booking.model.js`): inside a transaction, select accepted bookings on the resource where `start_time < new_end AND end_time > new_start` with `FOR UPDATE`; any hit → rollback and 409. Acceptance re-runs the check. Because only accepted bookings are locked, two pending requests can both be created and the provider's accept step is the arbiter; `accept` therefore runs in a transaction holding `pg_advisory_xact_lock` on the resource, so overlapping accepts are serialised. Availability windows are validated first.
- **Nearby mechanics** (`breakdown.model.js`): providers owning a `service` listing, with aggregated rating/job counts; when the report has coordinates, haversine distance is computed in JavaScript and results sorted ascending.
- **Nearby labour** (`labour.model.js`): spherical-law-of-cosines distance in SQL, filtered by `radius_km` when coordinates are supplied; ordered by distance (nulls last), then work date.
- **Ledger summary**: single `GROUP BY crop_cycle` query with `FILTER` aggregates for revenue, expense and net.
- **Scheme matching**: SQL `CASE` comparing the user's `region` to `eligibility_rules->'regions'` using the JSONB `?` operator (exact string match).

## Frontend

### Routing and access
`App.jsx` defines these routes; `Protected` redirects to `/login` when `agriaid_token` is missing, and the `admin` variant decodes the JWT payload client-side and redirects non-admins to `/dashboard`. This is a convenience only — the API enforces real access.

| Route | Page | Intended roles |
|---|---|---|
| `/login`, `/register` | Login, Register | public |
| `/dashboard` | Dashboard (stats, featured listings, inline profile edit) | all |
| `/resources` | ResourceSearch — browse/book (farmer), manage listings and availability (provider) | farmer, provider |
| `/bookings` | Bookings | farmer, provider |
| `/breakdowns` | BreakdownReport | farmer |
| `/repair-queue` | BreakdownQueue | provider |
| `/labour` | LabourRequests | farmer, labourer (providers can also apply via API) |
| `/ledger` | Ledger | farmer |
| `/schemes` | Schemes | farmer |
| `/claims` | Claims | farmer |
| `/admin` | AdminDashboard (claims, schemes, users tabs) | admin |
| `/support` | Support (static contact notice) | all |

`Profile.jsx` exists but has no route (see [KNOWN_ISSUES.md](KNOWN_ISSUES.md)). `/` redirects to `/login`. `landing.html` is a separate static page not served by the SPA.

### State and data access
- No global store; each page holds its own state with `useState`/`useEffect`.
- `src/api/client.js` (`apiRequest`) wraps `fetch`, adds the bearer header, parses JSON and throws `Error(message)` from the API error body. Base URL: `VITE_API_URL` or `http://localhost:4000/api`.
- The JWT is kept in `localStorage` under `agriaid_token`.
- `Navbar` fetches `/profile` on every navigation to show the user card and build a role-filtered menu.

## Design decisions

| Decision | Reason / consequence |
|---|---|
| Plain SQL with `pg`, no ORM | Full control over transactions and locking; more manual mapping |
| UUID keys, `CHECK` constraints for enums | No guessable IDs; changing an enum needs a migration that drops/re-adds the constraint |
| Soft-delete for listings, deactivation for users | Preserves booking history |
| Stateless JWT + per-request DB lookup | Horizontal scaling friendly while keeping revocation immediate |
| Separate roles per account | Always clear who is asking vs. offering; costs convenience for dual-role users |
| Scheme matching and claims are advisory | Keeps the product out of adjudication, as the proposal requires |
| Rules in the database (`schemes.eligibility_rules`) | Admins update policies without redeploying (proposal risk R1) |

## Not yet present
Pagination, rate limiting, request logging/metrics, file storage, notifications, maps, input-schema validation library, CI pipeline. See [KNOWN_ISSUES.md](KNOWN_ISSUES.md).
