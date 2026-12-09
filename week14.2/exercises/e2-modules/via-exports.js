// This works: exports is a reference to module.exports, so adding a
// property to it changes the object that require() will return.
exports.add = (a, b) => a + b;
