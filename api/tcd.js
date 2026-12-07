const { getSql, sendJson } = require('./_db');

module.exports = async (req, res) => {
  const url = new URL(req.url, 'http://localhost');
  const action = url.searchParams.get('action') || '';
  const sql = getSql();

  try {
    if (action === 'posts' && req.method === 'GET') {
      const [posts, comments] = await Promise.all([
        sql`
          SELECT department_code, display_name, excuse, custom_excuse, funny_caption, template,
                 '/api/tcd/image?code=' || department_code AS poster_url,
                 to_char(created_at, 'YYYY-MM-DD HH24:MI:SS') AS created_at
          FROM tour_cancel_posts
          WHERE status = 'approved'
          ORDER BY created_at DESC
          LIMIT 100
        `,
        sql`
          SELECT id, department_code, author_name, comment_text, to_char(created_at, 'YYYY-MM-DD HH24:MI') AS created_at
          FROM tour_cancel_comments
          ORDER BY created_at ASC
        `
      ]);
      const byCode = {};
      for (const c of comments) {
        if (!byCode[c.department_code]) byCode[c.department_code] = [];
        byCode[c.department_code].push(c);
      }
      return sendJson(res, 200, { ok: true, posts: posts.map(p => ({ ...p, comments: byCode[p.department_code] || [] })) });
    }

    if (action === 'submit' && req.method === 'POST') {
      const b = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : (req.body || {});
      if (!(b.consent_given === true && b.subject_permission === true)) {
        return sendJson(res, 400, { ok: false, error: 'Explicit consent and permission required' });
      }
      const poster = String(b.posterDataUrl || '').trim();
      if (!/^data:image\/(png|webp|jpeg);base64,/.test(poster)) {
        return sendJson(res, 400, { ok: false, error: 'Valid PNG, WebP or JPEG poster required' });
      }
      const seqRows = await sql`SELECT nextval('tcd_code_seq') AS n`;
      const deptCode = `TCD-${String(Number(seqRows[0].n)).padStart(5, '0')}`;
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
    }

    if (action === 'comments') {
      if (req.method === 'GET') {
        const deptCode = (url.searchParams.get('department_code') || '').trim();
        const rows = deptCode
          ? await sql`SELECT id, department_code, author_name, comment_text, to_char(created_at, 'YYYY-MM-DD HH24:MI') AS created_at FROM tour_cancel_comments WHERE department_code = ${deptCode} ORDER BY created_at ASC`
          : await sql`SELECT id, department_code, author_name, comment_text, to_char(created_at, 'YYYY-MM-DD HH24:MI') AS created_at FROM tour_cancel_comments ORDER BY created_at ASC`;
        return sendJson(res, 200, { ok: true, comments: rows });
      }
      if (req.method === 'POST') {
        const b = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : (req.body || {});
        const deptCode = String(b.department_code || '').trim().slice(0, 20);
        const authorName = String(b.author_name || '').trim().slice(0, 40) || 'Tour Planner';
        const commentText = String(b.comment_text || '').trim().slice(0, 300);
        if (!deptCode || !commentText) return sendJson(res, 400, { ok: false, error: 'Department code and comment text required' });
        const id = `CMT-${Date.now()}`;
        await sql`INSERT INTO tour_cancel_comments (id, department_code, author_name, comment_text) VALUES (${id}, ${deptCode}, ${authorName}, ${commentText})`;
        const createdAt = new Date().toISOString().slice(0, 16).replace('T', ' ');
        return sendJson(res, 201, { ok: true, comment: { id, department_code: deptCode, author_name: authorName, comment_text: commentText, created_at: createdAt } });
      }
    }

    if (action === 'report' && req.method === 'POST') {
      const b = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : (req.body || {});
      const deptCode = String(b.department_code || '').trim().slice(0, 20);
      const reason = String(b.reason || '').trim().slice(0, 80);
      const details = String(b.details || '').trim().slice(0, 300);
      const type = b.type === 'deletion_request' ? 'deletion_request' : 'report';
      if (!deptCode || !reason) return sendJson(res, 400, { ok: false, error: 'Department code and reason required' });
      const id = `REP-${Date.now()}`;
      await sql`INSERT INTO tour_cancel_reports (id, department_code, type, reason, details, status) VALUES (${id}, ${deptCode}, ${type}, ${reason}, ${details}, 'open')`;
      return sendJson(res, 201, { ok: true, id });
    }

    return sendJson(res, 404, { ok: false, error: 'Not found' });
  } catch (err) {
    return sendJson(res, 500, { ok: false, error: err.message });
  }
};
