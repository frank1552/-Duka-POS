// Safaricom Daraja STK push (Lipa na M-Pesa Online). Works against the sandbox with the keys in .env.
const results = new Map();
const normalizePhone = p => String(p).replace(/\D/g, '').replace(/^0/, '254').replace(/^7|^1/, m => '254' + m);

module.exports = cfg => {
  async function token() {
    const auth = Buffer.from(`${cfg.key}:${cfg.secret}`).toString('base64');
    const r = await fetch(`${cfg.base}/oauth/v1/generate?grant_type=client_credentials`, { headers: { Authorization: `Basic ${auth}` } });
    if (!r.ok) throw new Error('M-Pesa authentication failed. Check MPESA_KEY and MPESA_SECRET.');
    return (await r.json()).access_token;
  }
  async function stkPush({ phone, amount, ref }) {
    if (!cfg.key || !cfg.secret || !cfg.passkey) throw new Error('M-Pesa is not configured on this server.');
    const ts = new Date().toISOString().replace(/\D/g, '').slice(0, 14);
    const password = Buffer.from(cfg.shortcode + cfg.passkey + ts).toString('base64');
    const msisdn = normalizePhone(phone);
    const r = await fetch(`${cfg.base}/mpesa/stkpush/v1/processrequest`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${await token()}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        BusinessShortCode: cfg.shortcode, Password: password, Timestamp: ts,
        TransactionType: 'CustomerPayBillOnline', Amount: Math.round(amount),
        PartyA: msisdn, PartyB: cfg.shortcode, PhoneNumber: msisdn, CallBackURL: cfg.callback,
        AccountReference: String(ref).slice(0, 12), TransactionDesc: 'Duka POS sale'
      })
    });
    return r.json();
  }
  function record(body) {
    const cb = body && body.Body && body.Body.stkCallback;
    if (cb) results.set(cb.CheckoutRequestID, { status: cb.ResultCode === 0 ? 'paid' : 'failed', message: cb.ResultDesc });
  }
  const status = id => results.get(id);
  return { stkPush, record, status, normalizePhone };
};
