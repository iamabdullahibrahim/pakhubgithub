const express = require('express');
const db = require('../db');
const { authenticate } = require('../middleware/auth');
const { dispatchWebhook } = require('../helpers/webhookDispatcher');

const router = express.Router();

router.get('/:owner/:name/templates', (req, res) => {
  const repo = db.get('SELECT id FROM repos r JOIN users u ON r.owner_id = u.id WHERE u.username = ? AND r.name = ?', req.params.owner, req.params.name);
  if (!repo) return res.status(404).json({ error: 'Repo not found' });
  const templates = db.all('SELECT * FROM repo_templates WHERE repo_id = ?', repo.id);
  res.json({ templates });
});

router.post('/:owner/:name/templates', authenticate, (req, res) => {
  const repo = db.get('SELECT * FROM repos r JOIN users u ON r.owner_id = u.id WHERE u.username = ? AND r.name = ?', req.params.owner, req.params.name);
  if (!repo) return res.status(404).json({ error: 'Repo not found' });
  const { template_type, filename, content } = req.body;
  if (!template_type || !filename) return res.status(400).json({ error: 'Type and filename required' });
  const existing = db.get('SELECT id FROM repo_templates WHERE repo_id = ? AND template_type = ?', repo.id, template_type);
  if (existing) {
    db.run('UPDATE repo_templates SET filename = ?, content = ? WHERE id = ?', filename, content || '', existing.id);
  } else {
    db.run('INSERT INTO repo_templates (repo_id, template_type, filename, content) VALUES (?, ?, ?, ?)', repo.id, template_type, filename, content || '');
  }
  const updated = db.get('SELECT * FROM repo_templates WHERE repo_id = ? AND template_type = ?', repo.id, template_type);
  res.json({ template: updated });
});

router.delete('/:owner/:name/templates/:id', authenticate, (req, res) => {
  db.run('DELETE FROM repo_templates WHERE id = ?', parseInt(req.params.id));
  res.json({ message: 'Deleted' });
});

module.exports = router;
