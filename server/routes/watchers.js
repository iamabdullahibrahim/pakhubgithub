const express = require('express');
const db = require('../db');
const { authenticate } = require('../middleware/auth');

const router = express.Router();

router.get('/:repoId/watch-status', authenticate, (req, res) => {
  const watching = db.get('SELECT id FROM watchers WHERE user_id = ? AND repo_id = ?',
    req.user.id, parseInt(req.params.repoId));
  const count = db.get('SELECT COUNT(*) as c FROM watchers WHERE repo_id = ?',
    parseInt(req.params.repoId)).c;
  res.json({ watching: !!watching, count });
});

router.post('/:repoId/watch', authenticate, (req, res) => {
  const repoId = parseInt(req.params.repoId);
  const existing = db.get('SELECT id FROM watchers WHERE user_id = ? AND repo_id = ?',
    req.user.id, repoId);

  if (existing) {
    db.run('DELETE FROM watchers WHERE id = ?', existing.id);
    return res.json({ message: 'Unwatched', watching: false });
  }

  db.run('INSERT OR IGNORE INTO watchers (user_id, repo_id) VALUES (?, ?)', req.user.id, repoId);
  res.json({ message: 'Watching', watching: true });
});

module.exports = router;
