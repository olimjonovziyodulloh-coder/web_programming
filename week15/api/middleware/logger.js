/*
 * Logs every request when it arrives and its status when it finishes.
 * Calling next() is what passes control to the next middleware.
 */
function logger(req, res, next) {
  const start = Date.now();
  console.log(`${req.method} ${req.originalUrl}`);

  res.on("finish", () => {
    console.log(`-> ${res.statusCode} [${Date.now() - start}ms]`);
  });

  next();
}

module.exports = logger;
