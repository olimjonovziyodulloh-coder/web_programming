/**
 * Week 14.2 — personal-page endpoint: the portfolio contact form.
 *
 *   POST /api/contact   { name, email, message } -> 201 { id, received }
 *                                                -> 400 { error, problems }
 *   GET  /health                                -> 200 { ok: true }
 *   any  other path                              -> 404
 *
 * Zero dependencies: node:http only. Run with `npm start` (or `node server.js`).
 * The port comes from PORT, defaulting to 3000; no dotenv needed for one value.
 */
const http = require('node:http');
const fs = require('node:fs/promises');
const path = require('node:path');

const PORT = process.env.PORT || 3000;
const MAX_BODY = 1024 * 100; // 100 KB is plenty for a contact message
const EMAIL = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;
const DATA_DIR = path.join(__dirname, 'data');
const MESSAGES_FILE = path.join(DATA_DIR, 'messages.ndjson');

/**
 * Append one message as a line of JSON.
 *
 * Append-only NDJSON keeps concurrent requests safe: two messages arriving
 * together each get their own line, with no read-modify-write race that a
 * shared JSON array would have.
 */
async function saveMessage(entry) {
  await fs.mkdir(DATA_DIR, { recursive: true });
  await fs.appendFile(MESSAGES_FILE, `${JSON.stringify(entry)}\n`, 'utf8');
}

function sendJson(res, status, payload, extraHeaders = {}) {
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Access-Control-Allow-Origin': '*',
    ...extraHeaders
  });
  res.end(JSON.stringify(payload));
}

/** Collect the request body, refusing anything oversized. */
function readBody(req) {
  return new Promise((resolve, reject) => {
    let body = '';
    req.on('data', (chunk) => {
      body += chunk;
      if (body.length > MAX_BODY) {
        reject(new Error('Body too large'));
        req.destroy();
      }
    });
    req.on('end', () => resolve(body));
    req.on('error', reject);
  });
}

/** Return a list of human-readable problems; empty means valid. */
function validate(data) {
  const problems = [];
  if (!data || typeof data !== 'object') return ['body must be a JSON object'];

  if (typeof data.name !== 'string' || data.name.trim().length < 2) {
    problems.push('name must be at least 2 characters');
  }
  if (typeof data.email !== 'string' || !EMAIL.test(data.email.trim())) {
    problems.push('email is not valid');
  }
  if (typeof data.message !== 'string' || data.message.trim().length < 10) {
    problems.push('message must be at least 10 characters');
  }
  if (typeof data.message === 'string' && data.message.length > 4000) {
    problems.push('message must be 4000 characters or fewer');
  }
  return problems;
}

const server = http.createServer(async (req, res) => {
  const { pathname } = new URL(req.url, `http://${req.headers.host || 'localhost'}`);

  // The form may live on GitHub Pages, which is a different origin, so answer
  // the browser's preflight request before doing anything else.
  if (req.method === 'OPTIONS') {
    res.writeHead(204, {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'POST, GET, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type',
      'Access-Control-Max-Age': '86400'
    });
    return res.end();
  }

  if (req.method === 'GET' && pathname === '/health') {
    return sendJson(res, 200, { ok: true });
  }

  if (req.method === 'POST' && pathname === '/api/contact') {
    let raw;
    try {
      raw = await readBody(req);
    } catch {
      return sendJson(res, 413, { error: 'Body too large' });
    }

    let data;
    try {
      data = JSON.parse(raw || '{}');
    } catch {
      return sendJson(res, 400, { error: 'Body must be valid JSON', problems: ['invalid JSON'] });
    }

    const problems = validate(data);
    if (problems.length > 0) {
      return sendJson(res, 400, { error: 'Validation failed', problems });
    }

    const entry = {
      id: Date.now(),
      name: data.name.trim(),
      email: data.email.trim(),
      message: data.message.trim(),
      at: new Date().toISOString()
    };

    try {
      await saveMessage(entry);
    } catch {
      return sendJson(res, 500, { error: 'Could not save the message' });
    }

    return sendJson(res, 201, {
      id: entry.id,
      received: entry.name,
      saved: true
    });
  }

  sendJson(res, 404, { error: 'Not Found' });
});

server.listen(PORT, () => {
  console.log(`Contact endpoint on http://localhost:${PORT}/api/contact`);
  console.log(`  POST /api/contact   GET /health`);
});
