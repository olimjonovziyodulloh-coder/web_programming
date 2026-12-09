const express = require("express");
const db = require("../data/store");

const router = express.Router();

function findIndex(id) {
  return db.posts.findIndex((post) => post.id === Number.parseInt(id, 10));
}

// GET /api/posts — read all
router.get("/", (req, res) => {
  res.json(db.posts);
});

// GET /api/posts/:id — read one
router.get("/:id", (req, res) => {
  const index = findIndex(req.params.id);
  if (index === -1) {
    return res.status(404).json({ error: "Post not found" });
  }
  res.json(db.posts[index]);
});

// POST /api/posts — create
router.post("/", (req, res) => {
  const { title, body, authorId } = req.body || {};
  if (!title) {
    return res.status(400).json({ error: "title is required" });
  }

  const post = {
    id: db.nextPostId++,
    title,
    body: body || "",
    authorId: authorId || null
  };
  db.posts.push(post);
  res.status(201).json(post);
});

// PUT /api/posts/:id — replace
router.put("/:id", (req, res) => {
  const index = findIndex(req.params.id);
  if (index === -1) {
    return res.status(404).json({ error: "Post not found" });
  }

  db.posts[index] = { id: Number.parseInt(req.params.id, 10), ...req.body };
  res.json(db.posts[index]);
});

// PATCH /api/posts/:id — partial update
router.patch("/:id", (req, res) => {
  const index = findIndex(req.params.id);
  if (index === -1) {
    return res.status(404).json({ error: "Post not found" });
  }

  Object.assign(db.posts[index], req.body);
  res.json(db.posts[index]);
});

// DELETE /api/posts/:id — 204 with no body
router.delete("/:id", (req, res) => {
  const index = findIndex(req.params.id);
  if (index === -1) {
    return res.status(404).json({ error: "Post not found" });
  }

  db.posts.splice(index, 1);
  res.status(204).send();
});

module.exports = router;
