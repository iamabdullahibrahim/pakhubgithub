const express = require('express');
const db = require('../db');
const { authenticate } = require('../middleware/auth');
const crypto = require('crypto');

const router = express.Router();

router.get('/:owner/:name/keys', (req, res) => {
  const repo = db.get('SELECT id FROM repos r JOIN users u ON r.owner_id = u.id WHERE u.username = ? AND r.name = ?', req.params.owner, req.params.name);
  if (!repo) return res.status(404).json({ error: 'Repo not found' });
  const keys = db.all('SELECT id, title, fingerprint, is_readonly, created_at FROM deploy_keys WHERE repo_id = ? ORDER BY created_at DESC', repo.id);
  res.json({ keys });
});

router.post('/:owner/:name/keys', authenticate, (req, res) => {
  const repo = db.get('SELECT * FROM repos r JOIN users u ON r.owner_id = u.id WHERE u.username = ? AND r.name = ?', req.params.owner, req.params.name);
  if (!repo) return res.status(404).json({ error: 'Repo not found' });
  if (repo.owner_id !== req.user.id) return res.status(403).json({ error: 'Not authorized' });
  const { title, key, is_readonly } = req.body;
  if (!title || !key) return res.status(400).json({ error: 'Title and key required' });
  const fingerprint = crypto.createHash('md5').update(key).digest('hex').match(/.{2}/g).join(':');
  const result = db.run('INSERT INTO deploy_keys (repo_id, title, key, is_readonly, fingerprint) VALUES (?, ?, ?, ?, ?)',
    repo.id, title, key, is_readonly !== undefined ? (is_readonly ? 1 : 0) : 1, fingerprint);
  const dk = db.get('SELECT id, title, fingerprint, is_readonly, created_at FROM deploy_keys WHERE id = ?', result.lastInsertRowid);
  res.status(201).json({ key: dk });
});

router.delete('/:owner/:name/keys/:id', authenticate, (req, res) => {
  db.run('DELETE FROM deploy_keys WHERE id = ?', parseInt(req.params.id));
  res.json({ message: 'Deleted' });
});

module.exports = router;
