/**
 * Exercise 4 — why node_modules belongs in .gitignore.
 *
 * Run:  node e4-gitignore.js
 *
 * The script measures a real node_modules folder if one exists, then prints
 * what npm would do to recreate it. No folder? Install one with:
 *   cd week14.2/node-lab && npm install
 */
const fs = require('node:fs');
const path = require('node:path');

const candidates = [
  path.join(__dirname, '..', 'node-lab', 'node_modules'),
  path.join(__dirname, '..', '..', 'week15', 'api', 'node_modules'),
  path.join(__dirname, '..', 'grade-calculator', 'node_modules')
];

/** Count files and bytes recursively. */
function measure(dir) {
  let files = 0;
  let bytes = 0;
  const stack = [dir];
  while (stack.length > 0) {
    const current = stack.pop();
    for (const entry of fs.readdirSync(current, { withFileTypes: true })) {
      const full = path.join(current, entry.name);
      if (entry.isDirectory()) {
        stack.push(full);
      } else if (entry.isFile()) {
        files += 1;
        bytes += fs.statSync(full).size;
      }
    }
  }
  return { files, bytes };
}

const found = candidates.find((dir) => fs.existsSync(dir));

if (!found) {
  console.log('No node_modules folder found yet.');
  console.log('Run:  cd ../node-lab && npm install');
  process.exit(0);
}

const { files, bytes } = measure(found);

console.log(`\nMeasured: ${path.relative(process.cwd(), found)}`);
console.log(`  files: ${files.toLocaleString('en-US')}`);
console.log(`  size:  ${(bytes / 1024 / 1024).toFixed(2)} MB`);
console.log('\nWhy it is ignored:');
console.log('  · it is rebuilt exactly from package.json + package-lock.json');
console.log('  · thousands of files make clones, diffs and reviews slow');
console.log('  · native binaries differ between operating systems');
console.log('\nWhat to commit instead: package.json and package-lock.json.');
console.log('A teammate clones the repo and runs: npm install');
