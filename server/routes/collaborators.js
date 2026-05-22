const express = require('express');
const db = require('../db');
const { authenticate } = require('../middleware/auth');

const router = express.Router();

router.get('/:owner/:name/collaborators', (req, res) => {
  const repo = db.get('SELECT id FROM repos r JOIN users u ON r.owner_id = u.id WHERE u.username = ? AND r.name = ?', req.params.owner, req.params.name);
  if (!repo) return res.status(404).json({ error: 'Repo not found' });
  const collaborators = db.all('SELECT rc.*, u.username, u.avatar_url FROM repo_collaborators rc JOIN users u ON rc.user_id = u.id WHERE rc.repo_id = ? ORDER BY rc.permission, u.username', repo.id);
  res.json({ collaborators });
});

router.post('/:owner/:name/collaborators', authenticate, (req, res) => {
  const repo = db.get('SELECT * FROM repos r JOIN users u ON r.owner_id = u.id WHERE u.username = ? AND r.name = ?', req.params.owner, req.params.name);
  if (!repo) return res.status(404).json({ error: 'Repo not found' });
  if (repo.owner_id !== req.user.id) return res.status(403).json({ error: 'Not authorized' });
  const { username, permission } = req.body;
  const target = db.get('SELECT id FROM users WHERE username = ?', username);
  if (!target) return res.status(404).json({ error: 'User not found' });
  try {
    db.run('INSERT OR IGNORE INTO repo_collaborators (repo_id, user_id, permission) VALUES (?, ?, ?)', repo.id, target.id, permission || 'read');
    const collab = db.get('SELECT rc.*, u.username, u.avatar_url FROM repo_collaborators rc JOIN users u ON rc.user_id = u.id WHERE rc.repo_id = ? AND rc.user_id = ?', repo.id, target.id);
    res.status(201).json({ collaborator: collab });
  } catch { res.status(400).json({ error: 'Already a collaborator' }); }
});

router.patch('/:owner/:name/collaborators/:userId', authenticate, (req, res) => {
  const repo = db.get('SELECT * FROM repos r JOIN users u ON r.owner_id = u.id WHERE u.username = ? AND r.name = ?', req.params.owner, req.params.name);
  if (!repo || repo.owner_id !== req.user.id) return res.status(403).json({ error: 'Not authorized' });
  const { permission } = req.body;
  db.run('UPDATE repo_collaborators SET permission = ? WHERE repo_id = ? AND user_id = ?', permission || 'read', repo.id, parseInt(req.params.userId));
  const collab = db.get('SELECT rc.*, u.username FROM repo_collaborators rc JOIN users u ON rc.user_id = u.id WHERE rc.repo_id = ? AND rc.user_id = ?', repo.id, parseInt(req.params.userId));
  res.json({ collaborator: collab });
});

router.delete('/:owner/:name/collaborators/:userId', authenticate, (req, res) => {
  const repo = db.get('SELECT id FROM repos r JOIN users u ON r.owner_id = u.id WHERE u.username = ? AND r.name = ?', req.params.owner, req.params.name);
  if (!repo) return res.status(404).json({ error: 'Repo not found' });
  db.run('DELETE FROM repo_collaborators WHERE repo_id = ? AND user_id = ?', repo.id, parseInt(req.params.userId));
  res.json({ message: 'Removed' });
});

module.exports = router;
