import { esc } from '../utils.js';
import { COUNTRIES } from '../config/countries.js';
import { LANGS } from '../i18n/index.js';

export function settingsView(x) {
  const { t, settings: s, c } = x;
  return `<form id="sf">
    <label class="wide">${t('country')}<select name="country">${COUNTRIES.map(k => `<option value="${k.code}" ${k.code === s.country ? 'selected' : ''}>${esc(k.name)} (${k.cur})</option>`).join('')}</select></label>
    <label class="wide">${t('language')}<select name="lang"><option value="">${t('auto')}</option>${Object.entries(LANGS).map(([k, v]) => `<option value="${k}" ${k === s.lang ? 'selected' : ''}>${v}</option>`).join('')}</select></label>
    <label class="wide">${t('shop_name')}<input name="shopName" value="${esc(s.shopName)}"></label>
    <label class="wide">${t('shop_code')}<input name="shop" value="${esc(s.shop)}" pattern="[A-Za-z0-9-]{4,40}"></label>
    <label>${t('tax_rate')} (${esc(c.tax.name)})<input name="rate" type="number" min="0" max="100" step="any" value="${s.taxRate == null ? '' : +(s.taxRate * 100).toFixed(2)}" placeholder="${+(c.tax.rate * 100).toFixed(2)}"></label>
    <label class="check"><input type="checkbox" name="inclusive" ${s.inclusive ? 'checked' : ''}> ${t('inclusive')}</label>
    <button>${t('save')}</button></form>
  <h2>Data</h2><div class="row wrap">
    <button class="pill" data-act="csv-sales">${t('export_sales')}</button><button class="pill" data-act="csv-stock">${t('export_stock')}</button>
    <button class="pill" data-act="backup">${t('backup')}</button><label class="pill">${t('restore')}<input id="rf" type="file" accept="application/json" hidden></label></div>`;
}
