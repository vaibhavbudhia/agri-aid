# Week 8 — Fixes, scheme catalogue and documentation

> **Draft entry (added 30 Nov 2026).** Reconstructed from the code, migrations and file dates. Ticket IDs (`AGR-?`), exact dates and who-did-what must be confirmed by the author. Week numbers continue the log sequence and are approximate.

| Ticket | Description | Status |
|---|---|---|
| AGR-? | Add CORS origin config and production-safe error handler | Done |
| AGR-? | Document every endpoint in `docs/API_REFERENCE.md` | Done |
| AGR-? | Fix validation defects found in review (ledger PATCH, zero charge, bad UUIDs) | Open |

## Notes
Verified against a live API: a ledger PATCH with no amount returns 200 instead of 400, and a non-UUID id returns 500. See `docs/KNOWN_ISSUES.md` D3–D5.
