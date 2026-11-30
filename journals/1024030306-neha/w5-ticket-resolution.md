# Week 5 — Service workflow and provider types

> **Draft entry (added 30 Nov 2026).** Reconstructed from the code, migrations and file dates. Ticket IDs (`AGR-?`), exact dates and who-did-what must be confirmed by the author. Week numbers continue the log sequence and are approximate.

| Ticket | Description | Status |
|---|---|---|
| AGR-? | Add repair workflow endpoints: accept, reject, status, rate | Done |
| AGR-? | Return provider type on register and profile; require `providerType` for providers | Done |

## Notes
Only the first provider to accept an open report gets it. Rejecting returns the report to the open pool. Gap: reject and status changes do not check the current status.
