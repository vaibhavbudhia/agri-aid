# AgriAid Documentation

Documentation for the AgriAid codebase, written against the code as it stands (migrations 001–011, backend `0.2.0`, frontend `0.2.0`).

| Document | What it covers |
|---|---|
| [PLAN.md](PLAN.md) | Purpose, module delivery status, roles, repository layout, delivery history |
| [ARCHITECTURE.md](ARCHITECTURE.md) | Tiers, request lifecycle, auth, backend and frontend structure, key design decisions |
| [API_REFERENCE.md](API_REFERENCE.md) | Every endpoint: access rules, request fields, responses, error codes |
| [DATA_MODEL.md](DATA_MODEL.md) | All 15 tables, constraints, indexes, migration history, business rules |
| [USER_GUIDE.md](USER_GUIDE.md) | What each role can do, screen by screen |
| [SETUP.md](SETUP.md) | Local setup, environment variables, creating an admin, troubleshooting |
| [TESTING.md](TESTING.md) | What is tested, current results, manual test checklist, gaps |
| [SECURITY.md](SECURITY.md) | Security controls in place, review findings, hardening checklist |
| [DEPLOYMENT.md](DEPLOYMENT.md) | Deployment checklist for Render/Vercel/Supabase (not yet deployed) |
| [KNOWN_ISSUES.md](KNOWN_ISSUES.md) | Verified defects, inconsistencies and unimplemented items, with suggested fixes |
| [TRACEABILITY.md](TRACEABILITY.md) | Proposal commitments mapped to what is implemented |

Documents were checked against the source on 30 November 2026. When code and docs disagree, the code wins — please fix the doc.
