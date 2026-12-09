/*
 * In-memory data store. Restarting the server resets everything, which is
 * deliberate for a teaching API. Swap this file for a real database later.
 */
const db = {
  users: [
    { id: 1, name: "Alice", email: "alice@example.com" },
    { id: 2, name: "Bob", email: "bob@example.com" }
  ],
  posts: [
    { id: 1, title: "First post", body: "Hello from Express", authorId: 1 }
  ],
  nextUserId: 3,
  nextPostId: 2
};

module.exports = db;
