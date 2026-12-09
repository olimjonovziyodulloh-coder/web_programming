/*
 * The two safety nets at the end of the pipeline:
 *   1. notFound  — no route matched, answer 404 JSON.
 *   2. errorHandler — Express detects this by its four parameters.
 */
function notFound(req, res) {
  res.status(404).json({
    error: "Route not found",
    path: req.originalUrl
  });
}

function errorHandler(err, req, res, next) {
  console.error(err.message);
  const status = err.status || 500;
  res.status(status).json({
    error: err.message || "Internal Server Error"
  });
}

module.exports = { notFound, errorHandler };
