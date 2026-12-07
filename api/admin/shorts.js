const { getSql, checkAdmin, sendJson } = require('../_db');

module.exports = async (req, res) => {
  if (req.method !== 'POST') return sendJson(res, 405, { ok: false, error: 'Method not allowed' });
  if (!checkAdmin(req)) return sendJson(res, 401, { ok: false, error: 'Unauthorized' });
  try {
    const b = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : (req.body || {});
    const title = String(b.title || '').trim();
    const location = String(b.location || '').trim();
    const youtubeUrl = String(b.youtubeUrl || '').trim();
    if (!title || !youtubeUrl) {
      return sendJson(res, 400, { ok: false, error: 'Provide title and YouTube Shorts URL' });
    }
    const id = `SH-${Date.now()}`;
    const sql = getSql();
    await sql`
      INSERT INTO shorts (id, title, location, kind, url)
      VALUES (${id}, ${title}, ${location}, 'youtube', ${youtubeUrl})
    `;
    const createdAt = new Date().toISOString().slice(0, 19).replace('T', ' ');
    return sendJson(res, 201, { ok: true, short: { id, createdAt, title, location, kind: 'youtube', url: youtubeUrl } });
  } catch (err) {
    return sendJson(res, 500, { ok: false, error: err.message });
  }
};
