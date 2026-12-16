const express = require('express');
const { requireShop } = require('../middleware/requireShop');

module.exports = (config, store) => {
  const router = express.Router();
  const send = require('../sms/africastalking')(config.at);
  router.post('/send', requireShop(store), async (req, res) => {
    const { to, message } = req.body;
    if (!/^\+\d{8,15}$/.test(to || '') || !message || message.length > 320) return res.status(400).json({ error: 'Use an international phone number like +2547... and a message under 320 characters.' });
    try { res.json(await send(to, message)); } catch (e) { res.status(502).json({ error: e.message }); }
  });
  return router;
};
