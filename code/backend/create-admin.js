// CLI helper to create or update an administrator account.
// Usage:
//   npm run create-admin -- 9000000000 StrongPassword123 "Site Admin" admin@agriaid.local
// Or set ADMIN_PHONE and ADMIN_PASSWORD in .env and run: npm run create-admin

require('dotenv').config();
const db = require('./src/config/db');
const { DEFAULT_ADMIN, provisionAdmin } = require('./src/config/seedAdmin');

async function main() {
  const [, , argPhone, argPassword, argName, argEmail] = process.argv;
  const phone = argPhone || process.env.ADMIN_PHONE || (process.env.NODE_ENV !== 'production' ? DEFAULT_ADMIN.phone : '');
  const password = argPassword || process.env.ADMIN_PASSWORD || (process.env.NODE_ENV !== 'production' ? DEFAULT_ADMIN.password : '');
  const name = argName || process.env.ADMIN_NAME || DEFAULT_ADMIN.name;
  const email = argEmail || process.env.ADMIN_EMAIL || DEFAULT_ADMIN.email;

  if (!phone || !password) {
    console.error('Usage: npm run create-admin -- <phone> <password> [name] [email]');
    process.exitCode = 1;
    return;
  }

  const admin = await provisionAdmin({ name, phone, email, password });
  console.log(`Admin account ready: ${admin.name} (${admin.phone}${admin.email ? `, ${admin.email}` : ''})`);
}

main()
  .catch((err) => {
    console.error('Failed to create admin account:', err.message);
    process.exitCode = 1;
  })
  .finally(() => db.end());
