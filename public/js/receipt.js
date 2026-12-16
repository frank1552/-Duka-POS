export function buildReceipt(sale, x) {
  const { m, t, taxName, shopName, methods } = x, w = 32;
  const line = (a, b) => a.slice(0, w - b.length - 1).padEnd(w - b.length) + b;
  const label = methods.find(p => p.id === sale.method)?.label || sale.method;
  return [
    (shopName || 'Duka POS'), new Date(sale.ts || Date.now()).toLocaleString(x.c.locale), '-'.repeat(w),
    ...sale.items.map(i => line(`${i.name} x${i.qty}`, m(i.price * i.qty))), '-'.repeat(w),
    ...(sale.tax ? [line(t('subtotal'), m(sale.net)), line(`${taxName} ${+(sale.rate * 100).toFixed(1)}%`, m(sale.tax))] : []),
    line(t('total').toUpperCase(), m(sale.total)), label, '', t('thanks')
  ].join('\n');
}
export const whatsappUrl = text => 'https://wa.me/?text=' + encodeURIComponent(text);
