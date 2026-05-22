const express = require('express');
const db = require('../db');
const { authenticate } = require('../middleware/auth');

const router = express.Router();

router.get('/:owner/:name/branches', (req, res) => {
  const repo = db.get('SELECT id, default_branch FROM repos r JOIN users u ON r.owner_id = u.id WHERE u.username = ? AND r.name = ?', req.params.owner, req.params.name);
  if (!repo) return res.status(404).json({ error: 'Repo not found' });
  let branches = db.all('SELECT * FROM branches WHERE repo_id = ? ORDER BY created_at DESC', repo.id);
  if (branches.length === 0) {
    db.run('INSERT OR IGNORE INTO branches (repo_id, name) VALUES (?, ?)', repo.id, repo.default_branch || 'main');
    branches = db.all('SELECT * FROM branches WHERE repo_id = ? ORDER BY created_at DESC', repo.id);
  }
  const defaultBranch = repo.default_branch || 'main';
  res.json({ branches, defaultBranch });
});

router.post('/:owner/:name/branches', authenticate, (req, res) => {
  const repo = db.get('SELECT * FROM repos r JOIN users u ON r.owner_id = u.id WHERE u.username = ? AND r.name = ?', req.params.owner, req.params.name);
  if (!repo) return res.status(404).json({ error: 'Repo not found' });
  const { name } = req.body;
  if (!name) return res.status(400).json({ error: 'Branch name required' });
  try {
    db.run('INSERT INTO branches (repo_id, name) VALUES (?, ?)', repo.id, name);
    const branch = db.get('SELECT * FROM branches WHERE repo_id = ? AND name = ?', repo.id, name);
    res.status(201).json({ branch });
  } catch { res.status(400).json({ error: 'Branch already exists' }); }
});

router.delete('/:owner/:name/branches/:branchName', authenticate, (req, res) => {
  const repo = db.get('SELECT * FROM repos r JOIN users u ON r.owner_id = u.id WHERE u.username = ? AND r.name = ?', req.params.owner, req.params.name);
  if (!repo) return res.status(404).json({ error: 'Repo not found' });
  const defaultBranch = repo.default_branch || 'main';
  if (req.params.branchName === defaultBranch) return res.status(400).json({ error: 'Cannot delete default branch' });
  db.run('DELETE FROM branches WHERE repo_id = ? AND name = ?', repo.id, req.params.branchName);
  res.json({ message: 'Deleted' });
});

module.exports = router;
