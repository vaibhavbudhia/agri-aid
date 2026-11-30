# Week 6 — Farm operations: labour and ledger

> **Draft entry (added 30 Nov 2026).** Reconstructed from the code, migrations and file dates. Ticket IDs (`AGR-?`), exact dates and who-did-what must be confirmed by the author. Week numbers continue the log sequence and are approximate.

| Ticket | Description | Status |
|---|---|---|
| AGR-? | Implement `labour.controller.js` and routes (post, nearby, mine, apply, applicants, decide) | Done |
| AGR-? | Implement `ledger.controller.js` and routes (CRUD, summary) | Done |

## Notes
Labour posting validates counts, dates and coordinates. A request becomes `matched` after the first accepted applicant, even if more workers are needed.
