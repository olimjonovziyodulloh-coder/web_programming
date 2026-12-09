# Week 14.2 — personal-page contact endpoint

The Node.js half of the portfolio contact form: a zero-dependency `http` server that
validates a JSON body and answers `201` or `400`.

## Run it

```bash
cd week14.2/contact-api
node server.js          # or: npm start
# Contact endpoint on http://localhost:3000/api/contact
```

## Test it

```bash
# valid -> 201
curl -i -X POST http://localhost:3000/api/contact \
  -H 'Content-Type: application/json' \
  -d '{"name":"Ziyodulloh","email":"ziyodulloh@example.com","message":"Hello from the portfolio form."}'

# missing fields -> 400 with a problems list
curl -i -X POST http://localhost:3000/api/contact \
  -H 'Content-Type: application/json' \
  -d '{"name":"A","email":"nope","message":"short"}'

# broken JSON -> 400
curl -i -X POST http://localhost:3000/api/contact \
  -H 'Content-Type: application/json' \
  -d '{"name":'

# health check and 404
curl -i http://localhost:3000/health
curl -i http://localhost:3000/nope

# every accepted message is appended here
cat data/messages.ndjson
```

## Rules

| Field | Rule |
|---|---|
| `name` | string, at least 2 characters |
| `email` | string matching `something@something.tld` |
| `message` | string, 10–4000 characters |

The client checks the same rules for a fast message, but the server re-checks
everything: a request sent with `curl` skips HTML validation entirely.

## Notes

- `Access-Control-Allow-Origin: *` and the `OPTIONS` branch exist because the
  portfolio is served from GitHub Pages and the endpoint runs elsewhere.
- The body is capped at 100 KB and the connection is dropped beyond that.
- Accepted messages are appended to `data/messages.ndjson` with
  `fs.appendFile`; the file is git-ignored because it is runtime data. NDJSON
  is append-only, so two requests arriving together cannot overwrite each other.

## Deploy it (optional)

The server is host-agnostic and reads `PORT` from the environment:

```bash
# Render / Railway / Fly: build "npm install", start "npm start"
# then set the portfolio form's endpoint to https://<service>/api/contact
```

GitHub Pages cannot run Node, which is why the live demo on the personal page
simulates this endpoint in the browser.
