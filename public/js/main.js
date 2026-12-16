import { $, uid, esc } from './utils.js';
import { getAllOps, putOp, getMeta, setMeta } from './db.js';
import { replay, stockOf, lowItems } from './state.js';
import { COUNTRIES, byCode } from './config/countries.js';
import { makeT } from './i18n/index.js';
import { fmt, totals } from './money.js';
import { pushPull, postJSON } from './sync.js';
import { buildReceipt, whatsappUrl } from './receipt.js';
import { toCSV, download } from './export.js';
import { scanOnce } from './scan.js';
import { sellView } from './views/sell.js';
import { stockView } from './views/stock.js';
import { creditView } from './views/credit.js';
import { reportView } from './views/report.js';
import { settingsView } from './views/settings.js';

const VIEWS = { sell: sellView, stock: stockView, credit: creditView, today: reportView, settings: settingsView };
const guess = () => { try { const r = new Intl.Locale(navigator.language).region; return byCode(r) ? r : 'KE'; } catch { return 'KE'; } };
let settings = { country: guess(), lang: '', shop: '', shopName: '', inclusive: true, taxRate: null, ...JSON.parse(localStorage.getItem('duka.settings') || '{}') };
let ops = [], S = replay([]), view = 'sell', cart = {}, method = 'cash', cid = '', syncing = false, lastReceipt = '';

function ctx() {
  const c = byCode(settings.country), t = makeT(settings.lang || c.lang);
  const methods = [{ id: 'cash', label: t('pay_cash') }, ...c.pay.map(p => ({ id: p.id, label: p.label || t('pay_' + p.id) })), { id: 'credit', label: t('pay_credit') }];
  return { S, t, c, methods, settings, cart, method, cid, shop: settings.shop, shopName: settings.shopName,
    rate: settings.taxRate ?? c.tax.rate, taxName: c.tax.name, inclusive: settings.inclusive, m: n => fmt(n, c.cur, c.locale) };
}
const pending = () => ops.filter(o => !o.synced).length;

function render() {
  const x = ctx(), { t } = x, n = pending();
  const st = $('#status');
  st.textContent = !settings.shop ? t('local') : !navigator.onLine ? t('offline', { n }) : syncing ? t('syncing') : n ? t('waiting', { n }) : t('synced');
  st.className = settings.shop && (!navigator.onLine || n) ? 'off' : '';
  document.querySelectorAll('nav button').forEach(b => { b.classList.toggle('on', b.dataset.v === view); b.firstChild.textContent = t(b.dataset.v === 'today' ? 'today' : b.dataset.v); });
  $('#badge').textContent = lowItems(S).length || '';
  $('#view').innerHTML = VIEWS[view](x);
}

function op(kind, data) {
  const o = { id: uid(), kind, data, ts: Date.now(), synced: 0 };
  ops.push(o); putOp(o).catch(console.error);
  S = replay(ops); render(); sync();
}

async function sync() {
  if (!settings.shop || !navigator.onLine || syncing) return;
  syncing = true; render();
  try {
    const out = ops.filter(o => !o.synced), since = (await getMeta('seq')) || 0;
    const j = await pushPull({ shop: settings.shop, since, ops: out });
    const have = new Set(ops.map(o => o.id));
    for (const o of out) { o.synced = 1; await putOp(o); }
    for (const o of j.ops) {
      if (have.has(o.id)) continue;
      const n = { id: o.id, kind: o.kind, data: o.data, ts: o.ts, synced: 1 };
      ops.push(n); await putOp(n);
    }
    await setMeta('seq', j.seq); S = replay(ops);
  } catch (e) { console.warn('Sync will retry:', e.message); }
  finally { syncing = false; render(); }
}

function cartLines(x) {
  return Object.entries(cart).filter(([id]) => S.p[id]).map(([id, qty]) => ({ id, qty, price: S.p[id].price, name: S.p[id].name }));
}

function checkout() {
  const x = ctx(), lines = cartLines(x);
  if (!lines.length) return;
  if (method === 'credit' && !cid) return alert(x.t('who_credit'));
  const tt = totals(lines, x.rate, x.inclusive, x.c.cur);
  const sale = { id: uid(), items: lines.map(l => ({ pid: l.id, name: l.name, qty: l.qty, price: l.price, cost: S.p[l.id].cost || 0 })),
    ...tt, rate: x.rate, method, cid: method === 'credit' ? cid : null };
  op('sale', sale); cart = {};
  lastReceipt = buildReceipt({ ...sale, ts: Date.now() }, ctx());
  $('#dlg').innerHTML = `<pre>${esc(lastReceipt)}</pre><div class="row wrap"><button class="pill" data-act="print">${x.t('print')}</button>
    <button class="pill" data-act="wa">${x.t('whatsapp')}</button><button class="pill" data-act="closedlg">${x.t('close')}</button></div>`;
  $('#dlg').showModal();
}

function addToCart(id) { if ((cart[id] || 0) < stockOf(S, id)) cart[id] = (cart[id] || 0) + 1; }
const prompts = {
  restock: id => { const q = parseInt(prompt(`+ ${S.p[id].name}`), 10); if (q > 0) op('stock', { pid: id, qty: q }); else render(); },
  price: id => { const v = parseFloat(prompt(S.p[id].name, S.p[id].price)); if (v >= 0) op('product', { id, price: v }); else render(); },
  pay: id => { const a = parseFloat(prompt(`${S.c[id].name}: ${ctx().m(S.debt[id] || 0)}`)); if (a > 0) op('payment', { id: uid(), cid: id, amount: a }); else render(); }
};

