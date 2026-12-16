const router = require('express').Router();
const { valid } = require('../middleware/requireShop');

module.exports = store => {
  router.post('/', (req, res) => {
    const { shop, since = 0, ops = [] } = req.body || {};
    if (!valid(shop)) return res.status(400).json({ error: 'Shop code must be 4-40 letters, numbers or hyphens.' });
    if (!Array.isArray(ops) || ops.length > 5000) return res.status(400).json({ error: 'ops must be an array of at most 5000 items.' });
    res.json(store.sync(shop, ops, Number(since) || 0));
  });
  return router;
};
