const { getSql, sendJson } = require('../_db');

module.exports = async (req, res) => {
  if (req.method !== 'POST') return sendJson(res, 405, { ok: false, error: 'Method not allowed' });
  try {
    const b = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : (req.body || {});
    if (!(b.consent_given === true && b.subject_permission === true)) {
      return sendJson(res, 400, { ok: false, error: 'Explicit consent and permission required' });
    }
    const poster = String(b.posterDataUrl || '').trim();
    if (!/^data:image\/(png|webp|jpeg);base64,/.test(poster)) {
      return sendJson(res, 400, { ok: false, error: 'Valid PNG, WebP or JPEG poster required' });
    }
    const sql = getSql();
    const seqRows = await sql`SELECT nextval('tcd_code_seq') AS n`;
    const num = Number(seqRows[0].n);
    const deptCode = `TCD-${String(num).padStart(5, '0')}`;
    const id = `tcd_${Date.now()}`;
    await sql`
      INSERT INTO tour_cancel_posts (id, department_code, display_name, excuse, custom_excuse, funny_caption, template, poster_data_url, consent_given, subject_permission, status)
      VALUES (
        ${id}, ${deptCode}, ${String(b.display_name || '').trim().slice(0, 40)},
        ${String(b.excuse || '').trim().slice(0, 100)}, ${String(b.custom_excuse || '').trim().slice(0, 100)},
        ${String(b.funny_caption || '').trim().slice(0, 180)}, ${String(b.template || 'wanted').trim().slice(0, 30)},
        ${poster}, true, true, 'approved'
      )
    `;
    return sendJson(res, 201, { ok: true, department_code: deptCode, status: 'approved' });
  } catch (err) {
    return sendJson(res, 500, { ok: false, error: err.message });
  }
};
