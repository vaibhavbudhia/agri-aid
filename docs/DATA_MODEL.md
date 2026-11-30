# Data Model and Rules

| Area | Primary tables |
|---|---|
| Identity | `users`, `farmer_profiles` |
| Equipment | `resources`, `resource_availability`, `bookings` |
| Repairs | breakdown/service records and ratings |
| Farm operations | `labour_requests`, `labour_offers`, `labour_applications`, `ledger_entries` |
| Benefits | `schemes`, `scheme_applications` |
| Claims | `insurance_claims`, `claim_documents` |

## Rules

- Providers manage only their own active resource listings.
- Booking creation validates availability and prevents overlapping accepted bookings.
- Farmers own their ledger entries and insurance claims.
- Labour-request owners review and decide applications.
- Scheme matching is advisory; it is not an approval decision.
- Claims organise incident details and document links; AgriAid does not settle insurance claims.

Use private managed storage for real claim documents. Do not expose sensitive files through unauthenticated public URLs.
