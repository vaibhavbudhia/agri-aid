// Shared setup for integration tests.
// Safety: tests only run against a LOCAL database named in TEST_DATABASE_URL.
// They never read DATABASE_URL, so a real/Supabase database in .env is never touched.

const TEST_URL = process.env.TEST_DATABASE_URL;
const enabled = Boolean(TEST_URL);

let server, base, pool;

if (enabled) {
  const host = new URL(TEST_URL).hostname;
  if (!['localhost', '127.0.0.1', '::1', '[::1]'].includes(host)) {
    throw new Error(`Refusing to run tests: TEST_DATABASE_URL host "${host}" is not local.`);
  }
  // Must be set before the app (and its pg pool) is loaded.
  process.env.DATABASE_URL = TEST_URL;
  process.env.JWT_SECRET = 'test-secret';
  process.env.NODE_ENV = 'test';
}

async function start() {
  const app = require('../app');
  pool = require('../src/config/db');
  await new Promise((resolve) => { server = app.listen(0, resolve); });
  base = `http://127.0.0.1:${server.address().port}/api`;
}

async function stop() {
  if (server) await new Promise((resolve) => server.close(resolve));
  if (pool) await pool.end();
}

async function api(path, { method = 'GET', body, token } = {}) {
  const res = await fetch(base + path, {
    method,
    headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}) },
    body: body ? JSON.stringify(body) : undefined,
  });
  let data = null;
  try { data = await res.json(); } catch { /* 204 or empty */ }
  return { status: res.status, data };
}

// Unique phone per call so tests can be re-run on the same database.
let counter = 0;
const phone = () => `9${String(Date.now()).slice(-8)}${(counter++ % 10)}${Math.floor(Math.random() * 90 + 10)}`.slice(0, 12);

async function register(role, extra = {}) {
  const r = await api('/auth/register', {
    method: 'POST',
    body: { name: `Test ${role}`, phone: phone(), password: 'test12345', role, ...extra },
  });
  if (r.status !== 201) throw new Error(`register failed: ${r.status} ${JSON.stringify(r.data)}`);
  return { token: r.data.token, id: r.data.id };
}

const futureDate = (days = 3) => new Date(Date.now() + days * 86400000).toISOString().slice(0, 10);

module.exports = { enabled, start, stop, api, register, futureDate };
