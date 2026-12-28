// Jembatan upload bukti transfer ke Google Apps Script.
// Dipakai untuk menghindari HTTP 302 redirect CORS di browser:
// browser -> serverless function ini -> Apps Script (redirect diikuti di server).

const DRIVE_SCRIPT_URL =
  'https://script.google.com/macros/s/AKfycbygv2FWIAxrjrS6x1N-cF-V6XpywHpTKMWR8xdgXIhOEgE0Q5qjdyWklhnEhQWECSxi/exec';

module.exports = async (req, res) => {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'Method tidak diizinkan, gunakan POST.' });
  }

  try {
    const { base64, username } = req.body || {};
    if (!base64 || !username) {
      return res.status(400).json({ error: 'Field "base64" dan "username" wajib diisi.' });
    }

    const scriptRes = await fetch(DRIVE_SCRIPT_URL, {
      method: 'POST',
      redirect: 'follow',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify({ base64, username }),
    });

    const text = await scriptRes.text();
    try {
      const data = JSON.parse(text);
      return res.status(200).json(data);
    } catch (e) {
      return res.status(500).json({
        error: 'Response dari Apps Script bukan JSON valid.',
        status: scriptRes.status,
        detail: text,
      });
    }
  } catch (err) {
    return res.status(500).json({ error: err.message || String(err) });
  }
};
