const { getSql, sendJson } = require('../_db');

module.exports = async (req, res) => {
  const sql = getSql();
  if (req.method === 'GET') {
    try {
      const url = new URL(req.url, 'http://localhost');
      const deptCode = (url.searchParams.get('department_code') || '').trim();
      const rows = deptCode
        ? await sql`SELECT id, department_code, author_name, comment_text, to_char(created_at, 'YYYY-MM-DD HH24:MI') AS created_at FROM tour_cancel_comments WHERE department_code = ${deptCode} ORDER BY created_at ASC`
        : await sql`SELECT id, department_code, author_name, comment_text, to_char(created_at, 'YYYY-MM-DD HH24:MI') AS created_at FROM tour_cancel_comments ORDER BY created_at ASC`;
      return sendJson(res, 200, { ok: true, comments: rows });
    } catch (err) {
      return sendJson(res, 500, { ok: false, error: err.message });
    }
  }

  if (req.method === 'POST') {
    try {
      const b = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : (req.body || {});
      const deptCode = String(b.department_code || '').trim().slice(0, 20);
      const authorName = String(b.author_name || '').trim().slice(0, 40) || 'Tour Planner';
      const commentText = String(b.comment_text || '').trim().slice(0, 300);
      if (!deptCode || !commentText) {
        return sendJson(res, 400, { ok: false, error: 'Department code and comment text required' });
      }
      const id = `CMT-${Date.now()}`;
      await sql`
        INSERT INTO tour_cancel_comments (id, department_code, author_name, comment_text)
        VALUES (${id}, ${deptCode}, ${authorName}, ${commentText})
      `;
      const createdAt = new Date().toISOString().slice(0, 16).replace('T', ' ');
      return sendJson(res, 201, {
        ok: true,
        comment: { id, department_code: deptCode, author_name: authorName, comment_text: commentText, created_at: createdAt }
      });
    } catch (err) {
      return sendJson(res, 500, { ok: false, error: err.message });
    }
  }

  return sendJson(res, 405, { ok: false, error: 'Method not allowed' });
};
