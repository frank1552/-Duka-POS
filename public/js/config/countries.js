// Market presets. These are DEFAULTS: tax rates and payment rails change, and users can override
// the tax rate in Settings. Add a market by adding one object here (see docs/MARKETS.md).
const P = (id, label) => ({ id, label });
export const COUNTRIES = [
  { code: 'KE', name: 'Kenya', cur: 'KES', locale: 'en-KE', lang: 'en', tax: { name: 'VAT', rate: 0.16 }, pay: [P('mpesa', 'M-Pesa'), P('airtel', 'Airtel Money')] },
  { code: 'UG', name: 'Uganda', cur: 'UGX', locale: 'en-UG', lang: 'en', tax: { name: 'VAT', rate: 0.18 }, pay: [P('momo', 'MTN MoMo'), P('airtel', 'Airtel Money')] },
  { code: 'TZ', name: 'Tanzania', cur: 'TZS', locale: 'sw-TZ', lang: 'sw', tax: { name: 'VAT', rate: 0.18 }, pay: [P('mpesa', 'M-Pesa'), P('airtel', 'Airtel Money')] },
  { code: 'RW', name: 'Rwanda', cur: 'RWF', locale: 'en-RW', lang: 'en', tax: { name: 'VAT', rate: 0.18 }, pay: [P('momo', 'MTN MoMo'), P('airtel', 'Airtel Money')] },
  { code: 'NG', name: 'Nigeria', cur: 'NGN', locale: 'en-NG', lang: 'en', tax: { name: 'VAT', rate: 0.075 }, pay: [P('transfer'), P('card'), P('opay', 'OPay')] },
  { code: 'GH', name: 'Ghana', cur: 'GHS', locale: 'en-GH', lang: 'en', tax: { name: 'VAT', rate: 0.15 }, pay: [P('momo', 'MTN MoMo'), P('telecel', 'Telecel Cash')] },
  { code: 'ZA', name: 'South Africa', cur: 'ZAR', locale: 'en-ZA', lang: 'en', tax: { name: 'VAT', rate: 0.15 }, pay: [P('card'), P('transfer'), P('snapscan', 'SnapScan')] },
  { code: 'SN', name: 'Senegal', cur: 'XOF', locale: 'fr-SN', lang: 'fr', tax: { name: 'TVA', rate: 0.18 }, pay: [P('wave', 'Wave'), P('orange', 'Orange Money')] },
  { code: 'CI', name: "Côte d'Ivoire", cur: 'XOF', locale: 'fr-CI', lang: 'fr', tax: { name: 'TVA', rate: 0.18 }, pay: [P('wave', 'Wave'), P('orange', 'Orange Money'), P('momo', 'MTN MoMo')] },
  { code: 'IN', name: 'India', cur: 'INR', locale: 'en-IN', lang: 'en', tax: { name: 'GST', rate: 0.18 }, pay: [P('upi', 'UPI'), P('card')] },
  { code: 'BD', name: 'Bangladesh', cur: 'BDT', locale: 'en-BD', lang: 'en', tax: { name: 'VAT', rate: 0.15 }, pay: [P('bkash', 'bKash'), P('nagad', 'Nagad')] },
  { code: 'PH', name: 'Philippines', cur: 'PHP', locale: 'en-PH', lang: 'en', tax: { name: 'VAT', rate: 0.12 }, pay: [P('gcash', 'GCash'), P('maya', 'Maya')] },
  { code: 'ID', name: 'Indonesia', cur: 'IDR', locale: 'id-ID', lang: 'en', tax: { name: 'PPN', rate: 0.11 }, pay: [P('qris', 'QRIS'), P('gopay', 'GoPay')] },
  { code: 'BR', name: 'Brasil', cur: 'BRL', locale: 'pt-BR', lang: 'pt', tax: { name: 'Imposto', rate: 0 }, pay: [P('pix', 'Pix'), P('card')] },
  { code: 'MX', name: 'México', cur: 'MXN', locale: 'es-MX', lang: 'es', tax: { name: 'IVA', rate: 0.16 }, pay: [P('card'), P('spei', 'SPEI')] },
  { code: 'CO', name: 'Colombia', cur: 'COP', locale: 'es-CO', lang: 'es', tax: { name: 'IVA', rate: 0.19 }, pay: [P('nequi', 'Nequi'), P('card')] },
  { code: 'US', name: 'United States', cur: 'USD', locale: 'en-US', lang: 'en', tax: { name: 'Sales tax', rate: 0 }, pay: [P('card'), P('cashapp', 'Cash App')] },
  { code: 'GB', name: 'United Kingdom', cur: 'GBP', locale: 'en-GB', lang: 'en', tax: { name: 'VAT', rate: 0.2 }, pay: [P('card')] },
  { code: 'DE', name: 'Deutschland', cur: 'EUR', locale: 'de-DE', lang: 'en', tax: { name: 'MwSt', rate: 0.19 }, pay: [P('card')] }
];
export const byCode = code => COUNTRIES.find(c => c.code === code);
