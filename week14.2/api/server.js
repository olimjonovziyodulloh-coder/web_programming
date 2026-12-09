/*
 * Week 14.2 / Week 15 Monday — Express.js & REST APIs.
 * A complete, runnable starter: CORS, JSON parsing, logging, two CRUD
 * resources, an auth-guarded route, a health check, a 404 and an error handler.
 *
 * Run:  cd week14.2/api && npm install && npm start
 * Test: curl http://localhost:3000/api/health
 */
const express = require("express");
const cors = require("cors");

const logger = require("./middleware/logger");
const requireAuth = require("./middleware/require-auth");
const { notFound, errorHandler } = require("./middleware/errors");
const usersRouter = require("./routes/users");
const postsRouter = require("./routes/posts");

const app = express();
const PORT = process.env.PORT || 3000;

// Global middleware, in order: CORS, JSON body parser, logger.
app.use(cors({ origin: process.env.CORS_ORIGIN || "*" }));
app.use(express.json());
app.use(logger);

// Health route: deployment hosts can ping this.
app.get("/api/health", (req, res) => {
  res.json({ status: "ok", uptime: process.uptime() });
});

// A guarded route: no Bearer token means 401 and the handler never runs.
app.get("/api/private", requireAuth, (req, res) => {
  res.json({ user: "Alice", secret: "admin data" });
});

// Express 5 forwards this rejected promise to the error handler.
app.get("/api/crash", async () => {
  throw new Error("Example async failure");
});

// Resource routers.
app.use("/api/users", usersRouter);
app.use("/api/posts", postsRouter);

// The two safety nets, always last.
app.use(notFound);
app.use(errorHandler);

if (require.main === module) {
  app.listen(PORT, () => {
    console.log(`API on http://localhost:${PORT}`);
    console.log(`Health: http://localhost:${PORT}/api/health`);
  });
}

module.exports = app;
