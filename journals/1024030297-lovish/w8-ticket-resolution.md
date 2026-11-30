# Week 8 — Fixes, scheme catalogue and documentation

> **Draft entry (added 30 Nov 2026).** Reconstructed from the code, migrations and file dates. Ticket IDs (`AGR-?`), exact dates and who-did-what must be confirmed by the author. Week numbers continue the log sequence and are approximate.

| Ticket | Description | Status |
|---|---|---|
| AGR-? | Review frontend against API behaviour | Done |
| AGR-? | Fix failing tests `Dashboard.test.jsx` and `ResourceSearch.test.jsx` | Open |
| AGR-? | Hide farmer-only pages and actions from other roles | Open |

## Notes
Both tests fail because of the tests themselves: the sidebar now repeats the user's name, and one test asserts before listings load. See `docs/TESTING.md` and `docs/KNOWN_ISSUES.md` (D7, D11).
