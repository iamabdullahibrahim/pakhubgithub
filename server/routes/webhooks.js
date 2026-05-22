const express = require('express');
const db = require('../db');
const { authenticate } = require('../middleware/auth');

const router = express.Router();

router.get('/:owner/:name/webhooks', authenticate, (req, res) => {
  const repo = db.get('SELECT * FROM repos r JOIN users u ON r.owner_id = u.id WHERE u.username = ? AND r.name = ?', req.params.owner, req.params.name);
  if (!repo) return res.status(404).json({ error: 'Repo not found' });
  if (repo.owner_id !== req.user.id) return res.status(403).json({ error: 'Not authorized' });
  const webhooks = db.all('SELECT * FROM webhooks WHERE repo_id = ?', repo.id);
  res.json({ webhooks });
});

router.post('/:owner/:name/webhooks', authenticate, (req, res) => {
  const repo = db.get('SELECT * FROM repos r JOIN users u ON r.owner_id = u.id WHERE u.username = ? AND r.name = ?', req.params.owner, req.params.name);
  if (!repo) return res.status(404).json({ error: 'Repo not found' });
  if (repo.owner_id !== req.user.id) return res.status(403).json({ error: 'Not authorized' });
  const { url, secret, events } = req.body;
  if (!url) return res.status(400).json({ error: 'URL required' });
  const result = db.run('INSERT INTO webhooks (repo_id, url, secret, events) VALUES (?, ?, ?, ?)', repo.id, url, secret || '', events || 'push');
  const hook = db.get('SELECT * FROM webhooks WHERE id = ?', result.lastInsertRowid);
  res.status(201).json({ webhook: hook });
});

router.patch('/:owner/:name/webhooks/:id', authenticate, (req, res) => {
  const repo = db.get('SELECT * FROM repos r JOIN users u ON r.owner_id = u.id WHERE u.username = ? AND r.name = ?', req.params.owner, req.params.name);
  if (!repo) return res.status(404).json({ error: 'Repo not found' });
  const hook = db.get('SELECT * FROM webhooks WHERE id = ? AND repo_id = ?', parseInt(req.params.id), repo.id);
  if (!hook) return res.status(404).json({ error: 'Webhook not found' });
  const { url, secret, events, is_active } = req.body;
  db.run('UPDATE webhooks SET url=?, secret=?, events=?, is_active=? WHERE id=?',
    url || hook.url, secret !== undefined ? secret : hook.secret, events || hook.events,
    is_active !== undefined ? (is_active ? 1 : 0) : hook.is_active, hook.id);
  const updated = db.get('SELECT * FROM webhooks WHERE id = ?', hook.id);
  res.json({ webhook: updated });
});

router.delete('/:owner/:name/webhooks/:id', authenticate, (req, res) => {
  db.run('DELETE FROM webhooks WHERE id = ?', parseInt(req.params.id));
  res.json({ message: 'Deleted' });
});

module.exports = router;
