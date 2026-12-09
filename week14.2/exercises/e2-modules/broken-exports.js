// This exports nothing: assigning a new object to `exports` only moves the
// local variable. require() returns module.exports, which is still {}.
exports = { subtract: (a, b) => a - b };
