const { getSql, checkAdmin, sendJson } = require('../_db');

module.exports = async (req, res) => {
  if (req.method !== 'GET') return sendJson(res, 405, { ok: false, error: 'Method not allowed' });
  if (!checkAdmin(req)) return sendJson(res, 401, { ok: false, error: 'Invalid password' });
  try {
    const sql = getSql();
    const [bookings, messages, shorts, tcd_posts, tcd_reports] = await Promise.all([
      sql`SELECT id, to_char(created_at, 'YYYY-MM-DD HH24:MI:SS') AS "createdAt", status, full_name AS "fullName", email, phone, travel_date AS "travelDate", travellers, destination, destination_label AS "destinationLabel", tour_type AS "tourType", addons, package_name AS "packageName", estimated_total AS "estimatedTotal", notes FROM bookings ORDER BY created_at DESC LIMIT 200`,
      sql`SELECT id, to_char(created_at, 'YYYY-MM-DD HH24:MI:SS') AS "createdAt", status, name, email, subject, message FROM messages ORDER BY created_at DESC LIMIT 200`,
      sql`SELECT id, to_char(created_at, 'YYYY-MM-DD HH24:MI:SS') AS "createdAt", title, location, kind, url FROM shorts ORDER BY created_at DESC LIMIT 100`,
      sql`SELECT id, department_code, display_name, excuse, custom_excuse, funny_caption, template, '/api/tcd/image?code=' || department_code AS poster_url, consent_given, subject_permission, status, to_char(created_at, 'YYYY-MM-DD HH24:MI:SS') AS created_at FROM tour_cancel_posts ORDER BY created_at DESC LIMIT 200`,
      sql`SELECT id, department_code, type, reason, details, status, to_char(created_at, 'YYYY-MM-DD HH24:MI:SS') AS created_at FROM tour_cancel_reports ORDER BY created_at DESC LIMIT 200`
    ]);
    return sendJson(res, 200, { ok: true, bookings, messages, shorts, tcd_posts, tcd_reports });
  } catch (err) {
    return sendJson(res, 500, { ok: false, error: err.message });
  }
};
