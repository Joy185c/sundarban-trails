const { getSql, sendJson } = require('./_db');

module.exports = async (req, res) => {
  if (req.method !== 'GET') return sendJson(res, 405, { ok: false, error: 'Method not allowed' });
  try {
    const sql = getSql();
    const rows = await sql`SELECT id, title, location, kind, url, to_char(created_at, 'YYYY-MM-DD HH24:MI:SS') AS "createdAt" FROM shorts ORDER BY created_at DESC LIMIT 50`;
    return sendJson(res, 200, { ok: true, shorts: rows });
  } catch (err) {
    return sendJson(res, 500, { ok: false, error: err.message });
  }
};
