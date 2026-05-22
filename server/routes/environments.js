const express = require('express');
const db = require('../db');
const { authenticate } = require('../middleware/auth');

const router = express.Router();

router.get('/:owner/:name/environments', (req, res) => {
  const repo = db.get('SELECT id FROM repos r JOIN users u ON r.owner_id = u.id WHERE u.username = ? AND r.name = ?', req.params.owner, req.params.name);
  if (!repo) return res.status(404).json({ error: 'Repo not found' });
  const environments = db.all('SELECT * FROM environments WHERE repo_id = ? ORDER BY name', repo.id);
  res.json({ environments });
});

router.post('/:owner/:name/environments', authenticate, (req, res) => {
  const repo = db.get('SELECT id FROM repos r JOIN users u ON r.owner_id = u.id WHERE u.username = ? AND r.name = ?', req.params.owner, req.params.name);
  if (!repo) return res.status(404).json({ error: 'Repo not found' });
  const { name, wait_timer, required_reviewers, deployment_branch } = req.body;
  if (!name) return res.status(400).json({ error: 'Name required' });
  try {
    const result = db.run('INSERT INTO environments (repo_id, name, wait_timer, required_reviewers, deployment_branch) VALUES (?, ?, ?, ?, ?)',
      repo.id, name, wait_timer || 0, required_reviewers || 0, deployment_branch || '*');
    const env = db.get('SELECT * FROM environments WHERE id = ?', result.lastInsertRowid);
    res.status(201).json({ environment: env });
  } catch { res.status(400).json({ error: 'Environment already exists' }); }
});

router.put('/:owner/:name/environments/:id', authenticate, (req, res) => {
  const { wait_timer, required_reviewers, deployment_branch } = req.body;
  db.run('UPDATE environments SET wait_timer = ?, required_reviewers = ?, deployment_branch = ? WHERE id = ?',
    wait_timer || 0, required_reviewers || 0, deployment_branch || '*', parseInt(req.params.id));
  const env = db.get('SELECT * FROM environments WHERE id = ?', parseInt(req.params.id));
  res.json({ environment: env });
});

router.delete('/:owner/:name/environments/:id', authenticate, (req, res) => {
  db.run('DELETE FROM environments WHERE id = ?', parseInt(req.params.id));
  res.json({ message: 'Environment deleted' });
});

module.exports = router;
