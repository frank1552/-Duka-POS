import { esc } from '../utils.js';

export function creditView(x) {
  const { S, t, m } = x;
  const cs = Object.values(S.c).sort((a, b) => (S.debt[b.id] || 0) - (S.debt[a.id] || 0));
  const owed = Object.values(S.debt).reduce((n, v) => n + Math.max(v, 0), 0);
  return `<div class="stat"><span class="mute">${t('owed')}</span><b class="owe">${m(owed)}</b></div>
  <h2>${t('add_customer')}</h2>
  <form id="cf"><input name="name" placeholder="${esc(t('name'))}" required><input name="phone" type="tel" placeholder="${esc(t('phone'))}"><button>${t('save_customer')}</button></form>
  <h2>${t('customers')}</h2><div class="list">${cs.map(c => { const d = S.debt[c.id] || 0; return `<div class="row"><div><b>${esc(c.name)}</b><br><small class="mute">${esc(c.phone)}</small></div>
    <span class="${d > 0 ? 'owe' : 'mute'}">${m(d)}</span>
    ${d > 0 && /^\+\d{8,15}$/.test(c.phone || '') && x.shop ? `<button class="pill" data-act="remind" data-id="${c.id}">${t('remind')}</button>` : ''}
    <button class="pill" data-act="pay" data-id="${c.id}" ${d > 0 ? '' : 'disabled'}>${t('paid')}</button></div>`; }).join('') || `<p class="empty">${t('none')}</p>`}</div>`;
}
