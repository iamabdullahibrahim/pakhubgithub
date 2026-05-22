const express = require('express');
const db = require('../db');
const { authenticate } = require('../middleware/auth');

const router = express.Router();

router.get('/', authenticate, (req, res) => {
  const nots = db.all(
    `SELECT n.*, strftime('%s', 'now') - strftime('%s', n.created_at) as seconds_ago
    FROM notifications n WHERE n.user_id = ?
    ORDER BY n.created_at DESC LIMIT 30`,
    req.user.id
  );

  const result = nots.map((n) => ({
    ...n,
    timeAgo: formatTimeAgo(n.seconds_ago),
  }));

  res.json(result);
});

router.put('/read', authenticate, (req, res) => {
  const { ids } = req.body;
  if (!ids || !ids.length) return res.json({ message: 'Nothing to mark' });

  for (const id of ids) {
    db.run('UPDATE notifications SET read = 1 WHERE id = ? AND user_id = ?', id, req.user.id);
  }
  res.json({ message: 'Marked as read' });
});

function formatTimeAgo(seconds) {
  if (seconds < 60) return 'just now';
  if (seconds < 3600) return `${Math.floor(seconds / 60)}m ago`;
  if (seconds < 86400) return `${Math.floor(seconds / 3600)}h ago`;
  if (seconds < 604800) return `${Math.floor(seconds / 86400)}d ago`;
  return `${Math.floor(seconds / 604800)}w ago`;
}

module.exports = router;
