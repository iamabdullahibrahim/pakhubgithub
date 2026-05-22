const express = require('express');
const db = require('../db');
const { authenticate } = require('../middleware/auth');

const router = express.Router();

router.get('/', authenticate, (req, res) => {
  const replies = db.all('SELECT * FROM saved_replies WHERE user_id = ? ORDER BY created_at DESC', req.user.id);
  res.json({ replies });
});

router.post('/', authenticate, (req, res) => {
  const { title, body } = req.body;
  if (!title || !body) return res.status(400).json({ error: 'Title and body required' });
  const result = db.run('INSERT INTO saved_replies (user_id, title, body) VALUES (?, ?, ?)', req.user.id, title, body);
  const reply = db.get('SELECT * FROM saved_replies WHERE id = ?', result.lastInsertRowid);
  res.status(201).json({ reply });
});

router.put('/:id', authenticate, (req, res) => {
  const r = db.get('SELECT * FROM saved_replies WHERE id = ? AND user_id = ?', parseInt(req.params.id), req.user.id);
  if (!r) return res.status(404).json({ error: 'Not found' });
  const { title, body } = req.body;
  db.run('UPDATE saved_replies SET title = ?, body = ? WHERE id = ?', title || r.title, body || r.body, r.id);
  const updated = db.get('SELECT * FROM saved_replies WHERE id = ?', r.id);
  res.json({ reply: updated });
});

router.delete('/:id', authenticate, (req, res) => {
  db.run('DELETE FROM saved_replies WHERE id = ? AND user_id = ?', parseInt(req.params.id), req.user.id);
  res.json({ message: 'Deleted' });
});

module.exports = router;
