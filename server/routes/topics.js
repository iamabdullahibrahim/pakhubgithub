const express = require('express');
const db = require('../db');
const { authenticate } = require('../middleware/auth');

const router = express.Router();

router.put('/:owner/:name/topics', (req, res) => {
  const repo = db.get('SELECT id FROM repos r JOIN users u ON r.owner_id = u.id WHERE u.username = ? AND r.name = ?', req.params.owner, req.params.name);
  if (!repo) return res.status(404).json({ error: 'Repo not found' });
  const { topics } = req.body;
  const topicsStr = Array.isArray(topics) ? topics.join(',') : (topics || '');
  db.run('UPDATE repos SET topics = ? WHERE id = ?', topicsStr, repo.id);
  res.json({ topics: topicsStr.split(',').filter(Boolean) });
});

router.get('/topics/:topic', (req, res) => {
  const repos = db.all(
    `SELECT r.*, u.username as owner_name FROM repos r JOIN users u ON r.owner_id = u.id
    WHERE r.topics LIKE ? AND r.is_private = 0 ORDER BY r.stars DESC LIMIT 20`,
    `%${req.params.topic}%`
  );
  res.json({ repos, topic: req.params.topic });
});

module.exports = router;
