// Vercel Serverless Function: /api/roblox?username=<roblox_username>
// Proxy ke API Roblox agar tidak terkena blokir CORS di browser.

const USERS_API = 'https://users.roblox.com/v1/usernames/users';
const THUMBS_API = 'https://thumbnails.roblox.com/v1/users/avatar-headshot';

module.exports = async (req, res) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Cache-Control', 'no-store');

  const username = (req.query.username || '').trim();
  if (!username) {
    return res.status(400).json({ success: false, message: 'Parameter username wajib diisi' });
  }

  try {
    // 1. Cari user berdasarkan username
    const r1 = await fetch(USERS_API, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ usernames: [username], excludeBannedUsers: true }),
    });
    if (!r1.ok) throw new Error('Roblox users API error: ' + r1.status);
    const d1 = await r1.json();

    const user = d1.data && d1.data[0];
    if (!user) {
      return res.status(200).json({ success: false, message: 'Username tidak ditemukan' });
    }

    // 2. Ambil avatar headshot asli
    let avatarUrl = null;
    try {
      const r2 = await fetch(
        `${THUMBS_API}?userIds=${user.id}&size=150x150&format=Png&isCircular=false`
      );
      const d2 = await r2.json();
      if (d2.data && d2.data[0] && d2.data[0].state === 'Completed') {
        avatarUrl = d2.data[0].imageUrl;
      }
    } catch (e) {
      // Avatar gagal — tetap kirim data user tanpa avatar
    }

    return res.status(200).json({
      success: true,
      id: user.id,
      username: user.name,
      displayName: user.displayName,
      avatarUrl,
    });
  } catch (e) {
    return res.status(502).json({ success: false, message: 'Gagal menghubungi API Roblox' });
  }
};
