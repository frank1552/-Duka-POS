# Duka POS

**An offline-first point of sale and inventory system for small shops, built for markets where the internet is unreliable.**
Works in 19 countries with local currencies, taxes, payment methods and five languages. Record sales, track stock, manage customer credit (*deni*), print receipts, and sync across phones whenever a connection appears.

> *Duka* is Swahili for "shop".

![Node](https://img.shields.io/badge/node-%3E%3D18-3c873a) ![PWA](https://img.shields.io/badge/PWA-offline--first-1f6b4a) ![License](https://img.shields.io/badge/license-MIT-blue) 

<!-- Add screenshots: docs/img/sell.png, docs/img/credit.png, docs/img/report.png -->

## Contents
[Why](#why) · [Features](#features) · [Markets](#markets-and-languages) · [Quick start](#quick-start) · [How offline sync works](#how-offline-sync-works) · [Configuration](#configuration) · [Project structure](#project-structure) · [Testing](#testing) · [Deployment](#deployment) · [Roadmap](#roadmap) · [Contributing](#contributing)

## Why
Millions of small shops run on paper notebooks: stock is guessed, credit (*deni*, *fiado*, *crédit*) is forgotten, and most cloud POS tools stop working when the network does. Duka POS keeps working with no connection, runs on any Android phone, and needs no installation from an app store.

## Features
| Area | What you get |
|---|---|
| **Selling** | Tap-to-sell grid, cart, search, barcode scanning (camera, USB or Bluetooth scanner) |
| **Payments** | Cash, credit, plus local methods per country (M-Pesa, MTN MoMo, UPI, Pix, GCash, Wave and more) |
| **Credit (deni)** | Customer balances, record repayments, total owed, SMS reminders |
| **Stock** | Products, buying and selling prices, restocking, **low-stock alerts**, out-of-stock protection |
| **Tax** | Per-country VAT/GST presets, inclusive or exclusive pricing, tax shown on receipts and reports |
| **Reports** | Daily sales, profit, tax collected, expenses, profit after expenses, best sellers |
| **Receipts** | On-screen receipt, print, share on WhatsApp |
| **Data** | CSV export, JSON backup and restore |
| **Offline** | Installable PWA, full functionality without internet, automatic sync |
| **Multi-device** | Several phones or tills share one shop through a shop code |
| **Integrations** | M-Pesa Daraja STK push, Africa's Talking SMS |

## Markets and languages
Kenya, Uganda, Tanzania, Rwanda, Nigeria, Ghana, South Africa, Senegal, Côte d'Ivoire, India, Bangladesh, Philippines, Indonesia, Brasil, México, Colombia, United States, United Kingdom, Deutschland.
Languages: English, Kiswahili, Français, Español, Português. Missing translations fall back to English.
Adding a market is one object in one file: see [docs/MARKETS.md](docs/MARKETS.md). Tax rates are defaults, not tax advice.

## Quick start
```bash
git clone https://github.com/<your-username>/duka-pos.git
cd duka-pos
npm install
npm start            # http://localhost:3000
```
1. On first run, choose your country (currency, tax, language and payment methods are preset).
2. Add a few products in **Stock**, then sell from **Sell**.
3. To sync phones, open Settings on each and enter the same shop code, for example `mama-mboga`.
4. Install it: browser menu, "Add to Home screen".

**Try offline mode:** DevTools, Network tab, tick *Offline*, make sales (the status pill shows how many are waiting), untick *Offline*, and watch them sync.

## How offline sync works
Every action is an immutable **operation** saved in IndexedDB. Stock, debts and reports are not stored; they are *derived* by replaying operations (event sourcing). Sales, restocks and payments only ever *add*, so two phones that sell offline never overwrite each other: the server stores the union and each device replays it. Operations carry unique ids, so retries are safe.

```mermaid
flowchart LR
  A[Phone A offline] -- ops queue --> DB[(IndexedDB)]
  DB -- online --> API[/POST /api/sync/]
  API --> LOG[(Shop op log)]
  LOG --> B[Phone B]
```
Full details: [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md).

## Configuration
Copy `.env.example` to `.env`.

| Variable | Purpose |
|---|---|
| `PORT`, `DATA_FILE` | server port and where the op log is stored |
| `MPESA_*` | Daraja credentials for STK push (Kenya) |
| `AT_*` | Africa's Talking credentials for SMS reminders |

Payments and SMS are optional; the app works fully without them. API reference: [docs/API.md](docs/API.md).

## Project structure
```
public/            installable PWA, no build step
  js/config/       country presets (currency, tax, payment methods)
  js/i18n/         translations
  js/views/        sell, stock, credit, report, settings screens
  js/state.js      event replay and reports
  js/money.js      currency and tax maths
server/            Express API: sync, M-Pesa, SMS
test/              automated tests
docs/              architecture, API, markets, deployment
```

## Testing
```bash
npm test
```
Covers tax maths, event replay, reports, translations, every country preset, sync de-duplication, multi-device convergence, input validation and M-Pesa phone handling. CI runs on Node 18, 20 and 22.

## Deployment
Docker, Render and Railway are supported. See [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md).
```bash
docker compose up -d --build
```

## Roadmap
- Real authentication and staff roles (owner, cashier)
- Background Sync API so sales upload even when the app is closed
- Live integrations for MTN MoMo, Airtel Money, Paystack, Pix and UPI
- Product categories, suppliers, purchase orders, expiry dates
- Receipt printing over Bluetooth thermal printers
- Database store (PostgreSQL) and op-log snapshots for very busy shops
- More languages (Hausa, Yoruba, Amharic, Hindi, Bengali, Arabic with RTL)

## Contributing
See [CONTRIBUTING.md](CONTRIBUTING.md). Adding a country or translating a few strings is a great first pull request.

## License
MIT, see [LICENSE](LICENSE).
