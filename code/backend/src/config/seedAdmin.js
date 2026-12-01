const bcrypt = require('bcryptjs');
const db = require('./db');

const DEFAULT_ADMIN = {
  name: 'Site Admin',
  phone: '9000000000',
  email: 'admin@agriaid.local',
  password: 'Admin@123',
};

/**
 * Create or promote/update an administrator account by phone number.
 */
async function provisionAdmin({ name = 'Site Admin', phone, email = null, password }) {
  const cleanPhone = String(phone || '').trim();
  const cleanName = String(name || 'Site Admin').trim();
  const cleanEmail = email ? String(email).trim() : null;

  if (!cleanPhone || !password) {
    throw new Error('Admin phone and password are required.');
  }

  const passwordHash = await bcrypt.hash(String(password), 10);
  const { rows } = await db.query(
    `INSERT INTO users (name, phone, email, password_hash, role, is_active)
     VALUES ($1, $2, $3, $4, 'admin', true)
     ON CONFLICT (phone) DO UPDATE SET
       name = EXCLUDED.name,
       email = COALESCE(EXCLUDED.email, users.email),
       password_hash = EXCLUDED.password_hash,
       role = 'admin',
       is_active = true
     RETURNING id, name, phone, email, role, created_at`,
    [cleanName, cleanPhone, cleanEmail, passwordHash]
  );
  return rows[0];
}

/**
 * Ensures an administrator account exists so the admin portal is accessible.
 * - If ADMIN_PHONE and ADMIN_PASSWORD are set, ensures that admin exists.
 * - Otherwise in non-production environments, seeds a default dev admin only if no active admin exists.
 */
async function ensureAdminAccount() {
  const envPhone = process.env.ADMIN_PHONE?.trim();
  const envPassword = process.env.ADMIN_PASSWORD;
  const envName = process.env.ADMIN_NAME?.trim() || DEFAULT_ADMIN.name;
  const envEmail = process.env.ADMIN_EMAIL?.trim() || DEFAULT_ADMIN.email;

  if (envPhone && envPassword) {
    const { rows } = await db.query(
      'SELECT id, role, is_active FROM users WHERE phone = $1 LIMIT 1',
      [envPhone]
    );
    if (!rows[0] || rows[0].role !== 'admin' || rows[0].is_active === false) {
      await provisionAdmin({ name: envName, phone: envPhone, email: envEmail, password: envPassword });
      console.log(`AgriAid admin provisioned for phone ${envPhone}`);
    }
    return;
  }

  if (process.env.NODE_ENV === 'production') {
    return;
  }

  const { rows } = await db.query(
    'SELECT id FROM users WHERE phone = $1 LIMIT 1',
    [DEFAULT_ADMIN.phone]
  );
  if (rows.length === 0) {
    await provisionAdmin(DEFAULT_ADMIN);
    console.log(`AgriAid dev admin seeded (phone: ${DEFAULT_ADMIN.phone})`);
  }
}

module.exports = { DEFAULT_ADMIN, provisionAdmin, ensureAdminAccount };
