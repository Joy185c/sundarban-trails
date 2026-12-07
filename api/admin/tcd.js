const { getSql, checkAdmin, sendJson } = require('../_db');

module.exports = async (req, res) => {
  if (req.method !== 'POST') return sendJson(res, 405, { ok: false, error: 'Method not allowed' });
  if (!checkAdmin(req)) return sendJson(res, 401, { ok: false, error: 'Unauthorized' });
  try {
    const b = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : (req.body || {});
    const { target, id, status } = b;
    const sql = getSql();
    if (target === 'post' && ['pending', 'approved', 'rejected', 'removed'].includes(status)) {
      await sql`UPDATE tour_cancel_posts SET status = ${status} WHERE id = ${id}`;
    } else if (target === 'report' && ['open', 'resolved', 'dismissed'].includes(status)) {
      await sql`UPDATE tour_cancel_reports SET status = ${status} WHERE id = ${id}`;
    } else {
      return sendJson(res, 400, { ok: false, error: 'Invalid target or status' });
    }
    return sendJson(res, 200, { ok: true });
  } catch (err) {
    return sendJson(res, 500, { ok: false, error: err.message });
  }
};
