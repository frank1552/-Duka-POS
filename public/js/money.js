const ZERO_DECIMAL = { KES: 0, UGX: 0, TZS: 0, RWF: 0, XOF: 0, IDR: 0, COP: 0 };
export const decimals = cur => ZERO_DECIMAL[cur] ?? 2;
export const round = (n, d) => { const f = 10 ** d; return Math.round((n + Number.EPSILON) * f) / f; };
export const fmt = (n, cur, locale = 'en') => new Intl.NumberFormat(locale, {
  style: 'currency', currency: cur, minimumFractionDigits: decimals(cur), maximumFractionDigits: decimals(cur)
}).format(n);

// lines: [{price, qty}]. Inclusive: shelf prices already contain tax. Exclusive: tax is added on top.
export function totals(lines, rate = 0, inclusive = true, cur = 'USD') {
  const d = decimals(cur), sum = lines.reduce((t, l) => t + l.price * l.qty, 0);
  if (!rate) return { net: round(sum, d), tax: 0, total: round(sum, d) };
  if (inclusive) { const net = round(sum / (1 + rate), d); return { net, tax: round(sum - net, d), total: round(sum, d) }; }
  const tax = round(sum * rate, d);
  return { net: round(sum, d), tax, total: round(sum + tax, d) };
}
