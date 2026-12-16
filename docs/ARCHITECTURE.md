# Architecture

## Principles
1. **Offline first.** The app never needs the network to sell. Network calls only sync.
2. **Event sourcing.** The only stored truth is a list of immutable *operations*. Stock, debts and reports are derived by replaying them (`public/js/state.js`).
3. **Conflict-free by design.** Sales, restocks, payments and expenses are *additions*, so merging two devices is just taking the union of operations. Product and customer edits are merged field by field, last write wins.

## Operation kinds
| kind | data | effect |
|---|---|---|
| `product` | `{id, name, price, cost, low, barcode}` (partial updates allowed) | create or edit a product |
| `customer` | `{id, name, phone}` | create or edit a customer |
| `stock` | `{pid, qty}` | add (or remove, if negative) stock |
| `sale` | `{id, items[], net, tax, total, rate, method, cid}` | reduces stock; adds debt when `method` is `credit` |
| `payment` | `{id, cid, amount}` | reduces a customer's debt |
| `expense` | `{id, label, amount}` | counted in the daily report |

## Sync protocol
```mermaid
sequenceDiagram
  participant A as Phone A (offline sale)
  participant S as Server (op log)
  participant B as Phone B
  A->>A: save op in IndexedDB (synced = 0)
  Note over A: connection returns
  A->>S: POST /api/sync {shop, since, ops}
  S->>S: append new ops, ignore known ids
  S-->>A: {seq, ops after since}
  B->>S: POST /api/sync {shop, since, ops: []}
  S-->>B: ops from phone A
  B->>B: replay → stock and debts match
```
Every op has a UUID, so repeating a request changes nothing (idempotent). The client remembers the last server `seq` it saw.

## Layout
```
public/        PWA (no build step)
  js/main.js        wiring, events, sync loop
  js/state.js       replay + reports (pure, tested)
  js/money.js       currency + tax maths (pure, tested)
  js/config/        market presets
  js/i18n/          translations
  js/views/         one file per screen
  sw.js             service worker (app-shell cache)
server/        Express API
  store.js          op-log storage (swap for a database)
  routes/           sync, payments, sms
  payments/         M-Pesa Daraja
  sms/              Africa's Talking
test/          node:test suites
```

## Known limits
- Shop code is a lightweight secret, not real authentication (roadmap).
- Clock differences between devices can reorder last-write-wins edits.
- The op log grows forever; add snapshots for very busy shops.
