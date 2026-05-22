const express = require('express');
const db = require('../db');
const { authenticate } = require('../middleware/auth');

const router = express.Router();

router.get('/:owner/:name/milestones', (req, res) => {
  const repo = db.get('SELECT id FROM repos r JOIN users u ON r.owner_id = u.id WHERE u.username = ? AND r.name = ?', req.params.owner, req.params.name);
  if (!repo) return res.status(404).json({ error: 'Repo not found' });
  const state = req.query.state || 'open';
  const milestones = db.all(
    `SELECT m.*, (SELECT COUNT(*) FROM issues WHERE repo_id = ? AND milestones = m.id) as open_issues,
     (SELECT COUNT(*) FROM issues WHERE repo_id = ? AND milestones = m.id AND is_open = 0) as closed_issues
     FROM milestones m WHERE m.repo_id = ? AND m.is_open = ? ORDER BY m.due_date ASC`,
    repo.id, repo.id, repo.id, state === 'open' ? 1 : 0
  );
  res.json({ milestones });
});

router.post('/:owner/:name/milestones', authenticate, (req, res) => {
  const repo = db.get('SELECT * FROM repos r JOIN users u ON r.owner_id = u.id WHERE u.username = ? AND r.name = ?', req.params.owner, req.params.name);
  if (!repo) return res.status(404).json({ error: 'Repo not found' });
  if (repo.owner_id !== req.user.id) return res.status(403).json({ error: 'Not authorized' });
  const { title, description, due_date } = req.body;
  if (!title) return res.status(400).json({ error: 'Title required' });
  const result = db.run('INSERT INTO milestones (repo_id, title, description, due_date) VALUES (?, ?, ?, ?)', repo.id, title, description || '', due_date || null);
  const milestone = db.get('SELECT * FROM milestones WHERE id = ?', result.lastInsertRowid);
  res.status(201).json({ milestone });
});

router.patch('/:owner/:name/milestones/:id', authenticate, (req, res) => {
  const repo = db.get('SELECT * FROM repos r JOIN users u ON r.owner_id = u.id WHERE u.username = ? AND r.name = ?', req.params.owner, req.params.name);
  if (!repo) return res.status(404).json({ error: 'Repo not found' });
  const m = db.get('SELECT * FROM milestones WHERE id = ? AND repo_id = ?', parseInt(req.params.id), repo.id);
  if (!m) return res.status(404).json({ error: 'Milestone not found' });
  if (req.body.is_open !== undefined) db.run('UPDATE milestones SET is_open = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?', req.body.is_open ? 1 : 0, m.id);
  if (req.body.title) db.run('UPDATE milestones SET title = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?', req.body.title, m.id);
  if (req.body.description !== undefined) db.run('UPDATE milestones SET description = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?', req.body.description, m.id);
  if (req.body.due_date !== undefined) db.run('UPDATE milestones SET due_date = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?', req.body.due_date, m.id);
  const updated = db.get('SELECT * FROM milestones WHERE id = ?', m.id);
  res.json({ milestone: updated });
});

router.delete('/:owner/:name/milestones/:id', authenticate, (req, res) => {
  const repo = db.get('SELECT * FROM repos r JOIN users u ON r.owner_id = u.id WHERE u.username = ? AND r.name = ?', req.params.owner, req.params.name);
  if (!repo) return res.status(404).json({ error: 'Repo not found' });
  db.run('DELETE FROM milestones WHERE id = ? AND repo_id = ?', parseInt(req.params.id), repo.id);
  res.json({ message: 'Deleted' });
});

module.exports = router;
