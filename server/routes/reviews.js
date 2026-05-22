const express = require('express');
const db = require('../db');
const { authenticate } = require('../middleware/auth');
const { dispatchWebhook } = require('../helpers/webhookDispatcher');

const router = express.Router();

router.get('/:owner/:name/reviews/:prId', (req, res) => {
  const comments = db.all(
    `SELECT rc.*, u.username as author_name, u.avatar_url as author_avatar
    FROM review_comments rc JOIN users u ON rc.author_id = u.id
    WHERE rc.pull_request_id = ? ORDER BY rc.created_at`,
    parseInt(req.params.prId)
  );
  res.json({ comments });
});

router.post('/:owner/:name/reviews/:prId', authenticate, (req, res) => {
  const repo = db.get('SELECT id FROM repos r JOIN users u ON r.owner_id = u.id WHERE u.username = ? AND r.name = ?', req.params.owner, req.params.name);
  if (!repo) return res.status(404).json({ error: 'Repo not found' });
  const { body, file_path, line, position, parent_id } = req.body;
  if (!body) return res.status(400).json({ error: 'Body required' });
  const result = db.run(
    'INSERT INTO review_comments (pull_request_id, author_id, body, file_path, line, position, parent_id) VALUES (?, ?, ?, ?, ?, ?, ?)',
    parseInt(req.params.prId), req.user.id, body, file_path || null, line || null, position || null, parent_id || null
  );
  const comment = db.get(
    'SELECT rc.*, u.username as author_name FROM review_comments rc JOIN users u ON rc.author_id = u.id WHERE rc.id = ?',
    result.lastInsertRowid
  );
  dispatchWebhook(db, repo.id, 'pull_request_review', { action: 'created', comment, pull_request_id: parseInt(req.params.prId) });
  res.status(201).json({ comment });
});

router.delete('/:owner/:name/reviews/:prId/:commentId', authenticate, (req, res) => {
  db.run('DELETE FROM review_comments WHERE id = ? AND author_id = ?', parseInt(req.params.commentId), req.user.id);
  res.json({ message: 'Deleted' });
});

module.exports = router;
