const { getSql, sendJson } = require('../_db');

module.exports = async (req, res) => {
  if (req.method !== 'GET') return sendJson(res, 405, { ok: false, error: 'Method not allowed' });
  try {
    const sql = getSql();
    const rows = await sql`
      SELECT department_code, display_name, excuse, custom_excuse, funny_caption, template,
             poster_data_url AS poster_url, to_char(created_at, 'YYYY-MM-DD HH24:MI:SS') AS created_at
      FROM tour_cancel_posts
      WHERE status = 'approved'
      ORDER BY created_at DESC
      LIMIT 100
    `;
    return sendJson(res, 200, { ok: true, posts: rows });
  } catch (err) {
    return sendJson(res, 500, { ok: false, error: err.message });
  }
};
