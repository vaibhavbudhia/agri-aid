// Verifies the JWT in the Authorization header, attaches decoded payload to req.user.
// Owner: Vaibhav Budhia

const jwt = require('jsonwebtoken');
const db = require('../config/db');

const JWT_SECRET = process.env.JWT_SECRET || 'dev-secret-change-in-production';

async function requireAuth(req, res, next) {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) {
    return res.status(401).json({ error: { code: 'UNAUTHORIZED', message: 'missing or malformed Authorization header' } });
  }

  const token = header.slice('Bearer '.length);
  let payload;
  try {
    payload = jwt.verify(token, JWT_SECRET);
  } catch (err) {
    return res.status(401).json({ error: { code: 'UNAUTHORIZED', message: 'invalid or expired token' } });
  }
  try {
    const { rows } = await db.query('SELECT id,role,is_active FROM users WHERE id=$1',[payload.id]);
    if (!rows[0] || rows[0].is_active === false) return res.status(401).json({ error: { code: 'UNAUTHORIZED', message: 'account is unavailable' } });
    req.user = { id: rows[0].id, role: rows[0].role, iat: payload.iat, exp: payload.exp };
    next();
  } catch (err) {
    return res.status(503).json({ error: { code: 'SERVICE_UNAVAILABLE', message: 'account service is temporarily unavailable' } });
  }
}

module.exports = { requireAuth };
