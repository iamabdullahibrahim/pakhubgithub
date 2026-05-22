const express = require('express');
const db = require('../db');

const router = express.Router();

router.get('/', (req, res) => {
  const { q, type } = req.query;
  if (!q) return res.status(400).json({ error: 'Query required' });

  if (type === 'users') {
    const users = db.all(
      'SELECT id, username, full_name, bio, avatar_url FROM users WHERE username LIKE ? OR full_name LIKE ? LIMIT 20',
      `%${q}%`, `%${q}%`
    );
    return res.json({ users });
  }

  if (type === 'repos') {
    const repos = db.all(
      `SELECT r.*, u.username as owner_name FROM repos r JOIN users u ON r.owner_id = u.id
      WHERE r.name LIKE ? AND r.is_private = 0 ORDER BY r.stars DESC LIMIT 20`,
      `%${q}%`
    );
    return res.json({ repos });
  }

  const users = db.all(
    'SELECT id, username, full_name, bio, avatar_url FROM users WHERE username LIKE ? OR full_name LIKE ? LIMIT 10',
    `%${q}%`, `%${q}%`
  );

  const repos = db.all(
    `SELECT r.*, u.username as owner_name FROM repos r JOIN users u ON r.owner_id = u.id
    WHERE r.name LIKE ? AND r.is_private = 0 ORDER BY r.stars DESC LIMIT 10`,
    `%${q}%`
  );

  res.json({ users, repos });
});

module.exports = router;
