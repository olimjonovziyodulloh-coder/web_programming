/**
 * Exercise 2 — module.exports vs exports.
 *
 * Run:  node e2-modules/index.js
 */
const math = require('./math');
const viaExports = require('./via-exports');
const broken = require('./broken-exports');

console.log('module.exports = { add, multiply }');
console.log('  math.add(2, 3) =', math.add(2, 3));
console.log('  Object.keys(math) =', Object.keys(math));

console.log('\nexports.add = ... (adds a property)');
console.log('  viaExports.add(4, 5) =', viaExports.add(4, 5));
console.log('  Object.keys(viaExports) =', Object.keys(viaExports));

console.log('\nexports = { subtract } (reassigns the local variable)');
console.log('  Object.keys(broken) =', Object.keys(broken));
console.log('  broken.subtract =', broken.subtract);
console.log('  → require() returned the untouched module.exports');
