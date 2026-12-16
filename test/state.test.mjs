import test from 'node:test';
import assert from 'node:assert';
import { replay, dayReport, lowItems } from '../public/js/state.js';

const now = Date.now();
const ops = [
  { id: 'a', kind: 'product', ts: now - 5, data: { id: 'p1', name: 'Unga', price: 100, cost: 60, low: 5 } },
  { id: 'b', kind: 'stock', ts: now - 4, data: { pid: 'p1', qty: 10 } },
  { id: 'c', kind: 'customer', ts: now - 3, data: { id: 'c1', name: 'Mama Njeri', phone: '+254700000000' } },
  { id: 'd', kind: 'sale', ts: now - 2, data: { id: 's1', method: 'credit', cid: 'c1', net: 200, tax: 0, total: 200, items: [{ pid: 'p1', name: 'Unga', qty: 2, price: 100, cost: 60 }] } },
  { id: 'e', kind: 'payment', ts: now - 1, data: { id: 'x', cid: 'c1', amount: 50 } },
  { id: 'f', kind: 'expense', ts: now, data: { id: 'x1', label: 'Transport', amount: 30 } }
];

test('replay derives stock and debt', () => {
  const S = replay(ops);
  assert.equal(S.stock.p1, 8);
  assert.equal(S.debt.c1, 150);
});
test('replay is order independent and idempotent by design', () => {
  assert.deepEqual(replay([...ops].reverse()).stock, replay(ops).stock);
});
test('last write wins for product edits', () => {
  const S = replay([...ops, { id: 'g', kind: 'product', ts: now + 1, data: { id: 'p1', price: 120 } }]);
  assert.equal(S.p.p1.price, 120);
  assert.equal(S.p.p1.name, 'Unga');
});
test('day report computes profit after expenses', () => {
  const r = dayReport(replay(ops), now - 1000);
  assert.equal(r.gross, 200);
  assert.equal(r.profit, 80);
  assert.equal(r.netProfit, 50);
  assert.equal(r.byMethod.credit, 200);
});
test('low stock detection', () => {
  const S = replay([...ops, { id: 'h', kind: 'stock', ts: now + 2, data: { pid: 'p1', qty: -4 } }]);
  assert.equal(lowItems(S).length, 1);
});
