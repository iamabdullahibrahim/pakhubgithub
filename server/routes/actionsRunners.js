const express = require('express');
const db = require('../db');
const { authenticate } = require('../middleware/auth');

const router = express.Router();

router.get('/:owner/:name/actions/runners', (req, res) => {
  const repo = db.get('SELECT id FROM repos r JOIN users u ON r.owner_id = u.id WHERE u.username = ? AND r.name = ?', req.params.owner, req.params.name);
  if (!repo) return res.status(404).json({ error: 'Repo not found' });
  const runners = db.all('SELECT * FROM actions_runners WHERE repo_id = ? ORDER BY name', repo.id);
  if (runners.length === 0) {
    db.run('INSERT INTO actions_runners (repo_id, name, os, status, labels) VALUES (?, ?, ?, ?, ?)', repo.id, 'pakhub-runner-1', 'ubuntu', 'online', 'ubuntu-latest,self-hosted');
    db.run('INSERT INTO actions_runners (repo_id, name, os, status, labels) VALUES (?, ?, ?, ?, ?)', repo.id, 'pakhub-runner-2', 'windows', 'offline', 'windows-latest,self-hosted');
    return res.json({ runners: db.all('SELECT * FROM actions_runners WHERE repo_id = ? ORDER BY name', repo.id) });
  }
  res.json({ runners });
});

router.post('/:owner/:name/actions/runners', authenticate, (req, res) => {
  const repo = db.get('SELECT id FROM repos r JOIN users u ON r.owner_id = u.id WHERE u.username = ? AND r.name = ?', req.params.owner, req.params.name);
  if (!repo) return res.status(404).json({ error: 'Repo not found' });
  const { name, os, labels } = req.body;
  if (!name) return res.status(400).json({ error: 'Name required' });
  const result = db.run('INSERT INTO actions_runners (repo_id, name, os, status, labels) VALUES (?, ?, ?, ?, ?)', repo.id, name, os || 'linux', 'offline', labels || '');
  const runner = db.get('SELECT * FROM actions_runners WHERE id = ?', result.lastInsertRowid);
  res.status(201).json({ runner });
});

router.delete('/:owner/:name/actions/runners/:id', authenticate, (req, res) => {
  db.run('DELETE FROM actions_runners WHERE id = ?', parseInt(req.params.id));
  res.json({ message: 'Runner removed' });
});

module.exports = router;
