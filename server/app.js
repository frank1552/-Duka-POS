const express = require('express');
const path = require('path');
const rateLimit = require('./middleware/rateLimit');

function createApp({ store, config = require('./config') }) {
  const app = express();
  app.disable('x-powered-by');
  app.use((_req, res, next) => { res.set({ 'X-Content-Type-Options': 'nosniff', 'X-Frame-Options': 'DENY', 'Referrer-Policy': 'same-origin' }); next(); });
  app.use(express.json({ limit: '1mb' }));
  app.get('/api/health', (_req, res) => res.json({ ok: true }));
  app.use('/api', rateLimit());
  app.use('/api/sync', require('./routes/sync')(store));
  app.use('/api/pay', require('./routes/payments')(config, store));
  app.use('/api/sms', require('./routes/sms')(config, store));
  app.use(express.static(path.join(__dirname, '..', 'public')));
  app.use((err, _req, res, _next) => { console.error(err); res.status(err.status || 500).json({ error: 'Request failed.' }); });
  return app;
}
module.exports = { createApp };
