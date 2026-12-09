const express = require("express");
const db = require("../data/store");

const router = express.Router();

function findIndex(id) {
  return db.users.findIndex((user) => user.id === Number.parseInt(id, 10));
}

// GET /api/users?limit=1 — read all (optionally limited)
router.get("/", (req, res) => {
  const limit = Number.parseInt(req.query.limit, 10);
  if (Number.isFinite(limit) && limit > 0) {
    return res.json(db.users.slice(0, limit));
  }
  res.json(db.users);
});

// GET /api/users/:id — read one
router.get("/:id", (req, res) => {
  const index = findIndex(req.params.id);
  if (index === -1) {
    return res.status(404).json({ error: "User not found" });
  }
  res.json(db.users[index]);
});

// POST /api/users — create (400 when a required field is missing)
router.post("/", (req, res) => {
  const { name, email } = req.body || {};
  if (!name || !email) {
    return res.status(400).json({ error: "name and email are required" });
  }

  const user = { id: db.nextUserId++, name, email };
  db.users.push(user);
  res.status(201).json(user);
});

// PUT /api/users/:id — replace the whole resource
router.put("/:id", (req, res) => {
  const index = findIndex(req.params.id);
  if (index === -1) {
    return res.status(404).json({ error: "User not found" });
  }

  db.users[index] = { id: Number.parseInt(req.params.id, 10), ...req.body };
  res.json(db.users[index]);
});

// PATCH /api/users/:id — merge only the fields that were sent
router.patch("/:id", (req, res) => {
  const index = findIndex(req.params.id);
  if (index === -1) {
    return res.status(404).json({ error: "User not found" });
  }

  Object.assign(db.users[index], req.body);
  res.json(db.users[index]);
});

// DELETE /api/users/:id — 204 when it worked, 404 when it did not exist
router.delete("/:id", (req, res) => {
  const index = findIndex(req.params.id);
  if (index === -1) {
    return res.status(404).json({ error: "User not found" });
  }

  db.users.splice(index, 1);
  res.status(204).send();
});

module.exports = router;
