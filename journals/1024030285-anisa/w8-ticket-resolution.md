# Week 8 — Fixes, scheme catalogue and documentation

> **Draft entry (added 30 Nov 2026).** Reconstructed from the code, migrations and file dates. Ticket IDs (`AGR-?`), exact dates and who-did-what must be confirmed by the author. Week numbers continue the log sequence and are approximate.

| Ticket | Description | Status |
|---|---|---|
| AGR-? | Write migration 010: `resources.is_active` and seed five government schemes | Done |
| AGR-? | Write migration 011: `insurance_claims.supporting_details` | Done |
| AGR-? | Rewrite `docs/DATA_MODEL.md` for all 15 tables | Done |
| AGR-? | Run migrations twice on a clean Postgres 16 to confirm they are idempotent | Done |

## Notes
Correction to the Week 3 log: the schema now has 15 tables, not 13. `migrate.js` has no history table, so every migration must stay idempotent.
