# Deployment

**Status: not deployed.** The week-4 journal lists deployment as "Not started" and the repository contains no CI/CD configuration. This document is a checklist for the stack named in the proposal (Supabase + Render + Vercel). The configuration snippets below are suggestions and have **not** been tested.

## Topology
```text
Vercel (static React build) ──HTTPS──▶ Render web service (Express) ──▶ Supabase PostgreSQL
```

## 1. Database (Supabase)
1. Create a project; copy the connection URI (the pooler URI is the safest choice for hosted services).
2. Run migrations once from your machine or a Render shell: `DATABASE_URL=… npm run migrate` (all migrations are idempotent, so re-running is safe).
3. Create the first admin ([SETUP.md](SETUP.md#4-create-the-first-administrator)).
4. If connections fail with SSL errors, try appending `?sslmode=require` to the URL.

## 2. Backend (Render)
| Setting | Value |
|---|---|
| Root directory | `code/backend` |
| Build command | `npm install` |
| Start command | `npm start` |
| Health check path | `/api/health` |

Environment: `DATABASE_URL`, `JWT_SECRET` (random, 32+ bytes), `NODE_ENV=production`, `CLIENT_ORIGIN=https://<your-frontend-domain>`. Render supplies `PORT`, which the app honours. Free instances sleep when idle, so the first request after a pause is slow.

## 3. Frontend (Vercel)
| Setting | Value |
|---|---|
| Root directory | `code/frontend` |
| Build command | `npm run build` |
| Output directory | `dist` |
| Environment | `VITE_API_URL=https://<render-service>.onrender.com/api` (set **before** building — it is compiled in) |

The app uses client-side routing, so direct links such as `/ledger` need a rewrite to `index.html`. Add `code/frontend/vercel.json`:
```json
{ "rewrites": [{ "source": "/(.*)", "destination": "/index.html" }] }
```

## 4. Continuous integration
A workflow is provided at `.github/workflows/ci.yml` (shown here for reference) (Postgres service, migrate, backend tests, frontend build and tests):
```yaml
name: CI
on: [push, pull_request]
jobs:
  test:
    runs-on: ubuntu-latest
    services:
      postgres:
        image: postgres:16
        env: { POSTGRES_PASSWORD: postgres, POSTGRES_DB: agriaid }
        ports: ["5432:5432"]
        options: >-
          --health-cmd pg_isready --health-interval 5s --health-timeout 5s --health-retries 10
    env:
      DATABASE_URL: postgresql://postgres:postgres@localhost:5432/agriaid
      JWT_SECRET: ci-only-secret
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with: { node-version: 20 }
      - run: npm ci && npm run migrate && npm test
        working-directory: code/backend
      - run: npm ci && npm run build && npm test
        working-directory: code/frontend
```
The frontend job fails until the two failing frontend tests described in [TESTING.md](TESTING.md) are fixed. The backend job needs no secrets: it uses a throwaway Postgres service container.

## 5. Post-deployment verification
- [ ] `GET /api/health` returns `{"status":"ok"}`
- [ ] Register, log in and load `/dashboard` from the deployed frontend (no CORS errors)
- [ ] Direct navigation to `/ledger` works (rewrite in place)
- [ ] Admin login shows Administration; farmer token on `/api/admin/users` gets 403
- [ ] Run the [manual checklist](TESTING.md#manual-end-to-end-checklist) once on the live URL
- [ ] Complete the [security checklist](SECURITY.md#pre-deployment-hardening-checklist)

## Rollback
Frontend: redeploy the previous Vercel build. Backend: redeploy the previous Render commit. Database: migrations are forward-only; to undo one, write a new corrective migration. Take a Supabase backup before applying schema changes.
