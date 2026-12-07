const { getSql, sendJson } = require('./_db');

module.exports = async (req, res) => {
  if (req.method !== 'POST') return sendJson(res, 405, { ok: false, error: 'Method not allowed' });
  try {
    const b = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : (req.body || {});
    const id = `BK-${Date.now()}`;
    const sql = getSql();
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
  } catch (err) {
    return sendJson(res, 500, { ok: false, error: err.message });
  }
};
