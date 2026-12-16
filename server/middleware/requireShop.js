const SHOP = /^[a-z0-9-]{4,40}$/i;
const valid = shop => SHOP.test(shop || '');
// Payments and SMS only work for shops that already exist on this server.
const requireShop = store => (req, res, next) => {
  const shop = req.body && req.body.shop;
  if (!valid(shop) || !store.hasShop(shop)) return res.status(403).json({ error: 'Unknown shop. Sync once first.' });
  next();
};
module.exports = { requireShop, valid };
