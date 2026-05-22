const express = require('express');
const db = require('../db');
const { authenticate } = require('../middleware/auth');

const router = express.Router();

router.get('/:owner/:name/labels', (req, res) => {
  const repo = db.get('SELECT id FROM repos r JOIN users u ON r.owner_id = u.id WHERE u.username = ? AND r.name = ?', req.params.owner, req.params.name);
  if (!repo) return res.status(404).json({ error: 'Repo not found' });
  const labels = db.all('SELECT * FROM labels WHERE repo_id = ? ORDER BY name', repo.id);
  res.json({ labels });
});

router.post('/:owner/:name/labels', authenticate, (req, res) => {
  const repo = db.get('SELECT * FROM repos r JOIN users u ON r.owner_id = u.id WHERE u.username = ? AND r.name = ?', req.params.owner, req.params.name);
  if (!repo) return res.status(404).json({ error: 'Repo not found' });
  if (repo.owner_id !== req.user.id) return res.status(403).json({ error: 'Not authorized' });
  const { name, color, description } = req.body;
  if (!name) return res.status(400).json({ error: 'Name required' });
  try {
    const result = db.run('INSERT INTO labels (repo_id, name, color, description) VALUES (?, ?, ?, ?)', repo.id, name, color || '#0366d6', description || '');
    const label = db.get('SELECT * FROM labels WHERE id = ?', result.lastInsertRowid);
    res.status(201).json({ label });
  } catch { res.status(400).json({ error: 'Label name already exists' }); }
});

router.patch('/:owner/:name/labels/:id', authenticate, (req, res) => {
  const repo = db.get('SELECT * FROM repos r JOIN users u ON r.owner_id = u.id WHERE u.username = ? AND r.name = ?', req.params.owner, req.params.name);
  if (!repo) return res.status(404).json({ error: 'Repo not found' });
  if (repo.owner_id !== req.user.id) return res.status(403).json({ error: 'Not authorized' });
  const label = db.get('SELECT * FROM labels WHERE id = ? AND repo_id = ?', parseInt(req.params.id), repo.id);
  if (!label) return res.status(404).json({ error: 'Label not found' });
  const { name, color, description } = req.body;
  db.run('UPDATE labels SET name = ?, color = ?, description = ? WHERE id = ?', name || label.name, color || label.color, description !== undefined ? description : label.description, label.id);
  const updated = db.get('SELECT * FROM labels WHERE id = ?', label.id);
  res.json({ label: updated });
});

router.delete('/:owner/:name/labels/:id', authenticate, (req, res) => {
  const repo = db.get('SELECT * FROM repos r JOIN users u ON r.owner_id = u.id WHERE u.username = ? AND r.name = ?', req.params.owner, req.params.name);
  if (!repo) return res.status(404).json({ error: 'Repo not found' });
  if (repo.owner_id !== req.user.id) return res.status(403).json({ error: 'Not authorized' });
  db.run('DELETE FROM labels WHERE id = ? AND repo_id = ?', parseInt(req.params.id), repo.id);
  res.json({ message: 'Deleted' });
});

module.exports = router;
