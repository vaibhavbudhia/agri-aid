const test = require('node:test');
const assert = require('node:assert');
const h = require('./helpers');

const opts = { skip: !h.enabled && 'set TEST_DATABASE_URL to run integration tests' };

test('farm ledger', opts, async (t) => {
  await h.start();
  t.after(h.stop);

  const farmer = await h.register('farmer');
  const other = await h.register('farmer');
  const provider = await h.register('provider', { providerType: 'farmer' });
  const cycle = `Wheat-${Date.now()}`;
  const entry = (over = {}) => ({ entry_type: 'expense', category: 'seeds', amount: 300, entry_date: '2026-11-01', crop_cycle: cycle, ...over });

  await t.test('provider cannot read the ledger (403)', async () => {
    assert.strictEqual((await h.api('/ledger', { token: provider.token })).status, 403);
  });

  await t.test('no token is rejected (401)', async () => {
    assert.strictEqual((await h.api('/ledger')).status, 401);
  });

  await t.test('revenue must use produce_sale (400)', async () => {
    const r = await h.api('/ledger', { method: 'POST', token: farmer.token, body: entry({ entry_type: 'revenue', category: 'seeds' }) });
    assert.strictEqual(r.status, 400);
  });

  await t.test('amount must be positive (400)', async () => {
    const r = await h.api('/ledger', { method: 'POST', token: farmer.token, body: entry({ amount: -5 }) });
    assert.strictEqual(r.status, 400);
  });

  let expenseId;
  await t.test('season net = revenue - expense', async () => {
    const e = await h.api('/ledger', { method: 'POST', token: farmer.token, body: entry({ amount: 300 }) });
    assert.strictEqual(e.status, 201);
    expenseId = e.data.id;
    const r = await h.api('/ledger', { method: 'POST', token: farmer.token, body: entry({ entry_type: 'revenue', category: 'produce_sale', amount: 1000 }) });
    assert.strictEqual(r.status, 201);

    const list = await h.api('/ledger', { token: farmer.token });
    const row = list.data.summary.find((s) => s.crop_cycle === cycle);
    assert.strictEqual(Number(row.revenue), 1000);
    assert.strictEqual(Number(row.expense), 300);
    assert.strictEqual(Number(row.net), 700);
  });

  await t.test("another farmer cannot see the first farmer's entries", async () => {
    const list = await h.api('/ledger', { token: other.token });
    assert.strictEqual(list.status, 200);
    assert.ok(!list.data.results.some((x) => x.id === expenseId));
    assert.ok(!list.data.summary.some((s) => s.crop_cycle === cycle));
  });

  await t.test("another farmer cannot edit or delete them (404)", async () => {
    assert.strictEqual((await h.api(`/ledger/${expenseId}`, { method: 'DELETE', token: other.token })).status, 404);
    assert.strictEqual((await h.api(`/ledger/${expenseId}`, { method: 'PATCH', token: other.token, body: entry() })).status, 404);
  });

  await t.test('PATCH without an amount is rejected (400)', async () => {
    const { amount, ...noAmount } = entry();
    assert.strictEqual((await h.api(`/ledger/${expenseId}`, { method: 'PATCH', token: farmer.token, body: noAmount })).status, 400);
  });

  await t.test('owner can delete (204)', async () => {
    assert.strictEqual((await h.api(`/ledger/${expenseId}`, { method: 'DELETE', token: farmer.token })).status, 204);
  });
});
