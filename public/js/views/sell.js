import { esc } from '../utils.js';
import { stockOf, isLow, lowItems } from '../state.js';
import { totals } from '../money.js';

export function sellView(x) {
  const { S, t, m, cart, method, cid, methods, rate, inclusive, c } = x;
  const ps = Object.values(S.p).filter(p => !p.off);
  const lines = Object.entries(cart).filter(([id]) => S.p[id]).map(([id, qty]) => ({ id, qty, price: S.p[id].price, name: S.p[id].name }));
  const tt = totals(lines, rate, inclusive, c.cur), low = lowItems(S);
  return `${low.length ? `<div class="banner"><b>${t('low_banner')}</b> ${low.map(p => `${esc(p.name)} (${stockOf(S, p.id)})`).join(', ')}</div>` : ''}
  <div class="searchrow"><input id="q" type="search" placeholder="${esc(t('search'))}" autocomplete="off"><button class="pill" data-act="scan">${t('scan')}</button></div>
  <div class="grid">${ps.map(p => `<button class="item" data-act="add" data-id="${p.id}" data-name="${esc(p.name.toLowerCase())}" data-bc="${esc(p.barcode || '')}" ${stockOf(S, p.id) <= 0 ? 'disabled' : ''}>
    <b>${esc(p.name)}</b><span>${m(p.price)}</span><small class="${isLow(S, p) ? 'low' : ''}">${stockOf(S, p.id)} ${t('left')}</small></button>`).join('') || `<p class="empty">${t('no_products')}</p>`}</div>
  <section class="cart" aria-label="${esc(t('sell'))}">
    ${lines.map(l => `<div class="row"><span>${esc(l.name)}</span><span><button data-act="dec" data-id="${l.id}" aria-label="-">-</button> ${l.qty}
      <button data-act="inc" data-id="${l.id}" aria-label="+">+</button></span><span>${m(l.price * l.qty)}</span></div>`).join('') || `<div class="mute">${t('tap')}</div>`}
    ${tt.tax ? `<div class="row mute"><span>${t('subtotal')}</span><span>${m(tt.net)}</span></div><div class="row mute"><span>${x.taxName} ${+(rate * 100).toFixed(1)}%</span><span>${m(tt.tax)}</span></div>` : ''}
    <div class="row total"><span>${t('total')}</span><span>${m(tt.total)}</span></div>
    <div class="row wrap">${methods.map(p => `<button class="pill ${method === p.id ? 'on' : ''}" data-act="method" data-m="${p.id}">${esc(p.label)}</button>`).join('')}</div>
    ${method === 'credit' ? `<select id="cust" aria-label="${esc(t('customers'))}"><option value="">${t('who_credit')}</option>
      ${Object.values(S.c).map(cu => `<option value="${cu.id}" ${cid === cu.id ? 'selected' : ''}>${esc(cu.name)}</option>`).join('')}</select>` : ''}
    ${method === 'mpesa' && x.shop ? `<button class="pill" data-act="stk">${t('stk')}</button>` : ''}
    <button class="go" data-act="checkout" ${lines.length ? '' : 'disabled'}>${t('complete')}</button>
  </section>`;
}
