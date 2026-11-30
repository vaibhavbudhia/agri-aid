# Local Setup and Operations

## Prerequisites

- Node.js 18 or later
- PostgreSQL 15+ or a reachable Supabase PostgreSQL project
- npm

## Configure the backend

```powershell
cd code\backend
npm install
Copy-Item .env.example .env
```

Set `.env`:

```env
DATABASE_URL=postgresql://postgres:YOUR_PASSWORD@localhost:5432/agriaid
JWT_SECRET=use-a-long-random-secret
PORT=4000
```

For Supabase, copy the complete PostgreSQL URI from its Connect panel. URL-encode special characters in the database password.

## Database and application

```powershell
# backend
npm run migrate
npm start

# a second terminal
cd ..\frontend
npm install
npm run dev
```

Vite normally serves the frontend at `http://localhost:5173`.

## Common issues

| Symptom | Resolution |
|---|---|
| `column r.is_active does not exist` | Run `npm run migrate`; migration `010` adds the column. |
| `claims.list is not a function` | Restart the backend after updating source, then migrate through `011`. |
| `ENOTFOUND ...pooler.supabase.com` | Check the copied URI, local DNS/network, and Supabase project availability. |
| Old browser error after a fix | Stop/restart backend and hard-refresh browser. |

Never commit `.env` or production secrets.
