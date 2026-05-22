const express = require('express');
const db = require('../db');
const { authenticate } = require('../middleware/auth');

const router = express.Router();

router.get('/:owner/:name/releases', (req, res) => {
  const repo = db.get('SELECT id FROM repos r JOIN users u ON r.owner_id = u.id WHERE u.username = ? AND r.name = ?', req.params.owner, req.params.name);
  if (!repo) return res.status(404).json({ error: 'Repo not found' });
  const releases = db.all('SELECT r.*, u.username as author_name FROM releases r JOIN users u ON r.author_id = u.id WHERE r.repo_id = ? ORDER BY r.created_at DESC', repo.id);
  res.json({ releases });
});

router.post('/:owner/:name/releases', authenticate, (req, res) => {
  const repo = db.get('SELECT * FROM repos r JOIN users u ON r.owner_id = u.id WHERE u.username = ? AND r.name = ?', req.params.owner, req.params.name);
  if (!repo) return res.status(404).json({ error: 'Repo not found' });
  if (repo.owner_id !== req.user.id) return res.status(403).json({ error: 'Not authorized' });
  const { tag, title, body, is_draft, is_prerelease } = req.body;
  if (!tag || !title) return res.status(400).json({ error: 'Tag and title required' });
  const result = db.run('INSERT INTO releases (repo_id, tag, title, body, is_draft, is_prerelease, author_id) VALUES (?, ?, ?, ?, ?, ?, ?)',
    repo.id, tag, title, body || '', is_draft ? 1 : 0, is_prerelease ? 1 : 0, req.user.id);
  const release = db.get('SELECT r.*, u.username as author_name FROM releases r JOIN users u ON r.author_id = u.id WHERE r.id = ?', result.lastInsertRowid);
  res.status(201).json({ release });
});

router.patch('/:owner/:name/releases/:id', authenticate, (req, res) => {
  const repo = db.get('SELECT * FROM repos r JOIN users u ON r.owner_id = u.id WHERE u.username = ? AND r.name = ?', req.params.owner, req.params.name);
  if (!repo) return res.status(404).json({ error: 'Repo not found' });
  const rel = db.get('SELECT * FROM releases WHERE id = ? AND repo_id = ?', parseInt(req.params.id), repo.id);
  if (!rel) return res.status(404).json({ error: 'Release not found' });
  const { tag, title, body, is_draft, is_prerelease } = req.body;
  db.run('UPDATE releases SET tag=?, title=?, body=?, is_draft=?, is_prerelease=? WHERE id=?',
    tag || rel.tag, title || rel.title, body !== undefined ? body : rel.body,
    is_draft !== undefined ? (is_draft ? 1 : 0) : rel.is_draft,
    is_prerelease !== undefined ? (is_prerelease ? 1 : 0) : rel.is_prerelease, rel.id);
  const updated = db.get('SELECT r.*, u.username as author_name FROM releases r JOIN users u ON r.author_id = u.id WHERE r.id = ?', rel.id);
  res.json({ release: updated });
});

router.delete('/:owner/:name/releases/:id', authenticate, (req, res) => {
  const repo = db.get('SELECT * FROM repos r JOIN users u ON r.owner_id = u.id WHERE u.username = ? AND r.name = ?', req.params.owner, req.params.name);
  if (!repo) return res.status(404).json({ error: 'Repo not found' });
  db.run('DELETE FROM releases WHERE id = ? AND repo_id = ?', parseInt(req.params.id), repo.id);
  res.json({ message: 'Deleted' });
});

module.exports = router;
