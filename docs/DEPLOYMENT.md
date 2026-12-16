# Deployment

Service workers and camera access need **HTTPS** (localhost is exempt).

## Render (free tier)
Connect the repo and use `render.yaml`. A free instance sleeps and has no persistent disk unless you add one, so mount a disk at `/data` and keep `DATA_FILE=/data/duka.json`.

## Railway / Fly.io
Deploy the `Dockerfile`, mount a volume at `/data`, set the variables from `.env.example`.

## Docker
```bash
cp .env.example .env
docker compose up -d --build
```

## Production checklist
- Persistent storage for `DATA_FILE` (or implement a database store)
- Set `MPESA_ENV=production` and a public HTTPS `MPESA_CALLBACK_URL` for live M-Pesa
- Run `npm run build:sw` before each release so devices pick up new files
- Put the app behind a reverse proxy that sets `trust proxy` if you rely on per-IP rate limiting
