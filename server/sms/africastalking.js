module.exports = cfg => async function sendSms(to, message) {
  if (!cfg.apiKey || !cfg.username) throw new Error('SMS is not configured on this server.');
  const body = new URLSearchParams({ username: cfg.username, to, message });
  if (cfg.senderId) body.set('from', cfg.senderId);
  const host = cfg.username === 'sandbox' ? 'api.sandbox.africastalking.com' : 'api.africastalking.com';
  const r = await fetch(`https://${host}/version1/messaging`, {
    method: 'POST', body,
    headers: { apiKey: cfg.apiKey, Accept: 'application/json', 'Content-Type': 'application/x-www-form-urlencoded' }
  });
  if (!r.ok) throw new Error('SMS provider rejected the request.');
  return r.json();
};
