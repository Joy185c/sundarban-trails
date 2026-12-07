const { getSql, sendJson } = require('./_db');

module.exports = async (req, res) => {
  if (req.method !== 'POST') return sendJson(res, 405, { ok: false, error: 'Method not allowed' });
  try {
    const b = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : (req.body || {});
    const id = `MSG-${Date.now()}`;
    const sql = getSql();
    await sql`
      INSERT INTO messages (id, status, name, email, subject, message)
      VALUES (
        ${id}, 'Unread', ${String(b.name || '').trim()},
        ${String(b.email || '').trim()}, ${String(b.subject || '').trim()},
        ${String(b.message || '').trim()}
      )
    `;
    return sendJson(res, 201, { ok: true, id });
  } catch (err) {
    return sendJson(res, 500, { ok: false, error: err.message });
  }
};
