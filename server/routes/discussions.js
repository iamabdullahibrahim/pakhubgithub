const express = require('express');
const db = require('../db');
const { authenticate, optionalAuth } = require('../middleware/auth');

const router = express.Router();

router.get('/:owner/:name/discussions', (req, res) => {
  const repo = db.get('SELECT id FROM repos r JOIN users u ON r.owner_id = u.id WHERE u.username = ? AND r.name = ?', req.params.owner, req.params.name);
  if (!repo) return res.status(404).json({ error: 'Repo not found' });
  const { category } = req.query;
  let sql = `SELECT d.*, u.username as author_name, (SELECT COUNT(*) FROM discussion_comments WHERE discussion_id = d.id) as comment_count
    FROM discussions d JOIN users u ON d.author_id = u.id WHERE d.repo_id = ?`;
  const params = [repo.id];
  if (category) { sql += ' AND d.category = ?'; params.push(category); }
  sql += ' ORDER BY d.is_pinned DESC, d.created_at DESC';
  const discussions = db.all(sql, ...params);
  res.json({ discussions });
});

router.get('/:owner/:name/discussions/:id', (req, res) => {
  const discussion = db.get(
    `SELECT d.*, u.username as author_name FROM discussions d JOIN users u ON d.author_id = u.id WHERE d.id = ?`,
    parseInt(req.params.id)
  );
  if (!discussion) return res.status(404).json({ error: 'Discussion not found' });
  const comments = db.all(
    `SELECT dc.*, u.username as author_name FROM discussion_comments dc JOIN users u ON dc.author_id = u.id
    WHERE dc.discussion_id = ? ORDER BY dc.created_at`, discussion.id
  );
  res.json({ discussion, comments });
});

router.post('/:owner/:name/discussions', authenticate, (req, res) => {
  const repo = db.get('SELECT id FROM repos r JOIN users u ON r.owner_id = u.id WHERE u.username = ? AND r.name = ?', req.params.owner, req.params.name);
  if (!repo) return res.status(404).json({ error: 'Repo not found' });
  const { title, body, category } = req.body;
  if (!title) return res.status(400).json({ error: 'Title required' });
  const result = db.run('INSERT INTO discussions (repo_id, author_id, title, body, category) VALUES (?, ?, ?, ?, ?)',
    repo.id, req.user.id, title, body || '', category || 'general');
  const discussion = db.get('SELECT d.*, u.username as author_name FROM discussions d JOIN users u ON d.author_id = u.id WHERE d.id = ?', result.lastInsertRowid);
  res.status(201).json({ discussion });
});

router.post('/:owner/:name/discussions/:id/comments', authenticate, (req, res) => {
  const { body, parent_id } = req.body;
  if (!body) return res.status(400).json({ error: 'Body required' });
  const result = db.run('INSERT INTO discussion_comments (discussion_id, author_id, body, parent_id) VALUES (?, ?, ?, ?)',
    parseInt(req.params.id), req.user.id, body, parent_id || null);
  const comment = db.get('SELECT dc.*, u.username as author_name FROM discussion_comments dc JOIN users u ON dc.author_id = u.id WHERE dc.id = ?', result.lastInsertRowid);
  res.status(201).json({ comment });
});

router.patch('/:owner/:name/discussions/:id', authenticate, (req, res) => {
  const d = db.get('SELECT * FROM discussions WHERE id = ?', parseInt(req.params.id));
  if (!d) return res.status(404).json({ error: 'Not found' });
  if (req.body.is_pinned !== undefined) db.run('UPDATE discussions SET is_pinned = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?', req.body.is_pinned ? 1 : 0, d.id);
  if (req.body.title) db.run('UPDATE discussions SET title = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?', req.body.title, d.id);
  const updated = db.get('SELECT d.*, u.username as author_name FROM discussions d JOIN users u ON d.author_id = u.id WHERE d.id = ?', d.id);
  res.json({ discussion: updated });
});

module.exports = router;
