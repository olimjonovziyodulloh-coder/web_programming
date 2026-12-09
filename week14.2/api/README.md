# Week 14.2 — Express.js REST API starter

A runnable Express 5 API for the **Express.js & REST APIs** lecture (Week 15 Monday deck). It covers the whole pipeline: CORS, `express.json()`, logging, two CRUD resources, an auth-guarded route, a health check, a 404 handler and a four-parameter error handler.

This folder is the **real server**. The GitHub Pages task page also includes a browser simulation with the same routes, because Pages can only host static files.

## Run it

Requires **Node 18 or newer** (Express 5 requirement).

```bash
cd week14.2/api
npm install
npm start
# API on http://localhost:3000
```

Development mode with automatic restart:

```bash
npm run dev
```

Environment variables (all optional):

| Variable | Default | Purpose |
| --- | --- | --- |
| `PORT` | `3000` | Port the server listens on. Hosts such as Render provide this. |
| `CORS_ORIGIN` | `*` | Set to your frontend origin in production, e.g. `https://myapp.vercel.app`. |
| `API_TOKEN` | `demo-token` | Expected Bearer token for `GET /api/private`. |

## Endpoints

### Users

| Method | Path | Success | Errors |
| --- | --- | --- | --- |
| `GET` | `/api/users` | `200` + array | — |
| `GET` | `/api/users?limit=1` | `200` + limited array | — |
| `GET` | `/api/users/:id` | `200` + user | `404` |
| `POST` | `/api/users` | `201` + new user | `400` missing `name` or `email` |
| `PUT` | `/api/users/:id` | `200` + replaced user | `404` |
| `PATCH` | `/api/users/:id` | `200` + merged user | `404` |
| `DELETE` | `/api/users/:id` | `204`, no body | `404` |

### Posts

The same CRUD shape for a second resource:

| Method | Path | Success |
| --- | --- | --- |
| `GET` | `/api/posts` | `200` + array |
| `GET` | `/api/posts/:id` | `200` + post / `404` |
| `POST` | `/api/posts` | `201` + post / `400` without `title` |
| `PUT` | `/api/posts/:id` | `200` + replaced post / `404` |
| `PATCH` | `/api/posts/:id` | `200` + merged post / `404` |
| `DELETE` | `/api/posts/:id` | `204` / `404` |

### Other routes

| Method | Path | Purpose |
| --- | --- | --- |
| `GET` | `/api/health` | `200` + `{ status: "ok", uptime }` for deployment health checks |
| `GET` | `/api/private` | `401` without `Authorization: Bearer demo-token`; `200` with it |
| `GET` | `/api/crash` | Throws on purpose; Express 5 forwards it to the error handler (`500`) |
| any | unknown | `404` JSON `{ error: "Route not found" }` |
| — | any error | `500` JSON through the four-parameter handler |

## Test with curl

```bash
# Health
curl http://localhost:3000/api/health

# List + query string
curl http://localhost:3000/api/users
curl "http://localhost:3000/api/users?limit=1"

# Read one, and a missing one
curl http://localhost:3000/api/users/1
curl http://localhost:3000/api/users/99

# Create (201)
curl -X POST http://localhost:3000/api/users \
  -H "Content-Type: application/json" \
  -d '{"name":"Cara","email":"cara@example.com"}'

# Missing field (400)
curl -X POST http://localhost:3000/api/users \
  -H "Content-Type: application/json" \
  -d '{"name":"No Email"}'

# PUT replaces the whole resource (email disappears)
curl -X PUT http://localhost:3000/api/users/1 \
  -H "Content-Type: application/json" \
  -d '{"name":"Alice Updated"}'

# PATCH merges
curl -X PATCH http://localhost:3000/api/users/1 \
  -H "Content-Type: application/json" \
  -d '{"name":"Alice Again"}'

# DELETE (204, no body)
curl -i -X DELETE http://localhost:3000/api/users/2

# Auth guard
curl -i http://localhost:3000/api/private
curl -i http://localhost:3000/api/private \
  -H "Authorization: Bearer demo-token"

# CORS preflight
curl -i -X OPTIONS http://localhost:3000/api/users \
  -H "Origin: http://localhost:5173" \
  -H "Access-Control-Request-Method: POST" \
  -H "Access-Control-Request-Headers: Content-Type"

# Async error → 500 JSON
curl -i http://localhost:3000/api/crash

# Unknown route → 404 JSON
curl -i http://localhost:3000/api/nope
```

The data is in memory (`data/store.js`); restarting the server resets it.

## How the pipeline fits together

```text
request
  ↓
cors()             → allows the frontend origin
  ↓
express.json()     → req.body becomes an object
  ↓
logger()           → logs method, URL and final status
  ↓
route handler      → req.params / req.query / req.body → res.status().json()
  ↓ no route
notFound()         → 404 JSON
  ↓ next(err) or throw
errorHandler()     → 500 JSON
```

Order matters: `express.json()` must be registered **before** any route that reads `req.body`, and the error handler must be registered **last**.

## Deploying the API

1. Push this folder to GitHub.
2. Create a Render/Railway web service with **root directory** `week14.2/api` (or the api folder in its own repo).
3. Build command: `npm install`; start command: `npm start`.
4. Set `CORS_ORIGIN` to the deployed frontend URL and `API_TOKEN` to a real secret.
5. Confirm `GET /api/health` on the live URL.
6. Point the React app at it with an environment variable such as `VITE_API_URL`.

Free tiers sleep; the first request after a pause can take 30+ seconds. Mention that in the capstone README.

## Capstone checklist

This starter already provides:

- [x] Express API backend with two resources (`users`, `posts`)
- [x] Full CRUD and real data operations
- [x] JSON parsing, logging, auth guard, CORS, 404 and error handling
- [x] Health route and environment-based port/origin/token

Still needed for the capstone: a React frontend with at least three routes, meaningful commit history, a README with screenshots and setup, and a live deployment (Vercel frontend + Render/Railway backend).
