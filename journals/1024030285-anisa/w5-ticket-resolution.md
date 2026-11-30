# Week 5 — Service workflow and provider types

> **Draft entry (added 30 Nov 2026).** Reconstructed from the code, migrations and file dates. Ticket IDs (`AGR-?`), exact dates and who-did-what must be confirmed by the author. Week numbers continue the log sequence and are approximate.

| Ticket | Description | Status |
|---|---|---|
| AGR-? | Write migration 006: breakdown assignment, required time, rating, widened status check | Done |
| AGR-? | Write migration 007: `users.provider_type` (farmer / mechanic) | Done |

## Notes
Breakdown reports gained `assigned_provider_id`, `required_time`, `rating` and `rating_comment`. The status constraint is dropped and re-added so the migration can be re-run.
