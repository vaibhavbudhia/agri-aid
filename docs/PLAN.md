# AgriAid — Project Plan and Delivery Status

## Purpose

AgriAid is a role-based web application for farm equipment sharing, repair coordination, farm operations, financial records, government-scheme discovery, and crop-insurance claim organisation. It supports farmers, providers, labourers, and administrators.

## Delivery status

| Module | Status | Key capability |
|---|---|---|
| Foundation | Complete | Registration, login, JWT authentication, protected profiles, role checks |
| Community Resource Network | Complete | Resource listings, availability, bookings, conflict prevention, repair workflow |
| Farm Operations | Complete | Labour requests/offers, applications, farm ledger, seasonal summaries |
| Benefits and Claims | Complete | Scheme catalogue, regional guidance, saved interest, insurance-claim records |
| Administration | Complete | Scheme management, claims review, user listing/deactivation |

## Architecture

```text
React + Vite frontend (port 5173)
             │ HTTP / JSON + Bearer JWT
Node.js + Express API (port 4000)
             │
PostgreSQL / Supabase
```

The browser uses `code/frontend/src/api/client.js` for API calls. Express routes use `requireAuth` for protected data and enforce role checks in controllers or route middleware.

## Database migrations

Migrations are SQL files in `code/backend/migrations/`, run in filename order by `npm run migrate`.

- `001–005`: identities, resources, bookings, operations, benefits and claims
- `006–008`: provider/service workflows and farm-operations completion
- `009`: profiles, administration, and benefits completion
- `010`: resource active-status fix and government-scheme catalogue
- `011`: insurance-claim supporting details

Do not edit a migration that has already run against a shared database. Add the next numbered migration instead.

## Quality checks

```powershell
cd code\backend
npm test
cd ..\frontend
npm run build
npm test
```

See [SETUP.md](SETUP.md), [API_REFERENCE.md](API_REFERENCE.md), and [DATA_MODEL.md](DATA_MODEL.md).
