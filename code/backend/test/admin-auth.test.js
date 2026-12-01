const test = require('node:test');
const assert = require('node:assert');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

const authController = require('../src/controllers/auth.controller');
const userModel = require('../src/models/user.model');

function mockRes() {
  return {
    statusCode: 200,
    body: null,
    status(code) {
      this.statusCode = code;
      return this;
    },
    json(payload) {
      this.body = payload;
      return this;
    },
  };
}

test('adminLogin rejects missing credentials with 400', async () => {
  const res = mockRes();
  await authController.adminLogin({ body: { identifier: '', password: '' } }, res);
  assert.strictEqual(res.statusCode, 400);
  assert.strictEqual(res.body.error.code, 'VALIDATION_ERROR');
});

test('adminLogin rejects non-admin user with 403 after password verification', async (t) => {
  const passwordHash = await bcrypt.hash('secret123', 4);
  const originalFind = userModel.findByPhoneOrEmail;
  t.after(() => { userModel.findByPhoneOrEmail = originalFind; });

  userModel.findByPhoneOrEmail = async () => ({
    id: 'user-1',
    name: 'Farmer User',
    phone: '9111111111',
    email: null,
    role: 'farmer',
    is_active: true,
    password_hash: passwordHash,
  });

  const res = mockRes();
  await authController.adminLogin({ body: { identifier: '9111111111', password: 'secret123' } }, res);
  assert.strictEqual(res.statusCode, 403);
  assert.strictEqual(res.body.error.code, 'FORBIDDEN');
});

test('adminLogin rejects wrong password with 401', async (t) => {
  const passwordHash = await bcrypt.hash('correct-pass', 4);
  const originalFind = userModel.findByPhoneOrEmail;
  t.after(() => { userModel.findByPhoneOrEmail = originalFind; });

  userModel.findByPhoneOrEmail = async () => ({
    id: 'admin-1',
    name: 'Site Admin',
    phone: '9000000000',
    email: 'admin@agriaid.local',
    role: 'admin',
    is_active: true,
    password_hash: passwordHash,
  });

  const res = mockRes();
  await authController.adminLogin({ body: { identifier: 'admin@agriaid.local', password: 'wrong-pass' } }, res);
  assert.strictEqual(res.statusCode, 401);
  assert.strictEqual(res.body.error.code, 'INVALID_CREDENTIALS');
});

test('adminLogin issues an admin JWT on valid credentials', async (t) => {
  const passwordHash = await bcrypt.hash('Admin@123', 4);
  const originalFind = userModel.findByPhoneOrEmail;
  t.after(() => { userModel.findByPhoneOrEmail = originalFind; });

  userModel.findByPhoneOrEmail = async (identifier) => {
    assert.strictEqual(identifier, 'admin@agriaid.local');
    return {
      id: 'admin-1',
      name: 'Site Admin',
      phone: '9000000000',
      email: 'admin@agriaid.local',
      role: 'admin',
      is_active: true,
      password_hash: passwordHash,
    };
  };

  const res = mockRes();
  await authController.adminLogin({ body: { identifier: 'admin@agriaid.local', password: 'Admin@123' } }, res);

  assert.strictEqual(res.statusCode, 200);
  assert.strictEqual(res.body.role, 'admin');
  assert.strictEqual(res.body.user.email, 'admin@agriaid.local');
  const decoded = jwt.decode(res.body.token);
  assert.strictEqual(decoded.id, 'admin-1');
  assert.strictEqual(decoded.role, 'admin');
});
