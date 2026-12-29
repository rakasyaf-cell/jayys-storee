// Jembatan upload bukti transfer ke Google Apps Script.
// Dipakai untuk menghindari HTTP 302 redirect CORS di browser:
// browser -> serverless function ini -> Apps Script (redirect diikuti di server).

const DEPLOY_ID = 'AKfycbwmsFvnw7nP4tAliCUtUQFC6ymBrzw7Y18S3r6-L2IihLjHjChF0WdertVongbk44E';
const SCRIPT_URL = 'https://script.google.com/macros/s/' + DEPLOY_ID + '/exec';

module.exports = async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'Method tidak diizinkan, gunakan POST.' });
  }

  try {
    const { base64, username, action } = req.body || {};
    if (action === 'send_invoice') {
      const { email, invoice_code, robux_amount, parent_email_service, total_price, proof_url } = req.body;
      if (!invoice_code) {
        return res.status(400).json({ error: 'Field "invoice_code" wajib diisi.' });
      }
      const scriptRes = await fetch(SCRIPT_URL, {
        method: 'POST',
        redirect: 'follow',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify({ action, email, invoice_code, username, robux_amount, parent_email_service, total_price, proof_url }),
      });
      const rawText = await scriptRes.text();
      try {
        return res.status(200).json(JSON.parse(rawText));
      } catch (e) {
        return res.status(500).json({ success: false, message: 'Google Error: ' + rawText.slice(0, 150) });
      }
    }
    if (!base64 || !username) {
      return res.status(400).json({ error: 'Field "base64" dan "username" wajib diisi.' });
    }

    const scriptRes = await fetch(SCRIPT_URL, {
      method: 'POST',
      redirect: 'follow',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify({ base64, username }),
    });

    const rawText = await scriptRes.text();
    try {
      const data = JSON.parse(rawText);
      return res.status(200).json(data);
    } catch (e) {
      return res.status(500).json({
        success: false,
        message: 'Google Error: ' + rawText.slice(0, 150),
      });
    }
  } catch (err) {
    return res.status(500).json({ success: false, message: err.message || String(err) });
  }
};
