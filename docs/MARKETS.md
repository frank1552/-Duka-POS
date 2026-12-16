# Markets

Each market is one object in `public/js/config/countries.js`:

```js
{ code: 'KE', name: 'Kenya', cur: 'KES', locale: 'en-KE', lang: 'en',
  tax: { name: 'VAT', rate: 0.16 },
  pay: [P('mpesa', 'M-Pesa'), P('airtel', 'Airtel Money')] }
```

| Field | Meaning |
|---|---|
| `cur` | ISO 4217 currency code. Zero-decimal currencies are listed in `money.js` |
| `locale` | BCP 47 tag used by `Intl.NumberFormat` for symbols and separators |
| `lang` | default UI language (`en`, `sw`, `fr`, `es`, `pt`) |
| `tax` | tax name and default rate (shop owners can override in Settings) |
| `pay` | local payment methods. Cash and credit are always added |

## Included
Kenya, Uganda, Tanzania, Rwanda, Nigeria, Ghana, South Africa, Senegal, Côte d'Ivoire, India, Bangladesh, Philippines, Indonesia, Brasil, México, Colombia, United States, United Kingdom, Deutschland.

## Important
- **Tax rates are defaults, not tax advice.** Rates change, and many countries have several rates, exemptions or state-level taxes (United States sales tax, Brazil's ICMS, India's GST slabs). Brazil and the United States default to 0 for that reason. Check with the local tax authority.
- Payment methods here are labels for how the customer paid. Only M-Pesa (Daraja) has a live integration; others are recorded manually.
- Phone numbers for SMS must be in international format (`+254...`).

## Adding a market
1. Add the object above. 2. Add a translation if the language is new (`i18n/`). 3. Run `npm test`; the test suite validates every preset. 4. Open a pull request.
