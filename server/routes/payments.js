const express = require('express');
const { requireShop } = require('../middleware/requireShop');

module.exports = (config, store) => {
  const router = express.Router();
  const mpesa = require('../payments/mpesa')(config.mpesa);

  router.post('/mpesa/stk', requireShop(store), async (req, res) => {
    const { phone, amount, ref } = req.body;
    if (!phone || !(amount > 0)) return res.status(400).json({ error: 'phone and amount are required.' });
    try { res.json(await mpesa.stkPush({ phone, amount, ref: ref || 'DUKA' })); }
    catch (e) { res.status(502).json({ error: e.message }); }
  });
  // Safaricom calls this URL when the customer confirms or cancels on their phone.
  router.post('/mpesa/callback', (req, res) => { mpesa.record(req.body); res.json({ ResultCode: 0, ResultDesc: 'Accepted' }); });
  router.get('/mpesa/status/:id', (req, res) => res.json(mpesa.status(req.params.id) || { status: 'pending' }));
  return router;
};
