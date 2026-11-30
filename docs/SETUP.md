# Local Setup and Operations

## Prerequisites
- Node.js 18 or later and npm
- PostgreSQL 15+ **or** a Supabase project (free tier works)

## 1. Database
**Supabase:** Project Settings → Database → Connection string → copy the URI. URL-encode special characters in the password (`@` → `%40`).
**Local:** `createdb agriaid`; URL is `postgresql://postgres:<password>@localhost:5432/agriaid`.

## 2. Backend
```bash
cd code/backend
npm install
cp .env.example .env        # PowerShell: Copy-Item .env.example .env
npm run migrate             # applies migrations 001–011 (safe to re-run)
npm start                   # http://localhost:4000
curl http://localhost:4000/api/health    # {"status":"ok"}
```

### Environment variables (backend `.env`)
| Variable | Required | Default | Purpose |
|---|---|---|---|
| `DATABASE_URL` | yes | — | PostgreSQL connection string |
| `JWT_SECRET` | **yes in production** | insecure built-in fallback | Signs tokens. Use 32+ random characters |
| `PORT` | no | `4000` | API port |
| `CLIENT_ORIGIN` | no | `http://localhost:5173` | Allowed browser origin(s), comma-separated (add the deployed frontend URL) |
| `NODE_ENV` | no | — | `production` hides internal error messages |

`.env.example` lists only the first three; add the others when deploying. Generate a secret with `node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"`.

## 3. Frontend
```bash
cd code/frontend
npm install
npm run dev                 # http://localhost:5173 (redirects to /login)
```
| Variable | Default | Purpose |
|---|---|---|
| `VITE_API_URL` | `http://localhost:4000/api` | API base URL, baked in at build time |

Production build: `npm run build` → `dist/`.

## 4. Create the first administrator
Admins cannot register through the API (it returns 403). Create one directly:

```bash
cd code/backend
node -e "console.log(require('bcryptjs').hashSync('ChooseAStrongPassword',10))"
```
```sql
INSERT INTO users (name, phone, password_hash, role)
VALUES ('Site Admin', '9000000000', '<hash from above>', 'admin');
```
Log in with that phone and password; the **Administration** menu then appears. To promote an existing user instead: `UPDATE users SET role='admin' WHERE phone='…';`.

## 5. Demo data
Migration 010 seeds five government schemes. There is no seed script for users, resources or labour requests — register accounts through the UI (a farmer, a provider who lists a tractor, a provider who lists a `service`, a labourer) to demo end to end. A suggested walkthrough is in [TESTING.md](TESTING.md#manual-end-to-end-checklist).

## 6. Tests
```bash
cd code/backend  && npm test
cd code/frontend && npm test
```
Current results and known failures: [TESTING.md](TESTING.md).

## Troubleshooting
| Symptom | Resolution |
|---|---|
| `column r.is_active does not exist` | Run `npm run migrate`; migration 010 adds it |
| `claims.list is not a function` / claim form errors after pulling | Restart the backend, then migrate through 011 |
| `ENOTFOUND ...pooler.supabase.com` | Check the URI, DNS/network, and that the Supabase project is not paused |
| `password authentication failed` | Re-copy the password; URL-encode special characters |
| Browser shows "Could not reach AgriAid" | Backend not running, wrong `VITE_API_URL`, or origin missing from `CLIENT_ORIGIN` (CORS) |
| Everything returns 401 after login | `JWT_SECRET` changed since the token was issued — log in again |
| Admin menu missing | Account role is not `admin`; log out and in after promoting |
| Old behaviour after a fix | Restart the backend and hard-refresh the browser |

Never commit `.env` or production secrets. If a connection string or secret has been shared or committed, rotate it (see [SECURITY.md](SECURITY.md)).
