const { getSql, checkAdmin, sendJson } = require('../_db');

module.exports = async (req, res) => {
  if (req.method !== 'POST') return sendJson(res, 405, { ok: false, error: 'Method not allowed' });
  if (!checkAdmin(req)) return sendJson(res, 401, { ok: false, error: 'Unauthorized' });
  try {
    const b = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : (req.body || {});
    const { kind, id, action, status } = b;
    const sql = getSql();
    if (kind === 'bookings') {
      if (action === 'delete') await sql`DELETE FROM bookings WHERE id = ${id}`;
      else if (action === 'status') await sql`UPDATE bookings SET status = ${String(status || '')} WHERE id = ${id}`;
    } else if (kind === 'messages') {
      if (action === 'delete') await sql`DELETE FROM messages WHERE id = ${id}`;
      else if (action === 'status') await sql`UPDATE messages SET status = ${String(status || '')} WHERE id = ${id}`;
    } else if (kind === 'shorts') {
      if (action === 'delete') await sql`DELETE FROM shorts WHERE id = ${id}`;
    } else {
      return sendJson(res, 400, { ok: false, error: 'Invalid kind' });
    }
    return sendJson(res, 200, { ok: true });
  } catch (err) {
    return sendJson(res, 500, { ok: false, error: err.message });
  }
};
