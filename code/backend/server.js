// Entry point: starts the HTTP server. The app itself lives in app.js.
const app = require('./app');
const { ensureAdminAccount } = require('./src/config/seedAdmin');

const PORT = process.env.PORT || 4000;
app.listen(PORT, () => {
  console.log(`AgriAid backend on :${PORT}`);
  ensureAdminAccount().catch((err) => {
    console.warn('Admin bootstrap skipped:', err.message);
  });
});
