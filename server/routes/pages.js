const express = require('express');
const db = require('../db');
const { authenticate } = require('../middleware/auth');

const router = express.Router();

router.get('/:owner/:name/pages', (req, res) => {
  const repo = db.get('SELECT id FROM repos r JOIN users u ON r.owner_id = u.id WHERE u.username = ? AND r.name = ?', req.params.owner, req.params.name);
  if (!repo) return res.status(404).json({ error: 'Repo not found' });
  let build = db.get('SELECT * FROM pages_builds WHERE repo_id = ?', repo.id);
  if (!build) {
    db.run('INSERT INTO pages_builds (repo_id) VALUES (?)', repo.id);
    build = db.get('SELECT * FROM pages_builds WHERE repo_id = ?', repo.id);
  }
  res.json({ build });
});

router.post('/:owner/:name/pages', authenticate, (req, res) => {
  const repo = db.get('SELECT * FROM repos r JOIN users u ON r.owner_id = u.id WHERE u.username = ? AND r.name = ?', req.params.owner, req.params.name);
  if (!repo) return res.status(404).json({ error: 'Repo not found' });
  const { branch, source_dir } = req.body;
  const existing = db.get('SELECT id FROM pages_builds WHERE repo_id = ?', repo.id);
  if (existing) {
    db.run('UPDATE pages_builds SET branch = ?, source_dir = ?, build_status = ?, updated_at = CURRENT_TIMESTAMP WHERE repo_id = ?',
      branch || 'main', source_dir || '/', 'building', repo.id);
  } else {
    db.run('INSERT INTO pages_builds (repo_id, branch, source_dir, build_status) VALUES (?, ?, ?, ?)',
      repo.id, branch || 'main', source_dir || '/', 'building');
  }
  setTimeout(() => {
    db.run('UPDATE pages_builds SET build_status = ?, published_url = ? WHERE repo_id = ?',
      'published', `https://${req.params.owner}.pakhub.dev/${req.params.name}`, repo.id);
  }, 2000);
  const build = db.get('SELECT * FROM pages_builds WHERE repo_id = ?', repo.id);
  res.json({ build });
});

module.exports = router;
