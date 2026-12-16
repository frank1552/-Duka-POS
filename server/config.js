const path = require('path');
const e = process.env;
module.exports = {
  port: +e.PORT || 3000,
  dataFile: e.DATA_FILE || path.join(__dirname, '..', 'data', 'duka.json'),
  mpesa: {
    base: e.MPESA_ENV === 'production' ? 'https://api.safaricom.co.ke' : 'https://sandbox.safaricom.co.ke',
    key: e.MPESA_KEY, secret: e.MPESA_SECRET, shortcode: e.MPESA_SHORTCODE,
    passkey: e.MPESA_PASSKEY, callback: e.MPESA_CALLBACK_URL
  },
  at: { username: e.AT_USERNAME, apiKey: e.AT_API_KEY, senderId: e.AT_SENDER_ID }
};
