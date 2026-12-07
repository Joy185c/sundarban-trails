const { getSql } = require('../_db');

module.exports = async (req, res) => {
  if (req.method !== 'GET') {
    res.statusCode = 405;
    res.end('Method not allowed');
    return;
  }
  try {
    const url = new URL(req.url, 'http://localhost');
    const code = (url.searchParams.get('code') || '').trim();
    if (!code) {
      res.statusCode = 400;
      res.end('Missing code');
      return;
    }
    const sql = getSql();
    const rows = await sql`SELECT poster_data_url FROM tour_cancel_posts WHERE department_code = ${code} LIMIT 1`;
    if (!rows.length || !rows[0].poster_data_url) {
      res.statusCode = 404;
      res.end('Not found');
      return;
    }
    const raw = rows[0].poster_data_url;
    const m = raw.match(/^data:(image\/(?:png|webp|jpeg));base64,(.*)$/);
    const mime = m ? m[1] : 'image/png';
    const b64 = m ? m[2] : (raw.includes(',') ? raw.split(',', 2)[1] : raw);
    const buf = Buffer.from(b64, 'base64');
    res.statusCode = 200;
    res.setHeader('Content-Type', mime);
    res.setHeader('Content-Length', String(buf.length));
    res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
    res.end(buf);
  } catch (err) {
    res.statusCode = 500;
    res.end('Error loading image');
  }
};
