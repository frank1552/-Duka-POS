import test from 'node:test';
import assert from 'node:assert';
import { totals, fmt, decimals } from '../public/js/money.js';

test('tax-inclusive prices extract tax', () => {
  assert.deepEqual(totals([{ price: 116, qty: 1 }], 0.16, true, 'KES'), { net: 100, tax: 16, total: 116 });
});
test('tax-exclusive prices add tax', () => {
  assert.deepEqual(totals([{ price: 100, qty: 2 }], 0.16, false, 'KES'), { net: 200, tax: 32, total: 232 });
});
test('zero rate means no tax', () => {
  assert.equal(totals([{ price: 50, qty: 3 }], 0, true, 'USD').tax, 0);
});
test('currency decimals and formatting', () => {
  assert.equal(decimals('UGX'), 0);
  assert.equal(decimals('USD'), 2);
  assert.ok(fmt(1234, 'KES', 'en-KE').includes('1,234'));
});
