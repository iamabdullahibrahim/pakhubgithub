const express = require('express');
const db = require('../db');
const { authenticate } = require('../middleware/auth');

const router = express.Router();

router.get('/:owner/:name/security-advisories', (req, res) => {
  const repo = db.get('SELECT id FROM repos r JOIN users u ON r.owner_id = u.id WHERE u.username = ? AND r.name = ?', req.params.owner, req.params.name);
  if (!repo) return res.status(404).json({ error: 'Repo not found' });
  const advisories = db.all('SELECT sa.*, u.username as author_name FROM security_advisories sa JOIN users u ON sa.author_id = u.id WHERE sa.repo_id = ? ORDER BY sa.created_at DESC', repo.id);
  res.json({ advisories });
});

router.post('/:owner/:name/security-advisories', authenticate, (req, res) => {
  const repo = db.get('SELECT id FROM repos r JOIN users u ON r.owner_id = u.id WHERE u.username = ? AND r.name = ?', req.params.owner, req.params.name);
  if (!repo) return res.status(404).json({ error: 'Repo not found' });
  const { title, description, severity, package_name, vulnerable_version_range, patched_version, cve_id } = req.body;
  if (!title) return res.status(400).json({ error: 'Title required' });
  const result = db.run('INSERT INTO security_advisories (repo_id, author_id, title, description, severity, package_name, vulnerable_version_range, patched_version, cve_id) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)',
    repo.id, req.user.id, title, description || '', severity || 'moderate', package_name || '', vulnerable_version_range || '', patched_version || '', cve_id || '');
  const advisory = db.get('SELECT * FROM security_advisories WHERE id = ?', result.lastInsertRowid);
  res.status(201).json({ advisory });
});

router.patch('/:owner/:name/security-advisories/:id', authenticate, (req, res) => {
  const { state, description, severity, patched_version } = req.body;
  const sets = []; const params = [];
  if (state !== undefined) { sets.push('state = ?'); params.push(state); if (state === 'published') params.push(new Date().toISOString()); sets.push('published_at = ?'); }
  if (description !== undefined) { sets.push('description = ?'); params.push(description); }
  if (severity !== undefined) { sets.push('severity = ?'); params.push(severity); }
  if (patched_version !== undefined) { sets.push('patched_version = ?'); params.push(patched_version); }
  sets.push('updated_at = CURRENT_TIMESTAMP');
  params.push(parseInt(req.params.id));
  db.run(`UPDATE security_advisories SET ${sets.join(', ')} WHERE id = ?`, ...params);
  const advisory = db.get('SELECT * FROM security_advisories WHERE id = ?', parseInt(req.params.id));
  res.json({ advisory });
});

module.exports = router;
