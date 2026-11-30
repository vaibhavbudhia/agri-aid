# Week 6 — Farm operations: labour and ledger

> **Draft entry (added 30 Nov 2026).** Reconstructed from the code, migrations and file dates. Ticket IDs (`AGR-?`), exact dates and who-did-what must be confirmed by the author. Week numbers continue the log sequence and are approximate.

| Ticket | Description | Status |
|---|---|---|
| AGR-? | Write migration 008: labour request columns, `labour_applications`, ledger notes, indexes | Done |
| AGR-? | Write `labour.model.js` (create, nearby search with radius, apply, decide, status refresh) | Done |
| AGR-? | Write `ledgerEntry.model.js` (CRUD + per-season summary query) | Done |

## Notes
`labour_applications` has a unique (request, worker) pair so re-applying updates instead of duplicating. Nearby labour distance is computed in SQL. The ledger summary is one GROUP BY with FILTER aggregates.
