const express = require('express');
const crypto = require('crypto');
const db = require('../db');
const { authenticate } = require('../middleware/auth');

const router = express.Router();

router.get('/', authenticate, (req, res) => {
  const tokens = db.all('SELECT id, name, scopes, last_used, created_at FROM access_tokens WHERE user_id = ? ORDER BY created_at DESC', req.user.id);
  res.json({ tokens });
});

router.post('/', authenticate, (req, res) => {
  const { name, scopes } = req.body;
  if (!name) return res.status(400).json({ error: 'Name required' });
  const token = 'pak_' + crypto.randomBytes(24).toString('hex');
  db.run('INSERT INTO access_tokens (user_id, name, token, scopes) VALUES (?, ?, ?, ?)',
    req.user.id, name, token, scopes || 'repo,user');
  const t = db.get('SELECT id, name, scopes, token, created_at FROM access_tokens WHERE token = ?', token);
  res.status(201).json({ token: t });
});

router.delete('/:id', authenticate, (req, res) => {
  db.run('DELETE FROM access_tokens WHERE id = ? AND user_id = ?', parseInt(req.params.id), req.user.id);
  res.json({ message: 'Deleted' });
});

module.exports = router;
