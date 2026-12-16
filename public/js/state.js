// Event sourcing: state is never stored, it is rebuilt by replaying every operation in time order.
export function replay(ops) {
  const p = {}, c = {}, stock = {}, debt = {}, sales = [], expenses = [];
  [...ops].sort((a, b) => a.ts - b.ts || (a.id < b.id ? -1 : 1)).forEach(o => {
    const d = o.data;
    if (o.kind === 'product') p[d.id] = { ...p[d.id], ...d };       // last write wins
    else if (o.kind === 'customer') c[d.id] = { ...c[d.id], ...d };
    else if (o.kind === 'stock') stock[d.pid] = (stock[d.pid] || 0) + d.qty;
    else if (o.kind === 'sale') {
      sales.push({ ...d, ts: o.ts });
      d.items.forEach(i => { stock[i.pid] = (stock[i.pid] || 0) - i.qty; });
      if (d.method === 'credit') debt[d.cid] = (debt[d.cid] || 0) + d.total;
    } else if (o.kind === 'payment') debt[d.cid] = (debt[d.cid] || 0) - d.amount;
    else if (o.kind === 'expense') expenses.push({ ...d, ts: o.ts });
  });
  return { p, c, stock, debt, sales, expenses };
}
export const stockOf = (S, id) => S.stock[id] || 0;
export const isLow = (S, p) => stockOf(S, p.id) <= (p.low ?? 5);
export const lowItems = S => Object.values(S.p).filter(p => !p.off && isLow(S, p));
export const startOfDay = (d = Date.now()) => new Date(d).setHours(0, 0, 0, 0);

export function dayReport(S, since = startOfDay()) {
  const sales = S.sales.filter(s => s.ts >= since), byMethod = {}, top = {};
  let gross = 0, net = 0, tax = 0, profit = 0;
  for (const s of sales) {
    gross += s.total; net += s.net; tax += s.tax;
    byMethod[s.method] = (byMethod[s.method] || 0) + s.total;
    let cogs = 0;
    for (const i of s.items) { cogs += i.cost * i.qty; top[i.pid] = { name: i.name, qty: (top[i.pid]?.qty || 0) + i.qty }; }
    profit += s.net - cogs;
  }
  const spent = S.expenses.filter(e => e.ts >= since).reduce((t, e) => t + e.amount, 0);
  return { count: sales.length, gross, net, tax, profit, spent, netProfit: profit - spent, byMethod,
    top: Object.values(top).sort((a, b) => b.qty - a.qty).slice(0, 5) };
}