const actions = {
  add: id => { addToCart(id); render(); }, inc: id => { addToCart(id); render(); },
  dec: id => { if (--cart[id] <= 0) delete cart[id]; render(); },
  method: (_i, b) => { method = b.dataset.m; render(); },
  checkout, restock: prompts.restock, price: prompts.price, pay: prompts.pay,
  shop: () => { view = 'settings'; render(); },
  closedlg: () => $('#dlg').close(), print: () => window.print(), wa: () => window.open(whatsappUrl(lastReceipt)),
  scan: async () => { const code = await scanOnce(); if (code) pickByCode(code); },
  stk: async () => {
    const x = ctx(), phone = prompt('Customer M-Pesa number, e.g. 0712345678'); if (!phone) return;
    const total = totals(cartLines(x), x.rate, x.inclusive, x.c.cur).total;
    try { await postJSON('/api/pay/mpesa/stk', { shop: settings.shop, phone, amount: total, ref: 'DUKA' }); alert('Request sent. Ask the customer to confirm on their phone, then complete the sale.'); }
    catch (e) { alert(e.message); }
  },
  remind: async id => {
    const x = ctx(), c = S.c[id];
    try { await postJSON('/api/sms/send', { shop: settings.shop, to: c.phone, message: x.t('remind_msg', { name: c.name, amount: x.m(S.debt[id]), shop: settings.shopName || 'our shop' }) }); alert('SMS sent'); }
    catch (e) { alert(e.message); }
  },
  'csv-sales': () => download('sales.csv', toCSV([['date', 'id', 'method', 'net', 'tax', 'total', 'items'],
    ...S.sales.map(s => [new Date(s.ts).toISOString(), s.id, s.method, s.net, s.tax, s.total, s.items.map(i => `${i.name} x${i.qty}`).join('; ')])])),
  'csv-stock': () => download('stock.csv', toCSV([['name', 'barcode', 'price', 'cost', 'stock'],
    ...Object.values(S.p).map(p => [p.name, p.barcode, p.price, p.cost, stockOf(S, p.id)])])),
  backup: () => download('duka-backup.json', JSON.stringify({ v: 1, ops }), 'application/json')
};

function pickByCode(code) {
  const p = Object.values(S.p).find(p => p.barcode && p.barcode === code && !p.off);
  if (p) { addToCart(p.id); render(); } else alert(code);
}

document.addEventListener('click', e => {
  const b = e.target.closest('[data-act],[data-v]'); if (!b) return;
  if (b.dataset.v) { view = b.dataset.v; return render(); }
  actions[b.dataset.act]?.(b.dataset.id, b);
});
document.addEventListener('change', async e => {
  if (e.target.id === 'cust') cid = e.target.value;
  if (e.target.id === 'rf' && e.target.files[0]) {
    const data = JSON.parse(await e.target.files[0].text()), have = new Set(ops.map(o => o.id));
    for (const o of data.ops || []) if (!have.has(o.id)) { const n = { ...o, synced: 0 }; ops.push(n); await putOp(n); }
    S = replay(ops); render(); sync();
  }
});
document.addEventListener('input', e => {   // filter the item grid without re-rendering (keeps focus)
  if (e.target.id !== 'q') return;
  const q = e.target.value.toLowerCase();
  document.querySelectorAll('.item').forEach(i => { i.hidden = q && !i.dataset.name.includes(q) && i.dataset.bc !== q; });
});
document.addEventListener('keydown', e => {   // USB/Bluetooth scanners type the code then press Enter
  if (e.key !== 'Enter' || e.target.id !== 'q') return;
  e.preventDefault(); const q = e.target.value.trim(); if (!q) return;
  const vis = [...document.querySelectorAll('.item:not([hidden]):not(:disabled)')];
  const hit = vis.find(i => i.dataset.bc === q) || (vis.length === 1 ? vis[0] : null);
  if (hit) { addToCart(hit.dataset.id); render(); $('#q')?.focus(); }
});
document.addEventListener('submit', e => {
  e.preventDefault();
  const f = Object.fromEntries(new FormData(e.target)), id = e.target.id;
  if (id === 'pf') {
    const pid = uid();
    op('product', { id: pid, name: f.name.trim(), price: +f.price, cost: +f.cost || 0, low: f.low === '' ? 5 : +f.low, barcode: f.barcode.trim() });
    if (+f.qty > 0) op('stock', { pid, qty: +f.qty });
  } else if (id === 'cf') op('customer', { id: uid(), name: f.name.trim(), phone: f.phone.trim() });
  else if (id === 'ef') op('expense', { id: uid(), label: f.label.trim(), amount: +f.amount });
  else if (id === 'sf') {
    settings = { ...settings, country: f.country, lang: f.lang, shopName: f.shopName.trim(), shop: f.shop.trim(), inclusive: f.inclusive === 'on', taxRate: f.rate === '' ? null : +f.rate / 100 };
    localStorage.setItem('duka.settings', JSON.stringify(settings)); view = 'sell'; render(); sync();
  }
});
addEventListener('online', () => { sync(); render(); });
addEventListener('offline', render);

(async () => {
  ops = await getAllOps(); S = replay(ops);
  if (!localStorage.getItem('duka.settings')) view = 'settings';   // first run: choose a country
  render();
  if ('serviceWorker' in navigator) navigator.serviceWorker.register('/sw.js');
  sync(); setInterval(sync, 30000);
})();
