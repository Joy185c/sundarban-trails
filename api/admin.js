const { getSql, checkAdmin, sendJson, ADMIN_PASS } = require('./_db');

module.exports = async (req, res) => {
  const url = new URL(req.url, 'http://localhost');
  const action = url.searchParams.get('action') || '';

  if (action === 'login' && req.method === 'POST') {
    const b = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : (req.body || {});
    return b.password === ADMIN_PASS ? sendJson(res, 200, { ok: true }) : sendJson(res, 401, { ok: false, error: 'Invalid password' });
  }

  if (!checkAdmin(req)) return sendJson(res, 401, { ok: false, error: 'Unauthorized' });

  try {
    const sql = getSql();
    if (action === 'data' && req.method === 'GET') {
      const [bookings, messages, shorts, tcd_posts, tcd_reports] = await Promise.all([
        sql`SELECT id, to_char(created_at, 'YYYY-MM-DD HH24:MI:SS') AS "createdAt", status, full_name AS "fullName", email, phone, travel_date AS "travelDate", travellers, destination, destination_label AS "destinationLabel", tour_type AS "tourType", addons, package_name AS "packageName", estimated_total AS "estimatedTotal", notes FROM bookings ORDER BY created_at DESC LIMIT 200`,
        sql`SELECT id, to_char(created_at, 'YYYY-MM-DD HH24:MI:SS') AS "createdAt", status, name, email, subject, message FROM messages ORDER BY created_at DESC LIMIT 200`,
        sql`SELECT id, to_char(created_at, 'YYYY-MM-DD HH24:MI:SS') AS "createdAt", title, location, kind, url FROM shorts ORDER BY created_at DESC LIMIT 100`,
        sql`SELECT id, department_code, display_name, excuse, custom_excuse, funny_caption, template, '/api/tcd/image?code=' || department_code AS poster_url, consent_given, subject_permission, status, to_char(created_at, 'YYYY-MM-DD HH24:MI:SS') AS created_at FROM tour_cancel_posts ORDER BY created_at DESC LIMIT 200`,
        sql`SELECT id, department_code, type, reason, details, status, to_char(created_at, 'YYYY-MM-DD HH24:MI:SS') AS created_at FROM tour_cancel_reports ORDER BY created_at DESC LIMIT 200`
      ]);
      return sendJson(res, 200, { ok: true, bookings, messages, shorts, tcd_posts, tcd_reports });
    }

    const b = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : (req.body || {});
    if (action === 'update' && req.method === 'POST') {
      const { kind, id, action: act, status } = b;
      if (kind === 'bookings') {
        if (act === 'delete') await sql`DELETE FROM bookings WHERE id = ${id}`;
        else if (act === 'status') await sql`UPDATE bookings SET status = ${String(status || '')} WHERE id = ${id}`;
      } else if (kind === 'messages') {
        if (act === 'delete') await sql`DELETE FROM messages WHERE id = ${id}`;
        else if (act === 'status') await sql`UPDATE messages SET status = ${String(status || '')} WHERE id = ${id}`;
      } else if (kind === 'shorts' && act === 'delete') {
        await sql`DELETE FROM shorts WHERE id = ${id}`;
      }
      return sendJson(res, 200, { ok: true });
    }

    if (action === 'shorts' && req.method === 'POST') {
      const title = String(b.title || '').trim();
      const location = String(b.location || '').trim();
      const youtubeUrl = String(b.youtubeUrl || '').trim();
      if (!title || !youtubeUrl) return sendJson(res, 400, { ok: false, error: 'Provide title and YouTube Shorts URL' });
      const id = `SH-${Date.now()}`;
      await sql`INSERT INTO shorts (id, title, location, kind, url) VALUES (${id}, ${title}, ${location}, 'youtube', ${youtubeUrl})`;
      const createdAt = new Date().toISOString().slice(0, 19).replace('T', ' ');
      return sendJson(res, 201, { ok: true, short: { id, createdAt, title, location, kind: 'youtube', url: youtubeUrl } });
    }

    if (action === 'tcd' && req.method === 'POST') {
      const { target, id, status } = b;
      if (target === 'post' && status === 'deleted') {
        const rows = await sql`SELECT department_code FROM tour_cancel_posts WHERE id = ${id} LIMIT 1`;
        if (rows.length) {
          await sql`DELETE FROM tour_cancel_comments WHERE department_code = ${rows[0].department_code}`;
        }
        await sql`DELETE FROM tour_cancel_posts WHERE id = ${id}`;
      } else if (target === 'post' && ['pending', 'approved', 'rejected', 'removed'].includes(status)) {
        await sql`UPDATE tour_cancel_posts SET status = ${status} WHERE id = ${id}`;
      } else if (target === 'report' && status === 'deleted') {
        await sql`DELETE FROM tour_cancel_reports WHERE id = ${id}`;
      } else if (target === 'report' && ['open', 'resolved', 'dismissed'].includes(status)) {
        await sql`UPDATE tour_cancel_reports SET status = ${status} WHERE id = ${id}`;
      }
      return sendJson(res, 200, { ok: true });
    }

    return sendJson(res, 404, { ok: false, error: 'Not found' });
  } catch (err) {
    return sendJson(res, 500, { ok: false, error: err.message });
  }
};
