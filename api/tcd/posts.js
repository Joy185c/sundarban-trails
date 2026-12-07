const { getSql, sendJson } = require('../_db');

module.exports = async (req, res) => {
  if (req.method !== 'GET') return sendJson(res, 405, { ok: false, error: 'Method not allowed' });
  try {
    const sql = getSql();
    const [posts, comments] = await Promise.all([
      sql`
        SELECT department_code, display_name, excuse, custom_excuse, funny_caption, template,
               '/api/tcd/image?code=' || department_code AS poster_url,
               to_char(created_at, 'YYYY-MM-DD HH24:MI:SS') AS created_at
        FROM tour_cancel_posts
        WHERE status = 'approved'
        ORDER BY created_at DESC
        LIMIT 100
      `,
      sql`
        SELECT id, department_code, author_name, comment_text, to_char(created_at, 'YYYY-MM-DD HH24:MI') AS created_at
        FROM tour_cancel_comments
        ORDER BY created_at ASC
      `
    ]);
    const byCode = {};
    for (const c of comments) {
      if (!byCode[c.department_code]) byCode[c.department_code] = [];
      byCode[c.department_code].push(c);
    }
    const enriched = posts.map(p => ({ ...p, comments: byCode[p.department_code] || [] }));
    return sendJson(res, 200, { ok: true, posts: enriched });
  } catch (err) {
    return sendJson(res, 500, { ok: false, error: err.message });
  }
};
