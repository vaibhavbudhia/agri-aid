# Week 7 — Benefits, claims and administration

> **Draft entry (added 30 Nov 2026).** Reconstructed from the code, migrations and file dates. Ticket IDs (`AGR-?`), exact dates and who-did-what must be confirmed by the author. Week numbers continue the log sequence and are approximate.

| Ticket | Description | Status |
|---|---|---|
| AGR-? | Write migration 009: `labourer` role, `users.is_active`, scheme columns, `labour_offers`, claim timestamps and statuses | Done |
| AGR-? | Write `scheme.model.js` (region matching) and `claim.model.js` (claims with aggregated documents) | Done |
| AGR-? | Add supporting indexes (accepted-booking window, schemes, claims) | Done |

## Notes
Migration 009 copies `eligibility_rules` into a new `eligibility_criteria` column that no code reads, and re-declares `land_size`/`primary_crop`, which has no effect because the columns already exist. `labour_offers` is created but has no API yet.
