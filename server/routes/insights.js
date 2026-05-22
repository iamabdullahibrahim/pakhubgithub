const express = require('express');
const db = require('../db');

const router = express.Router();

router.get('/:owner/:name/insights/contributors', (req, res) => {
  const repo = db.get('SELECT id FROM repos r JOIN users u ON r.owner_id = u.id WHERE u.username = ? AND r.name = ?', req.params.owner, req.params.name);
  if (!repo) return res.status(404).json({ error: 'Repo not found' });
  let contributors = db.all('SELECT c.*, u.username, u.avatar_url FROM contributors c JOIN users u ON c.user_id = u.id WHERE c.repo_id = ? ORDER BY c.commits DESC', repo.id);
  if (contributors.length === 0) {
    const owner = db.get('SELECT u.id, u.username, u.avatar_url FROM repos r JOIN users u ON r.owner_id = u.id WHERE r.id = ?', repo.id);
    db.run('INSERT OR IGNORE INTO contributors (repo_id, user_id, commits, additions, deletions) VALUES (?, ?, ?, ?, ?)', repo.id, owner.id, Math.floor(Math.random() * 50) + 10, Math.floor(Math.random() * 5000) + 500, Math.floor(Math.random() * 2000) + 100);
    contributors = db.all('SELECT c.*, u.username, u.avatar_url FROM contributors c JOIN users u ON c.user_id = u.id WHERE c.repo_id = ? ORDER BY c.commits DESC', repo.id);
  }
  res.json({ contributors });
});

router.get('/:owner/:name/insights/commit-activity', (req, res) => {
  const repo = db.get('SELECT * FROM repos r JOIN users u ON r.owner_id = u.id WHERE u.username = ? AND r.name = ?', req.params.owner, req.params.name);
  if (!repo) return res.status(404).json({ error: 'Repo not found' });
  const weeks = Array.from({ length: 52 }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - (51 - i) * 7);
    return { week: d.toISOString().split('T')[0], days: Array.from({ length: 7 }, () => Math.floor(Math.random() * 10)), total: Math.floor(Math.random() * 30) };
  });
  res.json({ commit_activity: weeks });
});

router.get('/:owner/:name/insights/code-frequency', (req, res) => {
  const data = Array.from({ length: 26 }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - (25 - i) * 14);
    return { week: d.toISOString().split('T')[0], additions: Math.floor(Math.random() * 500), deletions: Math.floor(Math.random() * 300) };
  });
  res.json({ code_frequency: data });
});

module.exports = router;
