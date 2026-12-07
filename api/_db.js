const { neon } = require('@neondatabase/serverless');

const ADMIN_PASS = process.env.ADMIN_PASS || '192848@joy';

function getSql() {
  if (!process.env.DATABASE_URL) {
    throw new Error('DATABASE_URL is not configured');
  }
  return neon(process.env.DATABASE_URL);
}

function checkAdmin(req) {
  return (req.headers['x-admin-pass'] || '') === ADMIN_PASS;
}

function sendJson(res, code, data) {
  res.statusCode = code;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  res.end(JSON.stringify(data));
}

module.exports = { getSql, checkAdmin, sendJson, ADMIN_PASS };
