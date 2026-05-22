const express = require('express');
const db = require('../db');
const { authenticate } = require('../middleware/auth');

const router = express.Router();

router.get('/:owner/:name/branch-protection/:branch', (req, res) => {
  const repo = db.get('SELECT id FROM repos r JOIN users u ON r.owner_id = u.id WHERE u.username = ? AND r.name = ?', req.params.owner, req.params.name);
  if (!repo) return res.status(404).json({ error: 'Repo not found' });
  const protection = db.get('SELECT * FROM branch_protection WHERE repo_id = ? AND branch = ?', repo.id, req.params.branch);
  if (!protection) return res.json({ protection: null });
  res.json({ protection });
});

router.put('/:owner/:name/branch-protection/:branch', authenticate, (req, res) => {
  const repo = db.get('SELECT * FROM repos r JOIN users u ON r.owner_id = u.id WHERE u.username = ? AND r.name = ?', req.params.owner, req.params.name);
  if (!repo) return res.status(404).json({ error: 'Repo not found' });
  if (repo.owner_id !== req.user.id) return res.status(403).json({ error: 'Not authorized' });
  const { required_reviews, dismiss_stale_reviews, require_code_owner_review, enforce_admins } = req.body;
  const existing = db.get('SELECT id FROM branch_protection WHERE repo_id = ? AND branch = ?', repo.id, req.params.branch);
  if (existing) {
    db.run('UPDATE branch_protection SET required_reviews=?, dismiss_stale_reviews=?, require_code_owner_review=?, enforce_admins=? WHERE id=?',
      required_reviews || 0, dismiss_stale_reviews ? 1 : 0, require_code_owner_review ? 1 : 0, enforce_admins ? 1 : 0, existing.id);
  } else {
    db.run('INSERT INTO branch_protection (repo_id, branch, required_reviews, dismiss_stale_reviews, require_code_owner_review, enforce_admins) VALUES (?, ?, ?, ?, ?, ?)',
      repo.id, req.params.branch, required_reviews || 0, dismiss_stale_reviews ? 1 : 0, require_code_owner_review ? 1 : 0, enforce_admins ? 1 : 0);
  }
  const protection = db.get('SELECT * FROM branch_protection WHERE repo_id = ? AND branch = ?', repo.id, req.params.branch);
  res.json({ protection });
});

router.delete('/:owner/:name/branch-protection/:branch', authenticate, (req, res) => {
  db.run('DELETE FROM branch_protection WHERE repo_id = ? AND branch = ?',
    db.get('SELECT id FROM repos r JOIN users u ON r.owner_id = u.id WHERE u.username = ? AND r.name = ?', req.params.owner, req.params.name).id,
    req.params.branch);
  res.json({ message: 'Protection removed' });
});

module.exports = router;
