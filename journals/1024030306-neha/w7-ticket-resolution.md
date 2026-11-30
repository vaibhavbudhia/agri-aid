# Week 7 — Benefits, claims and administration

> **Draft entry (added 30 Nov 2026).** Reconstructed from the code, migrations and file dates. Ticket IDs (`AGR-?`), exact dates and who-did-what must be confirmed by the author. Week numbers continue the log sequence and are approximate.

| Ticket | Description | Status |
|---|---|---|
| AGR-? | Implement `schemes.controller.js` (list, eligible, save interest) | Done |
| AGR-? | Implement `claims.controller.js` (create, list, add document URL) | Done |
| AGR-? | Implement `admin.controller.js` and routes (schemes, claims, users, deactivate) | Done |
| AGR-? | Make `requireAuth` re-check the user so deactivation is immediate | Done |

## Notes
Admins cannot self-register; they must be created directly in the database. Listing update and retire were added for providers.
