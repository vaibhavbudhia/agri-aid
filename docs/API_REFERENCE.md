# API Reference

Base URL: `http://localhost:4000/api`. Protected endpoints require `Authorization: Bearer <jwt>`.

| Area | Endpoints |
|---|---|
| Foundation | `POST /auth/register`, `POST /auth/login`, `GET/PATCH /profile`, `GET /health` |
| Resources | `GET/POST /resources`, `PATCH/DELETE /resources/:id`, `GET/POST /resources/:id/availability` |
| Bookings | `GET/POST /bookings`, `PATCH /bookings/:id` |
| Repairs | `GET/POST /breakdowns`, `GET /breakdowns/provider`, repair action endpoints |
| Labour | `POST /labour-requests`, `GET /labour-requests/nearby`, `GET /labour-requests/mine`, application endpoints |
| Ledger | `GET/POST /ledger`, `PATCH/DELETE /ledger/:id` |
| Schemes | `GET /schemes`, `GET /schemes/eligible`, `POST /schemes/:id/applications` |
| Claims | `GET/POST /claims`, `POST /claims/:id/documents` |
| Admin | `/admin/schemes`, `/admin/claims`, `/admin/users` (administrator only) |

Use `401` for absent/invalid authentication and `403` for a valid user without the required role.
