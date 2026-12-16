import { esc } from '../utils.js';
import { stockOf, isLow } from '../state.js';

export function stockView(x) {
  const { S, t, m } = x;
  const ps = Object.values(S.p).filter(p => !p.off).sort((a, b) => stockOf(S, a.id) - stockOf(S, b.id));
  return `<h2>${t('add_product')}</h2>
  <form id="pf"><input class="wide" name="name" placeholder="${esc(t('name'))}" required>
    <input name="price" type="number" min="0" step="any" placeholder="${esc(t('price'))}" required>
    <input name="cost" type="number" min="0" step="any" placeholder="${esc(t('cost'))}">
    <input name="qty" type="number" min="0" placeholder="${esc(t('qty'))}">
    <input name="low" type="number" min="0" placeholder="${esc(t('alert_at'))}">
    <input class="wide" name="barcode" placeholder="${esc(t('barcode'))}">
    <button>${t('save_product')}</button></form>
  <h2>${t('stock')}</h2><div class="list">${ps.map(p => `<div class="row"><div><b>${esc(p.name)}</b><br><small class="mute">${m(p.price)}${p.barcode ? ' / ' + esc(p.barcode) : ''}</small></div>
    <span class="${isLow(S, p) ? 'low' : ''}">${stockOf(S, p.id)}${isLow(S, p) ? ' ' + t('low') : ''}</span>
    <button class="pill" data-act="restock" data-id="${p.id}">${t('restock')}</button>
    <button class="pill" data-act="price" data-id="${p.id}">${t('set_price')}</button></div>`).join('') || `<p class="empty">${t('none')}</p>`}</div>`;
}
