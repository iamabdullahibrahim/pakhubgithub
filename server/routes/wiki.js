const express = require('express');
const db = require('../db');
const { authenticate } = require('../middleware/auth');

const router = express.Router();

router.get('/:owner/:name/wiki', (req, res) => {
  const repo = db.get('SELECT id FROM repos r JOIN users u ON r.owner_id = u.id WHERE u.username = ? AND r.name = ?', req.params.owner, req.params.name);
  if (!repo) return res.status(404).json({ error: 'Repo not found' });
  const slug = req.query.slug || 'home';
  const page = db.get('SELECT w.*, u.username as author_name FROM wiki_pages w JOIN users u ON w.author_id = u.id WHERE w.repo_id = ? AND w.slug = ?', repo.id, slug);
  if (!page) return res.json({ page: null, pages: db.all('SELECT id, title, slug FROM wiki_pages WHERE repo_id = ? ORDER BY title', repo.id) });
  const pages = db.all('SELECT id, title, slug FROM wiki_pages WHERE repo_id = ? ORDER BY title', repo.id);
  res.json({ page, pages });
});

router.post('/:owner/:name/wiki', authenticate, (req, res) => {
  const repo = db.get('SELECT * FROM repos r JOIN users u ON r.owner_id = u.id WHERE u.username = ? AND r.name = ?', req.params.owner, req.params.name);
  if (!repo) return res.status(404).json({ error: 'Repo not found' });
  const { title, content, slug } = req.body;
  if (!title) return res.status(400).json({ error: 'Title required' });
  const pageSlug = slug || title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
  const existing = db.get('SELECT id FROM wiki_pages WHERE repo_id = ? AND slug = ?', repo.id, pageSlug);
  if (existing) {
    db.run('UPDATE wiki_pages SET title = ?, content = ?, author_id = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?', title, content || '', req.user.id, existing.id);
    const page = db.get('SELECT w.*, u.username as author_name FROM wiki_pages w JOIN users u ON w.author_id = u.id WHERE w.id = ?', existing.id);
    return res.json({ page });
  }
  const result = db.run('INSERT INTO wiki_pages (repo_id, title, slug, content, author_id) VALUES (?, ?, ?, ?, ?)', repo.id, title, pageSlug, content || '', req.user.id);
  const page = db.get('SELECT w.*, u.username as author_name FROM wiki_pages w JOIN users u ON w.author_id = u.id WHERE w.id = ?', result.lastInsertRowid);
  res.status(201).json({ page });
});

router.delete('/:owner/:name/wiki/:slug', authenticate, (req, res) => {
  const repo = db.get('SELECT * FROM repos r JOIN users u ON r.owner_id = u.id WHERE u.username = ? AND r.name = ?', req.params.owner, req.params.name);
  if (!repo) return res.status(404).json({ error: 'Repo not found' });
  db.run('DELETE FROM wiki_pages WHERE repo_id = ? AND slug = ?', repo.id, req.params.slug);
  res.json({ message: 'Deleted' });
});

module.exports = router;
