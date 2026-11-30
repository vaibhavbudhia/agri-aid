# Proposal Traceability

Maps commitments in `project-proposal/main.tex` to the implementation. **Done** = working end to end in code; **Partial** = exists with a gap; **Not done**. Item IDs refer to [KNOWN_ISSUES.md](KNOWN_ISSUES.md).

## Deliverables

| Proposal item | Status | Where / gap |
|---|---|---|
| User profile management and JWT authentication | Partial | Auth and name/region profile done; farm details (land, crop) not editable (G3) |
| PostgreSQL schema and migrations | Done | 11 migrations, 15 tables ([DATA_MODEL.md](DATA_MODEL.md)) |
| Resource listing and booking request | Done | `/resources`, `/bookings` |
| Basic farm ledger | Done | `/ledger` with per-season summary |
| Staging deployment and CI | Not done | [DEPLOYMENT.md](DEPLOYMENT.md) |
| Group booking with overlap detection | Partial | Implemented; accept step has no lock, a possible race that I could not reproduce (D2); group members unvalidated |
| Breakdown reporting and nearby service locator | Done | Distance ranking when coordinates exist |
| Labour request and matching queue | Partial | Radius search and applications work; no applicant UI (G1); no worker offers (G2) |
| Rule-based scheme eligibility and checklist | Partial | Region matching and document checklist; land-size rules not applied (D10) |
| Insurance claim record and document/photo upload | Partial | Claim record done; documents are URL strings only (G4) |
| Administrative dashboard for scheme rules | Done | Create, edit, retire schemes; review claims; manage users |
| Provider service history and rating (stretch) | Partial | Ratings and job counts for repairs; no equipment-listing ratings |
| Localisation (stretch) | Not done | G12 |

## Core workflow (proposal §4.2)

| Step | Status |
|---|---|
| 1. Authenticate, maintain profile (land, region, crop) | Partial (region only) |
| 2. Search machinery / post labour need | Done |
| 3. Individual or group booking request | Done |
| 4. Provider notified; accepts, rejects or reschedules | Partial — accept/reject only; no notification or reschedule (G7) |
| 5. Overlap check and state update | Done (see D2) |
| 6. Log ledger entry | Done |
| 7. Rule-based scheme matching and checklist | Partial |
| 8. Claim folder with photos and incident data | Partial |

## Evaluation criteria

| Metric | Target | Status |
|---|---|---|
| Search/match response time | < 2 s for 95 % of requests | Not measured; no latency logging ([TESTING.md](TESTING.md#performance-target)) |
| Booking conflict prevention | 100 % | Enforced at creation and acceptance; concurrent-accept race possible by inspection but not reproduced (D2) |
| Ledger accuracy | Correct seasonal net | Implemented in SQL; no automated test |
| Usability | First-time user completes tasks | Icon/emoji UI; no user testing recorded |
| Availability | ≥ 95 % uptime | Not deployed |
| Authorisation security | No unauthorised admin/ledger access | Role and ownership checks present; untested automatically ([SECURITY.md](SECURITY.md)) |

## Risk register status

| Risk | Mitigation promised | Status |
|---|---|---|
| R1 Outdated scheme rules | Admin-editable DB rules | Done |
| R2 Stale availability | Prompt providers; auto-expire listings | Partial — availability windows and retiring only |
| R3 Inaccurate location | Validate coordinates; geo-distance; pin fallback | Partial — labour coordinates validated and distance computed; breakdown/resource coordinates unvalidated; no pin fallback |
| R4 Group booking conflicts | Atomic transactions, clear conflict UI | Partial — creation is transactional; acceptance is not (D2) |
| R5 Complex labour matching | Simple rules first | Done (radius + manual accept) |
| R6 Exposed claim documents | RBAC + signed expiring URLs | Partial — RBAC only (S6) |
| R7 Low digital literacy | Minimal-text, icon-driven UI | Partial — no user testing |
| R8 Weak demo data | Curated seed data | Partial — five schemes seeded; nothing else |
| R9 Schedule slips | Weekly check-ins | Journals stop at week 4 |
| R10 Scope creep | Hold scope boundary | Out-of-scope items respected (no marketplace, payments, AI) |

## Scope boundaries respected
Non-adjudicative scope (no approval, payout or settlement of schemes/claims), no e-commerce, no payment gateway, no crop-disease AI. The UI states that scheme guidance is indicative and that claims are for record keeping.
