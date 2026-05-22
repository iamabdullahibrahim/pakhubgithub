const express = require('express');
const db = require('../db');
const { authenticate } = require('../middleware/auth');

const router = express.Router();

router.post('/:owner/:name/status', authenticate, (req, res) => {
  const repo = db.get('SELECT id FROM repos r JOIN users u ON r.owner_id = u.id WHERE u.username = ? AND r.name = ?', req.params.owner, req.params.name);
  if (!repo) return res.status(404).json({ error: 'Repo not found' });
  const { commit_sha, context, state, description, target_url } = req.body;
  if (!commit_sha || !context || !state) return res.status(400).json({ error: 'sha, context, state required' });
  const existing = db.get('SELECT id FROM commit_statuses WHERE repo_id = ? AND commit_sha = ? AND context = ?', repo.id, commit_sha, context);
  if (existing) {
    db.run('UPDATE commit_statuses SET state = ?, description = ?, target_url = ? WHERE id = ?', state, description || '', target_url || '', existing.id);
  } else {
    db.run('INSERT INTO commit_statuses (repo_id, commit_sha, context, state, description, target_url) VALUES (?, ?, ?, ?, ?, ?)',
      repo.id, commit_sha, context, state, description || '', target_url || '');
  }
  const status = db.get('SELECT * FROM commit_statuses WHERE repo_id = ? AND commit_sha = ? AND context = ?', repo.id, commit_sha, context);
  res.json({ status });
});

router.get('/:owner/:name/status/:commitSha', (req, res) => {
  const repo = db.get('SELECT id FROM repos r JOIN users u ON r.owner_id = u.id WHERE u.username = ? AND r.name = ?', req.params.owner, req.params.name);
  if (!repo) return res.status(404).json({ error: 'Repo not found' });
  const statuses = db.all('SELECT * FROM commit_statuses WHERE repo_id = ? AND commit_sha = ? ORDER BY created_at', repo.id, req.params.commitSha);
  res.json({ statuses });
});

module.exports = router;
