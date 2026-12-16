const test = require('node:test');
const assert = require('node:assert');
const os = require('os');
const path = require('path');
const { FileStore } = require('../server/store');
const { createApp } = require('../server/app');

const file = path.join(os.tmpdir(), `duka-${Date.now()}.json`);
let srv, base;
test.before(() => { srv = createApp({ store: new FileStore(file), config: { mpesa: {}, at: {} } }).listen(0); base = `http://localhost:${srv.address().port}`; });
test.after(() => srv.close());
const post = (url, body) => fetch(base + url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });

test('sync deduplicates and returns only newer ops', async () => {
  const op = { id: 'a1', kind: 'stock', data: { pid: 'p1', qty: 5 }, ts: 1 };
  await post('/api/sync', { shop: 'test-shop', ops: [op] });
  const again = await (await post('/api/sync', { shop: 'test-shop', since: 0, ops: [op] })).json();
  assert.equal(again.seq, 1); assert.equal(again.ops.length, 1);
  assert.equal((await (await post('/api/sync', { shop: 'test-shop', since: 1, ops: [] })).json()).ops.length, 0);
});
test('two devices converge on the same log', async () => {
  await post('/api/sync', { shop: 'two-devices', ops: [{ id: 'x', kind: 'stock', data: {}, ts: 1 }] });
  await post('/api/sync', { shop: 'two-devices', ops: [{ id: 'y', kind: 'stock', data: {}, ts: 2 }] });
  const r = await (await post('/api/sync', { shop: 'two-devices', since: 0, ops: [] })).json();
  assert.deepEqual(r.ops.map(o => o.id), ['x', 'y']);
});
test('rejects bad shop codes', async () => {
  assert.equal((await post('/api/sync', { shop: '../etc', ops: [] })).status, 400);
  assert.equal((await post('/api/sync', { shop: '__proto__', ops: [] })).status, 400);
});
test('payments and sms require a known shop', async () => {
  assert.equal((await post('/api/pay/mpesa/stk', { shop: 'nobody-here', phone: '0712345678', amount: 10 })).status, 403);
  assert.equal((await post('/api/sms/send', { shop: 'nobody-here', to: '+254712345678', message: 'hi' })).status, 403);
});
test('mpesa phone normalisation', () => {
  const { normalizePhone } = require('../server/payments/mpesa')({});
  assert.equal(normalizePhone('0712345678'), '254712345678');
  assert.equal(normalizePhone('+254712345678'), '254712345678');
});
