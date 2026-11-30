# Week 8 — Fixes, scheme catalogue and documentation

> **Draft entry (added 30 Nov 2026).** Reconstructed from the code, migrations and file dates. Ticket IDs (`AGR-?`), exact dates and who-did-what must be confirmed by the author. Week numbers continue the log sequence and are approximate.

| Ticket | Description | Status |
|---|---|---|
| AGR-? | Write the full docs set (architecture, API, data model, setup, testing, security, deployment, known issues, traceability) | Done |
| AGR-? | Run backend tests (6/6 pass), frontend tests (2/4 pass) and frontend build (passes) | Done |
| AGR-? | Add CI workflow (`.github/workflows/ci.yml`) | Open |
| AGR-? | Deploy backend (Render) and frontend (Vercel) — was AGR-43 | Open |
| AGR-? | Rotate the database password and JWT secret exposed in the shared archive | Open |

## Notes
The README and week 3 log mention a CI workflow, but no workflow file is in the repository. A proposed workflow is in `docs/DEPLOYMENT.md`. Do not share archives that contain `code/backend/.env`.
