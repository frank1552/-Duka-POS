# Contributing

1. Fork, then create a branch: `git checkout -b feat/my-change`
2. `npm install && npm test` (tests must pass)
3. Keep commits small with clear messages, for example `feat: add Pix payment method for Brasil`
4. Open a pull request describing what changed and why

## Easy first contributions
- Add a country to `public/js/config/countries.js` (see `docs/MARKETS.md`)
- Translate missing keys in `public/js/i18n/*.js` (copy keys from `en.js`)
- Add a language: create `xx.js`, register it in `i18n/index.js`
- Improve a payment integration under `server/payments/`

## Releasing
Run `npm run build:sw` to refresh the offline cache list, then commit.
