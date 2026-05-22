const express = require('express');
const db = require('../db');
const { authenticate } = require('../middleware/auth');
const { logActivity, createNotification } = require('../helpers/activityLogger');

const router = express.Router();

router.get('/:owner/:name/pulls', (req, res) => {
  const repo = db.get('SELECT r.* FROM repos r JOIN users u ON r.owner_id = u.id WHERE u.username = ? AND r.name = ?', req.params.owner, req.params.name);
  if (!repo) return res.status(404).json({ error: 'Repository not found' });

  const state = req.query.state || 'open';
  const pulls = db.all(
    `SELECT p.*, u.username as author_name, u.avatar_url as author_avatar
    FROM pull_requests p JOIN users u ON p.author_id = u.id
    WHERE p.repo_id = ? AND p.is_open = ? AND p.is_merged = 0
    ORDER BY p.created_at DESC`,
    repo.id, state === 'open' ? 1 : 0
  );

  res.json({ pulls });
});

router.get('/:owner/:name/pulls/:id', (req, res) => {
  const repo = db.get('SELECT r.* FROM repos r JOIN users u ON r.owner_id = u.id WHERE u.username = ? AND r.name = ?', req.params.owner, req.params.name);
  if (!repo) return res.status(404).json({ error: 'Repository not found' });

  const pull = db.get(
    `SELECT p.*, u.username as author_name, u.avatar_url as author_avatar
    FROM pull_requests p JOIN users u ON p.author_id = u.id
    WHERE p.repo_id = ? AND p.id = ?`,
    repo.id, parseInt(req.params.id)
  );

  if (!pull) return res.status(404).json({ error: 'Pull request not found' });
  res.json({ pull });
});

router.post('/:owner/:name/pulls', authenticate, (req, res) => {
  const repo = db.get('SELECT r.* FROM repos r JOIN users u ON r.owner_id = u.id WHERE u.username = ? AND r.name = ?', req.params.owner, req.params.name);
  if (!repo) return res.status(404).json({ error: 'Repository not found' });

  const { title, body, source_branch, target_branch } = req.body;
  if (!title || !source_branch) return res.status(400).json({ error: 'Title and source branch required' });

  const prResult = db.run('INSERT INTO pull_requests (repo_id, author_id, title, body, source_branch, target_branch) VALUES (?, ?, ?, ?, ?, ?)',
    repo.id, req.user.id, title, body || '', source_branch, target_branch || 'main');

  const pull = db.get('SELECT p.*, u.username as author_name FROM pull_requests p JOIN users u ON p.author_id = u.id WHERE p.id = ?', prResult.lastInsertRowid);
  logActivity({ username: req.user.username, userId: req.user.id, type: 'open_pr', message: 'opened PR', repoName: repo.name, repoLink: `/${req.params.owner}/${repo.name}`, link: `/${req.params.owner}/${repo.name}/pulls/${pull.id}` });
  res.status(201).json({ pull });
});

router.patch('/:owner/:name/pulls/:id', authenticate, (req, res) => {
  const repo = db.get('SELECT r.* FROM repos r JOIN users u ON r.owner_id = u.id WHERE u.username = ? AND r.name = ?', req.params.owner, req.params.name);
  if (!repo) return res.status(404).json({ error: 'Repository not found' });

  const pull = db.get('SELECT * FROM pull_requests WHERE repo_id = ? AND id = ?', repo.id, parseInt(req.params.id));
  if (!pull) return res.status(404).json({ error: 'Pull request not found' });

  if (req.body.is_open !== undefined) {
    db.run('UPDATE pull_requests SET is_open = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?', req.body.is_open ? 1 : 0, pull.id);
  }
  if (req.body.is_merged !== undefined) {
    db.run('UPDATE pull_requests SET is_merged = ?, is_open = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?',
      req.body.is_merged ? 1 : 0, req.body.is_merged ? 0 : pull.is_open, pull.id);
    if (req.body.is_merged) {
      logActivity({ username: req.user.username, userId: req.user.id, type: 'merge_pr', message: 'merged PR', repoName: repo.name, repoLink: `/${req.params.owner}/${repo.name}` });
      createNotification({ userId: pull.author_id, message: `${req.user.username} merged your PR "${pull.title}"`, icon: '🎉', link: `/${req.params.owner}/${repo.name}/pulls/${pull.id}` });
    }
  }
  if (req.body.title) {
    db.run('UPDATE pull_requests SET title = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?', req.body.title, pull.id);
  }

  const updated = db.get('SELECT p.*, u.username as author_name FROM pull_requests p JOIN users u ON p.author_id = u.id WHERE p.id = ?', pull.id);
  res.json({ pull: updated });
});

module.exports = router;
