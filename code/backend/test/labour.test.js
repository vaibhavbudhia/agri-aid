const test = require('node:test');
const assert = require('node:assert');
const h = require('./helpers');

const opts = { skip: !h.enabled && 'set TEST_DATABASE_URL to run integration tests' };

test('labour requests', opts, async (t) => {
  await h.start();
  t.after(h.stop);

  const farmer = await h.register('farmer');
  const stranger = await h.register('farmer');
  const worker = await h.register('labourer');
  const post = (token, over = {}) => h.api('/labour-requests', {
    method: 'POST', token,
    body: { work_type: 'Harvesting', workers_needed: 2, work_date: h.futureDate(), duration_days: 3, ...over },
  });

  await t.test('only farmers can post (403)', async () => {
    assert.strictEqual((await post(worker.token)).status, 403);
  });

  await t.test('past dates and bad counts are rejected (400)', async () => {
    assert.strictEqual((await post(farmer.token, { work_date: '2020-01-01' })).status, 400);
    assert.strictEqual((await post(farmer.token, { workers_needed: 0 })).status, 400);
    assert.strictEqual((await post(farmer.token, { latitude: 999 })).status, 400);
  });

  let request;
  await t.test('farmer posts a request', async () => {
    const r = await post(farmer.token);
    assert.strictEqual(r.status, 201);
    assert.strictEqual(r.data.status, 'open');
    request = r.data;
  });

  await t.test('worker sees it, owner does not see own request as nearby work', async () => {
    const seen = await h.api('/labour-requests/nearby', { token: worker.token });
    assert.ok(seen.data.results.some((x) => x.id === request.id));
    const own = await h.api('/labour-requests/nearby', { token: farmer.token });
    assert.ok(!own.data.results.some((x) => x.id === request.id));
  });

  await t.test('owner cannot apply to own request (403)', async () => {
    assert.strictEqual((await h.api(`/labour-requests/${request.id}/applications`, { method: 'POST', token: farmer.token, body: {} })).status, 403);
  });

  let application;
  await t.test('worker applies', async () => {
    const r = await h.api(`/labour-requests/${request.id}/applications`, { method: 'POST', token: worker.token, body: { message: 'Available' } });
    assert.strictEqual(r.status, 201);
    assert.strictEqual(r.data.status, 'pending');
    application = r.data;
  });

  await t.test('only the owner can view applicants', async () => {
    assert.strictEqual((await h.api(`/labour-requests/${request.id}/applications`, { token: stranger.token })).status, 403);
    assert.strictEqual((await h.api(`/labour-requests/${request.id}/applications`, { token: worker.token })).status, 403);
    const ok = await h.api(`/labour-requests/${request.id}/applications`, { token: farmer.token });
    assert.strictEqual(ok.status, 200);
    assert.strictEqual(ok.data.results.length, 1);
  });

  await t.test('only the owner can decide (403 for others)', async () => {
    const r = await h.api(`/labour-requests/applications/${application.id}`, { method: 'PATCH', token: stranger.token, body: { status: 'accepted' } });
    assert.strictEqual(r.status, 403);
  });

  await t.test('accepting moves the request to matched', async () => {
    const r = await h.api(`/labour-requests/applications/${application.id}`, { method: 'PATCH', token: farmer.token, body: { status: 'accepted' } });
    assert.strictEqual(r.status, 200);
    const mine = await h.api('/labour-requests/mine', { token: farmer.token });
    assert.strictEqual(mine.data.results.find((x) => x.id === request.id).status, 'matched');
  });

  await t.test('rejecting afterwards reopens the request', async () => {
    await h.api(`/labour-requests/applications/${application.id}`, { method: 'PATCH', token: farmer.token, body: { status: 'rejected' } });
    const mine = await h.api('/labour-requests/mine', { token: farmer.token });
    assert.strictEqual(mine.data.results.find((x) => x.id === request.id).status, 'open');
  });
});
