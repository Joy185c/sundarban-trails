const { ADMIN_PASS, sendJson } = require('../_db');

module.exports = async (req, res) => {
  if (req.method !== 'POST') return sendJson(res, 405, { ok: false, error: 'Method not allowed' });
  const b = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : (req.body || {});
  if (b.password === ADMIN_PASS) return sendJson(res, 200, { ok: true });
  return sendJson(res, 401, { ok: false, error: 'Invalid password' });
};
