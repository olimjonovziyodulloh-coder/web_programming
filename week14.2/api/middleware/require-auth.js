/*
 * A tiny Bearer-token guard used by GET /api/private.
 * The lecture keeps token verification simple: compare with API_TOKEN
 * (or the demo value) and call next() only when it matches.
 */
function requireAuth(req, res, next) {
  const header = req.headers.authorization || "";
  const token = header.startsWith("Bearer ") ? header.slice(7) : "";
  const expected = process.env.API_TOKEN || "demo-token";

  if (token !== expected) {
    return res.status(401).json({ error: "Unauthorized" });
  }

  next();
}

module.exports = requireAuth;
