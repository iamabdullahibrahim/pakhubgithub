const express = require('express');
const db = require('../db');
const { authenticate } = require('../middleware/auth');

const router = express.Router();

router.post('/', authenticate, (req, res) => {
  const { targetType, targetId, emoji } = req.body;
  if (!targetType || !targetId || !emoji) {
    return res.status(400).json({ error: 'Missing fields' });
  }

  const existing = db.get(
    'SELECT id FROM reactions WHERE user_id = ? AND target_type = ? AND target_id = ? AND emoji = ?',
    req.user.id, targetType, targetId, emoji
  );

  if (existing) {
    db.run('DELETE FROM reactions WHERE id = ?', existing.id);
    return res.json({ message: 'Reaction removed', action: 'removed' });
  }

  db.run('INSERT INTO reactions (user_id, target_type, target_id, emoji) VALUES (?, ?, ?, ?)',
    req.user.id, targetType, targetId, emoji);

  res.json({ message: 'Reaction added', action: 'added' });
});

router.get('/:targetType/:targetId', (req, res) => {
  const reactions = db.all(
    `SELECT r.emoji, r.user_id, u.username FROM reactions r
    JOIN users u ON r.user_id = u.id
    WHERE r.target_type = ? AND r.target_id = ?
    ORDER BY r.created_at`,
    req.params.targetType, parseInt(req.params.targetId)
  );

  const grouped = {};
  for (const r of reactions) {
    if (!grouped[r.emoji]) grouped[r.emoji] = [];
    grouped[r.emoji].push(r.username);
  }

  res.json({ reactions: grouped });
});

module.exports = router;
