import { esc } from '../utils.js';
import { dayReport } from '../state.js';

export function reportView(x) {
  const { S, t, m, methods } = x, r = dayReport(S);
  const label = id => methods.find(p => p.id === id)?.label || id;
  const stat = (k, v, cls = '') => `<div class="stat"><span class="mute">${k}</span><b class="${cls}">${v}</b></div>`;
  return `<div class="stats">${stat(t('sales_today'), m(r.gross))}${stat(t('profit_today'), m(r.profit))}
    ${stat(t('tax_today') + ' (' + x.taxName + ')', m(r.tax))}${stat(t('net_profit'), m(r.netProfit))}
    ${Object.entries(r.byMethod).map(([id, v]) => stat(label(id), m(v), id === 'credit' ? 'owe' : '')).join('')}</div>
  <h2>${t('best')}</h2><div class="list">${r.top.map(i => `<div class="row"><div>${esc(i.name)}</div><b>${i.qty}</b></div>`).join('') || `<p class="empty">${t('none')}</p>`}</div>
  <h2>${t('expenses')}: ${m(r.spent)}</h2>
  <form id="ef"><input name="label" placeholder="${esc(t('label'))}" required><input name="amount" type="number" min="0" step="any" placeholder="${esc(t('amount'))}" required><button>${t('add_expense')}</button></form>`;
}
