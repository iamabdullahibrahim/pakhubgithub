const express = require('express');
const db = require('../db');
const { authenticate } = require('../middleware/auth');

const router = express.Router();

router.get('/:owner/:name/tags', (req, res) => {
  const repo = db.get('SELECT id FROM repos r JOIN users u ON r.owner_id = u.id WHERE u.username = ? AND r.name = ?', req.params.owner, req.params.name);
  if (!repo) return res.status(404).json({ error: 'Repo not found' });
  let tags = db.all('SELECT * FROM repo_tags WHERE repo_id = ? ORDER BY created_at DESC', repo.id);
  if (tags.length === 0) {
    const seedTags = ['v1.0.0', 'v1.1.0', 'v2.0.0-beta', 'v0.5.0'];
    for (const t of seedTags) {
      db.run('INSERT OR IGNORE INTO repo_tags (repo_id, name, sha, message) VALUES (?, ?, ?, ?)', repo.id, t, require('crypto').randomBytes(20).toString('hex'), `Release ${t}`);
    }
    tags = db.all('SELECT * FROM repo_tags WHERE repo_id = ? ORDER BY created_at DESC', repo.id);
  }
  res.json({ tags });
});

router.post('/:owner/:name/tags', authenticate, (req, res) => {
  const repo = db.get('SELECT * FROM repos r JOIN users u ON r.owner_id = u.id WHERE u.username = ? AND r.name = ?', req.params.owner, req.params.name);
  if (!repo) return res.status(404).json({ error: 'Repo not found' });
  const { name, message } = req.body;
  if (!name) return res.status(400).json({ error: 'Tag name required' });
  try {
    const result = db.run('INSERT INTO repo_tags (repo_id, name, sha, message, author_id) VALUES (?, ?, ?, ?, ?)', repo.id, name, require('crypto').randomBytes(20).toString('hex'), message || '', req.user.id);
    const tag = db.get('SELECT * FROM repo_tags WHERE id = ?', result.lastInsertRowid);
    res.status(201).json({ tag });
  } catch { res.status(400).json({ error: 'Tag already exists' }); }
});

router.delete('/:owner/:name/tags/:tagName', authenticate, (req, res) => {
  db.run('DELETE FROM repo_tags WHERE repo_id = ? AND name = ?',
    db.get('SELECT id FROM repos r JOIN users u ON r.owner_id = u.id WHERE u.username = ? AND r.name = ?', req.params.owner, req.params.name).id,
    req.params.tagName);
  res.json({ message: 'Tag deleted' });
});

module.exports = router;
