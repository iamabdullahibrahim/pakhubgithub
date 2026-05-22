const express = require('express');
const db = require('../db');
const { authenticate } = require('../middleware/auth');

const router = express.Router();

router.get('/:owner/:name/actions/secrets', (req, res) => {
  const repo = db.get('SELECT id FROM repos r JOIN users u ON r.owner_id = u.id WHERE u.username = ? AND r.name = ?', req.params.owner, req.params.name);
  if (!repo) return res.status(404).json({ error: 'Repo not found' });
  const secrets = db.all('SELECT id, name, created_at, updated_at FROM actions_secrets WHERE repo_id = ? ORDER BY name', repo.id);
  const variables = db.all('SELECT * FROM actions_variables WHERE repo_id = ? ORDER BY name', repo.id);
  res.json({ secrets, variables });
});

router.post('/:owner/:name/actions/secrets', authenticate, (req, res) => {
  const repo = db.get('SELECT id FROM repos r JOIN users u ON r.owner_id = u.id WHERE u.username = ? AND r.name = ?', req.params.owner, req.params.name);
  if (!repo) return res.status(404).json({ error: 'Repo not found' });
  const { name, value } = req.body;
  if (!name || !value) return res.status(400).json({ error: 'Name and value required' });
  try {
    db.run('INSERT OR REPLACE INTO actions_secrets (repo_id, name, value) VALUES (?, ?, ?)', repo.id, name.toUpperCase(), value);
    const secret = db.get('SELECT id, name, created_at, updated_at FROM actions_secrets WHERE repo_id = ? AND name = ?', repo.id, name.toUpperCase());
    res.status(201).json({ secret });
  } catch { res.status(400).json({ error: 'Error saving secret' }); }
});

router.delete('/:owner/:name/actions/secrets/:name', authenticate, (req, res) => {
  db.run('DELETE FROM actions_secrets WHERE repo_id = ? AND name = ?',
    db.get('SELECT id FROM repos r JOIN users u ON r.owner_id = u.id WHERE u.username = ? AND r.name = ?', req.params.owner, req.params.name).id,
    req.params.name.toUpperCase());
  res.json({ message: 'Deleted' });
});

router.post('/:owner/:name/actions/variables', authenticate, (req, res) => {
  const repo = db.get('SELECT id FROM repos r JOIN users u ON r.owner_id = u.id WHERE u.username = ? AND r.name = ?', req.params.owner, req.params.name);
  if (!repo) return res.status(404).json({ error: 'Repo not found' });
  const { name, value } = req.body;
  if (!name || !value) return res.status(400).json({ error: 'Name and value required' });
  try {
    db.run('INSERT OR REPLACE INTO actions_variables (repo_id, name, value) VALUES (?, ?, ?)', repo.id, name.toUpperCase(), value);
    const variable = db.get('SELECT * FROM actions_variables WHERE repo_id = ? AND name = ?', repo.id, name.toUpperCase());
    res.status(201).json({ variable });
  } catch { res.status(400).json({ error: 'Error saving variable' }); }
});

router.delete('/:owner/:name/actions/variables/:name', authenticate, (req, res) => {
  db.run('DELETE FROM actions_variables WHERE repo_id = ? AND name = ?',
    db.get('SELECT id FROM repos r JOIN users u ON r.owner_id = u.id WHERE u.username = ? AND r.name = ?', req.params.owner, req.params.name).id,
    req.params.name.toUpperCase());
  res.json({ message: 'Deleted' });
});

module.exports = router;
