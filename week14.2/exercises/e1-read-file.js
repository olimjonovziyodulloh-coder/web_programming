/**
 * Exercise 1 — readFileSync vs readFile.
 *
 * Run:  node e1-read-file.js
 *
 * readFileSync blocks the single JavaScript thread: nothing else runs until
 * the bytes are back. fsp.readFile returns immediately and hands the data to
 * a later callback / promise, so the "after the call" line prints first.
 */
const fs = require('node:fs');
const fsp = require('node:fs/promises');
const path = require('node:path');

const file = path.join(__dirname, 'sample.txt');

console.log('--- synchronous ---');
console.log('1. before the read');
const syncText = fs.readFileSync(file, 'utf8');
console.log(`2. read ${syncText.trim().length} characters (the process waited)`);
console.log('3. after the read');

console.log('\n--- asynchronous ---');
console.log('4. before the read');
fsp.readFile(file, 'utf8').then((text) => {
  console.log(`6. read ${text.trim().length} characters (later, from the promise)`);
});
console.log('5. after the call — this runs before the file is ready');
