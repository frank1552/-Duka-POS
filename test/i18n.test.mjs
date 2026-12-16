import test from 'node:test';
import assert from 'node:assert';
import { dictionaries, makeT } from '../public/js/i18n/index.js';
import { COUNTRIES } from '../public/js/config/countries.js';

test('translations only use known keys', () => {
  for (const [lang, d] of Object.entries(dictionaries)) {
    for (const k of Object.keys(d)) assert.ok(k in dictionaries.en, `${lang} has unknown key ${k}`);
  }
});
test('missing keys fall back to English', () => {
  assert.equal(makeT('fr')('remind'), dictionaries.en.remind);
  assert.equal(makeT('sw')('offline', { n: 3 }), 'Nje ya mtandao, 3 zinasubiri');
});
test('every country preset is well formed', () => {
  const seen = new Set();
  for (const c of COUNTRIES) {
    assert.ok(!seen.has(c.code), `duplicate ${c.code}`); seen.add(c.code);
    assert.ok(c.cur.length === 3 && c.locale && c.lang in dictionaries && c.tax.rate >= 0 && c.pay.length);
    assert.doesNotThrow(() => new Intl.NumberFormat(c.locale, { style: 'currency', currency: c.cur }));
  }
});
