# Week 14.2 — Node.js Lab: a simple server

A server built with Node's built-in `http` module — no Express. It reads its
port from `.env` with `dotenv` and serves one JSON file with `fs`.

## Routes

| Method | Path | Status | Body |
|---|---|---|---|
| GET | `/` | 200 | `Welcome to my Node.js server!` (text) |
| GET | `/time` | 200 | `{ "time": "2026-…" }` (JSON) |
| GET | `/data` | 200 | the contents of `data.json` (JSON) |
| any | anything else | 404 | `Not Found` (text) |

`/time?x=1` still matches `/time`: the handler compares `URL.pathname`, not
`req.url`, so the query string cannot break routing.

## Run it

```bash
cd week14.2/node-lab
npm install
cp .env.example .env     # optional; PORT defaults to 3000
npm start
```

Expected terminal output:

```
Server running at http://localhost:3000
  GET /      GET /time      GET /data
```

## Test it

```bash
curl -i http://localhost:3000/
curl -i http://localhost:3000/time
curl -i http://localhost:3000/data
curl -i http://localhost:3000/nope       # 404 Not Found
```

## Files

```
node-lab/
├── server.js        # http.createServer, routes, 404
├── data.json        # read with fs.readFile at GET /data
├── package.json     # "start": "node server.js"
├── .env.example     # PORT=3000, safe to commit
└── .gitignore       # node_modules/ and .env
```

## Notes

- `res.writeHead()` runs **once per branch**. Calling it twice throws
  `ERR_HTTP_HEADERS_SENT` and, with no catch, ends the process — that is the
  crash demonstrated on deck page 31.
- `.env` is ignored by git; `.env.example` documents the variables instead.
- `fs.readFile` is asynchronous, so a slow disk never blocks other requests.
  A missing or broken `data.json` answers a clear `500` instead of crashing.

## Deploy it (optional)

GitHub Pages only serves static files, so a live server needs a host that runs
Node (Render, Railway, Fly.io). The settings are the same everywhere:

```text
build:  npm install
start:  npm start
env:    PORT   (usually provided by the host; default 3000)
```

`PORT` is read from the environment, so the same code works locally and in the
cloud. The browser simulator on the task page exists because the published
site itself cannot start the process.
