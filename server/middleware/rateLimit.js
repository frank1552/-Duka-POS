// Tiny in-memory limiter. Use a shared store (Redis) if you run several instances.
module.exports = ({ windowMs = 60000, max = 120 } = {}) => {
  const hits = new Map();
  return (req, res, next) => {
    const now = Date.now(), key = req.ip;
    const recent = (hits.get(key) || []).filter(t => now - t < windowMs);
    recent.push(now); hits.set(key, recent);
    if (recent.length > max) return res.status(429).json({ error: 'Too many requests, slow down.' });
    next();
  };
};
