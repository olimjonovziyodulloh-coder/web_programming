/**
 * Exercise 3 — list every file in the current directory with its size.
 *
 * Run:  node e3-list-files.js
 *       node e3-list-files.js ../../week14.2   (any folder)
 */
const fs = require('node:fs');
const path = require('node:path');

const target = process.argv[2] ? path.resolve(process.argv[2]) : process.cwd();
const entries = fs.readdirSync(target, { withFileTypes: true });

let total = 0;
let files = 0;

console.log(`\nFiles in ${target}\n`);

for (const entry of entries) {
  if (!entry.isFile()) continue; // skip folders
  const stat = fs.statSync(path.join(target, entry.name));
  files += 1;
  total += stat.size;
  console.log(`${entry.name.padEnd(28)} ${String(stat.size).padStart(8)} bytes`);
}

console.log(`\n${files} files · ${total} bytes total`);
