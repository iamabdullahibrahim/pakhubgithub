const express = require('express');
const db = require('../db');

const router = express.Router();

router.get('/:owner/:name/search-advanced', (req, res) => {
  const repo = db.get('SELECT id FROM repos r JOIN users u ON r.owner_id = u.id WHERE u.username = ? AND r.name = ?', req.params.owner, req.params.name);
  if (!repo) return res.status(404).json({ error: 'Repo not found' });
  const { type, state, author, label, milestone, sort = 'created_at', order = 'desc' } = req.query;
  const allowedSort = { created_at: 'created_at', updated_at: 'updated_at', title: 'title' };

  if (type === 'issues' || !type) {
    let sql = `SELECT i.*, u.username as author_name, u.avatar_url as author_avatar FROM issues i JOIN users u ON i.author_id = u.id WHERE i.repo_id = ?`;
    const params = [repo.id];
    if (state !== undefined) { sql += ' AND i.is_open = ?'; params.push(state === 'open' ? 1 : 0); }
    if (author) { sql += ' AND i.author_id = (SELECT id FROM users WHERE username = ?)'; params.push(author); }
    if (label) { sql += ' AND i.labels LIKE ?'; params.push(`%${label}%`); }
    if (milestone) { sql += ' AND i.milestone_id = (SELECT id FROM milestones WHERE id = ?)'; params.push(parseInt(milestone)); }
    sql += ` ORDER BY i.${allowedSort[sort] || 'created_at'} ${order === 'asc' ? 'ASC' : 'DESC'}`;
    const issues = db.all(sql, ...params);
    return res.json({ results: issues, type: 'issues' });
  }

  if (type === 'pulls') {
    let sql = `SELECT p.*, u.username as author_name FROM pull_requests p JOIN users u ON p.author_id = u.id WHERE p.repo_id = ?`;
    const params = [repo.id];
    if (state !== undefined) { sql += ' AND p.is_open = ?'; params.push(state === 'open' ? 1 : 0); }
    if (author) { sql += ' AND p.author_id = (SELECT id FROM users WHERE username = ?)'; params.push(author); }
    sql += ` ORDER BY p.${allowedSort[sort] || 'created_at'} ${order === 'asc' ? 'ASC' : 'DESC'}`;
    const pulls = db.all(sql, ...params);
    return res.json({ results: pulls, type: 'pulls' });
  }

  res.json({ results: [], type });
});

module.exports = router;
