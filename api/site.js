const { getSql, sendJson } = require('./_db');

module.exports = async (req, res) => {
  const url = new URL(req.url, 'http://localhost');
  const action = url.searchParams.get('action') || '';
  const sql = getSql();

  try {
    if (action === 'shorts' && req.method === 'GET') {
      const rows = await sql`SELECT id, title, location, kind, url, to_char(created_at, 'YYYY-MM-DD HH24:MI:SS') AS "createdAt" FROM shorts ORDER BY created_at DESC LIMIT 50`;
      return sendJson(res, 200, { ok: true, shorts: rows });
    }

    if (action === 'bookings' && req.method === 'POST') {
      const b = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : (req.body || {});
      const id = `BK-${Date.now()}`;
      await sql`
        INSERT INTO bookings (id, status, full_name, email, phone, travel_date, travellers, destination, destination_label, tour_type, addons, package_name, estimated_total, notes)
        VALUES (
          ${id}, 'Pending', ${String(b.fullName || '').trim()}, ${String(b.email || '').trim()},
          ${String(b.phone || '').trim()}, ${String(b.travelDate || '').trim()},
          ${Number(b.travellers || 1)}, ${String(b.destination || '').trim()},
          ${String(b.destinationLabel || '').trim()}, ${String(b.tourType || 'group').trim()},
          ${JSON.stringify(Array.isArray(b.addons) ? b.addons : [])}::jsonb,
          ${String(b.packageName || '').trim()}, ${String(b.estimatedTotal || '').trim()},
          ${String(b.notes || '').trim()}
        )
      `;
      return sendJson(res, 201, { ok: true, id });
    }

    if (action === 'messages' && req.method === 'POST') {
      const b = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : (req.body || {});
      const id = `MSG-${Date.now()}`;
      await sql`
        INSERT INTO messages (id, status, name, email, subject, message)
        VALUES (
          ${id}, 'Unread', ${String(b.name || '').trim()},
          ${String(b.email || '').trim()}, ${String(b.subject || '').trim()},
          ${String(b.message || '').trim()}
        )
      `;
      return sendJson(res, 201, { ok: true, id });
    }

    return sendJson(res, 404, { ok: false, error: 'Not found' });
  } catch (err) {
    return sendJson(res, 500, { ok: false, error: err.message });
  }
};
