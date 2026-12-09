# Week 14.2 — Introduction to Node.js

All four graded parts (25% each) live in this folder.

| Part | Folder | Run |
|---|---|---|
| 1 · Simple Node.js server | `node-lab/` | `npm start` (or `npm run start`) |
| 2 · Practice Challenge (grade calculator) | `grade-calculator/` | `npm run grades` |
| 3 · Practice Exercises 1–4 | `exercises/` | `npm run exercise:*` |
| 4 · Personal-page update | `personal/` + `contact-api/` | `npm run contact-api` |

The written report with the lab simulator, calculator demo, exercise outputs and
all eight quiz answers is `task1.html`.

## Commands

```bash
cd week14.2

npm start                     # node-lab/server.js on PORT or 3000
npm run grades                # students.json -> grades.json + terminal table

npm run exercise:read-file    # E1 sync vs async
npm run exercise:modules      # E2 module.exports vs exports
npm run exercise:list-files   # E3 names + sizes
npm run exercise:gitignore    # E4 why node_modules is ignored

npm run contact-api           # personal-page endpoint on PORT or 3000
```

`npm start` and the exercise scripts need no install: the only dependency,
`dotenv`, is already declared in `node-lab/package.json` (run `npm install`
inside `node-lab/` after a fresh clone).

## Endpoints

| Server | Route | Result |
|---|---|---|
| `node-lab` | `GET /` | 200 `Welcome to my Node.js server!` |
| `node-lab` | `GET /time` | 200 `{ "time": "…" }` |
| `node-lab` | `GET /data` | 200 the contents of `data.json` |
| `node-lab` | anything else | 404 `Not Found` |
| `contact-api` | `POST /api/contact` | 201 saved, or 400 with problems |
| `contact-api` | `GET /health` | 200 `{ "ok": true }` |

## Notes

- `node_modules/`, `.env` and `contact-api/data/messages.ndjson` are ignored by git.
- The published page is static (GitHub Pages), so the panels in `task1.html`
  simulate the servers in the browser. The real code here is what the
  simulations mirror.
