const express = require('express');
const db = require('../db');
const { authenticate } = require('../middleware/auth');
const { logActivity, createNotification } = require('../helpers/activityLogger');

const router = express.Router();

router.get('/:owner/:name/issues', (req, res) => {
  const repo = db.get('SELECT r.* FROM repos r JOIN users u ON r.owner_id = u.id WHERE u.username = ? AND r.name = ?', req.params.owner, req.params.name);
  if (!repo) return res.status(404).json({ error: 'Repository not found' });

  const state = req.query.state || 'open';
  const issues = db.all(
    `SELECT i.*, u.username as author_name, u.avatar_url as author_avatar
    FROM issues i JOIN users u ON i.author_id = u.id
    WHERE i.repo_id = ? AND i.is_open = ?
    ORDER BY i.created_at DESC`,
    repo.id, state === 'open' ? 1 : 0
  );

  res.json({ issues });
});

router.get('/:owner/:name/issues/:id', (req, res) => {
  const repo = db.get('SELECT r.* FROM repos r JOIN users u ON r.owner_id = u.id WHERE u.username = ? AND r.name = ?', req.params.owner, req.params.name);
  if (!repo) return res.status(404).json({ error: 'Repository not found' });

  const issue = db.get(
    `SELECT i.*, u.username as author_name, u.avatar_url as author_avatar
    FROM issues i JOIN users u ON i.author_id = u.id
    WHERE i.repo_id = ? AND i.id = ?`,
    repo.id, parseInt(req.params.id)
  );

  if (!issue) return res.status(404).json({ error: 'Issue not found' });
  res.json({ issue });
});

router.post('/:owner/:name/issues', authenticate, (req, res) => {
  const repo = db.get('SELECT r.* FROM repos r JOIN users u ON r.owner_id = u.id WHERE u.username = ? AND r.name = ?', req.params.owner, req.params.name);
  if (!repo) return res.status(404).json({ error: 'Repository not found' });

  const { title, body, labels } = req.body;
  if (!title) return res.status(400).json({ error: 'Title required' });

  const issueResult = db.run('INSERT INTO issues (repo_id, author_id, title, body, labels) VALUES (?, ?, ?, ?, ?)',
    repo.id, req.user.id, title, body || '', labels || '');

  const issue = db.get('SELECT i.*, u.username as author_name FROM issues i JOIN users u ON i.author_id = u.id WHERE i.id = ?', issueResult.lastInsertRowid);
  logActivity({ username: req.user.username, userId: req.user.id, type: 'open_issue', message: 'opened issue', repoName: repo.name, repoLink: `/${req.params.owner}/${repo.name}`, link: `/${req.params.owner}/${repo.name}/issues/${issue.id}` });
  res.status(201).json({ issue });
});

router.patch('/:owner/:name/issues/:id', authenticate, (req, res) => {
  const repo = db.get('SELECT r.* FROM repos r JOIN users u ON r.owner_id = u.id WHERE u.username = ? AND r.name = ?', req.params.owner, req.params.name);
  if (!repo) return res.status(404).json({ error: 'Repository not found' });

  const issue = db.get('SELECT * FROM issues WHERE repo_id = ? AND id = ?', repo.id, parseInt(req.params.id));
  if (!issue) return res.status(404).json({ error: 'Issue not found' });

  if (req.body.is_open !== undefined) {
    db.run('UPDATE issues SET is_open = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?', req.body.is_open ? 1 : 0, issue.id);
    if (!req.body.is_open) {
      logActivity({ username: req.user.username, userId: req.user.id, type: 'close_issue', message: 'closed issue', repoName: repo.name, repoLink: `/${req.params.owner}/${repo.name}` });
    }
  }
  if (req.body.title) {
    db.run('UPDATE issues SET title = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?', req.body.title, issue.id);
  }
  if (req.body.body !== undefined) {
    db.run('UPDATE issues SET body = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?', req.body.body, issue.id);
  }

  const updated = db.get('SELECT i.*, u.username as author_name FROM issues i JOIN users u ON i.author_id = u.id WHERE i.id = ?', issue.id);
  res.json({ issue: updated });
});

module.exports = router;
