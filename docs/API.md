# API

All bodies are JSON. Shop codes match `^[a-z0-9-]{4,40}$` (case-insensitive). Requests are rate limited to 120 per minute per IP.

## `GET /api/health`
`{"ok": true}`

## `POST /api/sync`
Request: `{ "shop": "mama-mboga", "since": 12, "ops": [ {id, kind, data, ts} ] }`
Response: `{ "seq": 15, "ops": [ {id, kind, data, ts, seq} ] }` (ops with `seq > since`)
Errors: `400` bad shop code or too many ops (max 5000).

## `POST /api/pay/mpesa/stk`
Sends an M-Pesa prompt to the customer's phone. Request: `{ shop, phone, amount, ref }`. The shop must have synced before (`403` otherwise). Needs the `MPESA_*` variables.

## `POST /api/pay/mpesa/callback`
Called by Safaricom. Must be reachable over public HTTPS.

## `GET /api/pay/mpesa/status/:checkoutRequestId`
`{ "status": "pending" | "paid" | "failed", "message": "..." }`

## `POST /api/sms/send`
Request: `{ shop, to: "+2547...", message }` (message up to 320 characters). Needs the `AT_*` variables.
