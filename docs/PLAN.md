# AgriAid — Project Plan and Delivery Status

Course project for UCS503P, Thapar Institute of Engineering and Technology.
Team: Anisa Arora (1024030285), Lovish Bansal (1024030297), Neha Bansal (1024030306), Vaibhav Budhia (1024030307).

## Purpose

AgriAid is a role-based web application that digitises the *operational* side of farming: equipment sharing, repair coordination, short-term labour, farm finances, government-scheme discovery and crop-insurance claim records. It does not give agronomic advice and does not approve, pay or settle schemes or claims — it organises information and connects people.

## Roles

| Role | Registration | Main capabilities |
|---|---|---|
| `farmer` | Self-service | Book equipment, report breakdowns, post labour requests, keep a farm ledger, browse schemes, file claim records |
| `provider` | Self-service, with `providerType` = `farmer` (equipment owner) or `mechanic` | List/manage equipment, set availability, accept/reject bookings, work the repair queue |
| `labourer` | Self-service | View nearby open labour requests and apply |
| `admin` | **Not** self-service (registration returns 403) | Manage schemes, review claims, list/deactivate users |

One account has one role. A person who both farms and lists equipment needs two accounts (see [KNOWN_ISSUES.md](KNOWN_ISSUES.md) — the proposal described dual status).

## Delivery status

| Module | Status | Notes |
|---|---|---|
| Foundation (auth, profile, RBAC) | Implemented | bcrypt + JWT (7-day), account deactivation enforced on every request |
| Community Resource Network | Implemented | Listings, availability windows, bookings with transactional conflict check, group bookings, repair workflow with ratings |
| Farm Operations | Implemented | Labour requests + applications + radius search; farm ledger with per-season summary |
| Benefits and Claims | Implemented (advisory) | Scheme catalogue with **region-only** matching; claim records; documents stored as URL strings |
| Administration | Implemented | Scheme CRUD/retire, claim status updates, user list/deactivate |
| Automated testing | Partial | 34 backend tests pass (ledger, labour, bookings incl. concurrency); 2 of 4 frontend tests currently fail — see [TESTING.md](TESTING.md) |
| CI | Provided | `.github/workflows/ci.yml` (backend job runs against a temporary Postgres) |
| Deployment | Not done | See [DEPLOYMENT.md](DEPLOYMENT.md) |

Items that are specified but not wired up (labour offers, farmer profile fields, file upload, maps, notifications) are listed in [KNOWN_ISSUES.md](KNOWN_ISSUES.md).

## Architecture in one picture

```text
React 18 + Vite SPA (5173)
        │  JSON over HTTP, Authorization: Bearer <JWT>
Node.js + Express API (4000)
        │  pg connection pool
PostgreSQL (Supabase or local)
```

Details: [ARCHITECTURE.md](ARCHITECTURE.md).

## Repository layout

```text
project-proposal/        LaTeX proposal + PDF
docs/                    This documentation
journals/                Per-member weekly logs (weeks 1, 3, 4)
code/
  backend/
    app.js               Express app, route mounting, error handler
    server.js            Starts the HTTP server
    migrate.js           Runs every migrations/*.sql in filename order
    migrations/          001–011 SQL files
    src/config/db.js     pg Pool from DATABASE_URL
    src/middleware/      auth.middleware.js (requireAuth)
    src/routes/          10 route files, mounted under /api
    src/controllers/     Request validation + authorisation
    src/models/          SQL query functions
    test/                node:test smoke tests
  frontend/
    landing.html         Standalone marketing page
    src/App.jsx          Routes + Protected guard
    src/api/client.js    fetch wrapper
    src/components/      Layout, Navbar (role-aware), ResourceCard, icons
    src/pages/           13 routed pages + Profile.jsx (not routed)
```

## Delivery history (from journals and migrations)

| Period | Outcome |
|---|---|
| Week 1 | Repo structure, in-memory Express stub, rough entity list |
| Week 3 | Migrations 001–005 (13 tables), auth + profile, Vite/React login/register/dashboard, DB pool, JWT middleware, smoke tests |
| Week 4 | Resources, bookings (with `FOR UPDATE` conflict check), breakdown reporting; migrations 006–007 |
| Sep–Oct | Labour, ledger, schemes, claims, admin; migrations 008–009 |
| Nov | Resource `is_active` fix, scheme catalogue seed (010), claim supporting details (011) |

The journals stop at week 4 and still describe labour/ledger/benefits as future work; the code has moved well past them.

## Working agreements

- **Migrations.** Add a new numbered file; never edit one that has run on a shared database. `migrate.js` has no history table and re-runs every file on every invocation, so each migration **must be idempotent** (`IF NOT EXISTS`, `DROP CONSTRAINT IF EXISTS`, guarded inserts).
- **Secrets.** `.env` is git-ignored; never commit it. Share connection strings out of band.
- **Errors.** API errors use `{ "error": { "code", "message" } }`.
- **Roles.** Enforce roles in the controller or route middleware, not only in the UI.

## Quality checks

```bash
cd code/backend  && npm test
cd code/frontend && npm run build && npm test
```

See also: [SETUP.md](SETUP.md), [API_REFERENCE.md](API_REFERENCE.md), [DATA_MODEL.md](DATA_MODEL.md), [TESTING.md](TESTING.md).
