/**
 * Week 14.2 — Lab: a simple Node.js server.
 *
 * Built with the built-in `http` module only (no Express):
 *   GET /      -> 200 "Welcome to my Node.js server!"
 *   GET /time  -> 200 { "time": "<ISO timestamp>" }
 *   GET /data  -> 200 the contents of data.json (bonus, read with fs)
 *   anything   -> 404 "Not Found"
 *
 * The port comes from .env through dotenv, falling back to 3000.
 * Run:  npm install && npm start
 */
require('dotenv').config();

const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');

const PORT = process.env.PORT || 3000;
const DATA_FILE = path.join(__dirname, 'data.json');

/** Send plain text with an explicit status and content type. */
function sendText(res, status, text) {
  res.writeHead(status, { 'Content-Type': 'text/plain; charset=utf-8' });
  res.end(text);
}

/** Send JSON; the body is stringified once, here. */
function sendJson(res, status, payload) {
  res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8' });
  res.end(JSON.stringify(payload));
}

const server = http.createServer((req, res) => {
  // Parse the pathname, not req.url: req.url keeps the query string,
  // so "/time?x=1" would otherwise miss the route and fall into the 404.
  const { pathname } = new URL(req.url, `http://${req.headers.host || 'localhost'}`);

  if (req.method === 'GET' && pathname === '/') {
    return sendText(res, 200, 'Welcome to my Node.js server!');
  }

  if (req.method === 'GET' && pathname === '/time') {
    return sendJson(res, 200, { time: new Date().toISOString() });
  }

  // Bonus route: read a JSON file with fs and send it back.
  if (req.method === 'GET' && pathname === '/data') {
    fs.readFile(DATA_FILE, 'utf8', (err, raw) => {
      if (err) {
        return sendJson(res, 500, { error: 'Could not read data.json' });
      }
      try {
        return sendJson(res, 200, JSON.parse(raw));
      } catch {
        return sendJson(res, 500, { error: 'data.json is not valid JSON' });
      }
    });
    return; // the callback answers later — do not fall through
  }

  // Every other path gets a 404. writeHead runs exactly once per branch,
  // which is what keeps this from throwing ERR_HTTP_HEADERS_SENT.
  sendText(res, 404, 'Not Found');
});

server.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
  console.log(`  GET /      GET /time      GET /data`);
});
