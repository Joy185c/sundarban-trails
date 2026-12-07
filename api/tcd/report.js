const { getSql, sendJson } = require('../_db');

module.exports = async (req, res) => {
  if (req.method !== 'POST') return sendJson(res, 405, { ok: false, error: 'Method not allowed' });
  try {
    const b = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : (req.body || {});
    const deptCode = String(b.department_code || '').trim().slice(0, 20);
    const reason = String(b.reason || '').trim().slice(0, 80);
    const details = String(b.details || '').trim().slice(0, 300);
    const type = b.type === 'deletion_request' ? 'deletion_request' : 'report';
    if (!deptCode || !reason) {
      return sendJson(res, 400, { ok: false, error: 'Department code and reason required' });
    }
    const id = `REP-${Date.now()}`;
    const sql = getSql();
    await sql`
      INSERT INTO tour_cancel_reports (id, department_code, type, reason, details, status)
      VALUES (${id}, ${deptCode}, ${type}, ${reason}, ${details}, 'open')
    `;
    return sendJson(res, 201, { ok: true, id });
  } catch (err) {
    return sendJson(res, 500, { ok: false, error: err.message });
  }
};
