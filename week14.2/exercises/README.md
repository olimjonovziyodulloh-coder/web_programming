# Week 14.2 — Practice Exercises 1–4

Small, runnable Node.js scripts for the four study-guide exercises.

| # | Question | Run | File |
|---|---|---|---|
| 1 | `readFileSync` vs `readFile` | `node e1-read-file.js` | `e1-read-file.js` |
| 2 | `module.exports` vs `exports` | `node e2-modules/index.js` | `e2-modules/` |
| 3 | List files and sizes | `node e3-list-files.js` | `e3-list-files.js` |
| 4 | Why ignore `node_modules` | `node e4-gitignore.js` | `e4-gitignore.js` |

## Expected results

**1 — blocking vs non-blocking.** The synchronous read prints 1, 2, 3 in
order. The asynchronous read prints `4, 5, 6`: "after the call" comes before
the data, because Node keeps running while the file is read.

**2 — exports.** `module.exports = { add, multiply }` works, and
`exports.add = …` also works because `exports` points at the same object.
`exports = { subtract }` exports nothing: `require()` returns `{}` and
`subtract` is `undefined`.

**3 — directory listing.** `fs.readdirSync` returns names;
`fs.statSync(...).size` gives bytes. Folders are skipped.

**4 — node_modules.** The script measures a real `node_modules` folder and
explains why it is regenerated with `npm install` from `package.json` and
`package-lock.json`.

Run the scripts from this folder, or use the npm aliases from `week14.2/`:

```bash
npm run exercise:read-file
npm run exercise:modules
npm run exercise:list-files
npm run exercise:gitignore
```

E3 lists this folder by default; pass a path to list another one.
