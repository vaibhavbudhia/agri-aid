const test = require('node:test');
const assert = require('node:assert');
const h = require('./helpers');

const opts = { skip: !h.enabled && 'set TEST_DATABASE_URL to run integration tests' };

test('bookings', opts, async (t) => {
  await h.start();
  t.after(h.stop);

  const provider = await h.register('provider', { providerType: 'farmer' });
  const farmerA = await h.register('farmer');
  const farmerB = await h.register('farmer');
  const newResource = async () => (await h.api('/resources', { method: 'POST', token: provider.token, body: { type: 'tractor', usage_charge: 1000 } })).data;
  const book = (token, resource, from, to) => h.api('/bookings', { method: 'POST', token, body: { resource_id: resource.id, start_time: from, end_time: to } });
  const decide = (id, status) => h.api(`/bookings/${id}`, { method: 'PATCH', token: provider.token, body: { status } });

  await t.test('providers cannot book (403)', async () => {
    const r = await newResource();
    assert.strictEqual((await book(provider.token, r, '2026-12-01T08:00', '2026-12-01T10:00')).status, 403);
  });

  await t.test('end must be after start (400)', async () => {
    const r = await newResource();
    assert.strictEqual((await book(farmerA.token, r, '2026-12-01T10:00', '2026-12-01T08:00')).status, 400);
  });

  await t.test('requests outside declared availability are refused (409)', async () => {
    const r = await newResource();
    await h.api(`/resources/${r.id}/availability`, { method: 'POST', token: provider.token, body: { start_time: '2026-12-01T08:00', end_time: '2026-12-01T18:00' } });
    const out = await book(farmerA.token, r, '2026-12-02T08:00', '2026-12-02T10:00');
    assert.strictEqual(out.status, 409);
    assert.strictEqual(out.data.error.code, 'OUTSIDE_AVAILABILITY');
    assert.strictEqual((await book(farmerA.token, r, '2026-12-01T09:00', '2026-12-01T11:00')).status, 201);
  });

  await t.test('an accepted booking blocks overlapping requests but not adjacent ones', async () => {
    const r = await newResource();
    const first = (await book(farmerA.token, r, '2026-12-05T08:00', '2026-12-05T12:00')).data;
    assert.strictEqual((await decide(first.id, 'accepted')).status, 200);
    const overlap = await book(farmerB.token, r, '2026-12-05T11:00', '2026-12-05T14:00');
    assert.strictEqual(overlap.status, 409);
    assert.strictEqual(overlap.data.error.code, 'BOOKING_CONFLICT');
    assert.strictEqual((await book(farmerB.token, r, '2026-12-05T12:00', '2026-12-05T14:00')).status, 201);
  });

  await t.test('only the resource owner can decide (403)', async () => {
    const r = await newResource();
    const b = (await book(farmerA.token, r, '2026-12-06T08:00', '2026-12-06T10:00')).data;
    assert.strictEqual((await h.api(`/bookings/${b.id}`, { method: 'PATCH', token: farmerB.token, body: { status: 'accepted' } })).status, 403);
  });

  // Settles KNOWN_ISSUES D2: fire two accepts of overlapping pending bookings at the same instant,
  // many times. Exactly one may ever succeed.
  await t.test('concurrent accepts of overlapping bookings never both succeed', async () => {
    const ROUNDS = 30;
    const doubles = [];
    for (let i = 0; i < ROUNDS; i++) {
      const r = await newResource();
      const a = (await book(farmerA.token, r, '2026-12-10T08:00', '2026-12-10T12:00')).data;
      const b = (await book(farmerB.token, r, '2026-12-10T10:00', '2026-12-10T14:00')).data;
      const results = await Promise.all([decide(a.id, 'accepted'), decide(b.id, 'accepted')]);
      const ok = results.filter((x) => x.status === 200).length;
      if (ok !== 1) doubles.push({ round: i, statuses: results.map((x) => x.status) });
    }
    assert.deepStrictEqual(doubles, [], `double-booking happened in ${doubles.length}/${ROUNDS} rounds`);
  });
});
