const express = require('express');
const db = require('../db');
const { authenticate } = require('../middleware/auth');

const router = express.Router();

router.get('/:owner/:name/rulesets', (req, res) => {
  const repo = db.get('SELECT id FROM repos r JOIN users u ON r.owner_id = u.id WHERE u.username = ? AND r.name = ?', req.params.owner, req.params.name);
  if (!repo) return res.status(404).json({ error: 'Repo not found' });
  const rulesets = db.all('SELECT * FROM repo_rulesets WHERE repo_id = ? ORDER BY name', repo.id);
  res.json({ rulesets });
});

router.post('/:owner/:name/rulesets', authenticate, (req, res) => {
  const repo = db.get('SELECT * FROM repos r JOIN users u ON r.owner_id = u.id WHERE u.username = ? AND r.name = ?', req.params.owner, req.params.name);
  if (!repo) return res.status(404).json({ error: 'Repo not found' });
  if (repo.owner_id !== req.user.id) return res.status(403).json({ error: 'Not authorized' });
  const { name, target, rules, enforcement, bypass_mode } = req.body;
  if (!name) return res.status(400).json({ error: 'Name required' });
  try {
    const result = db.run('INSERT INTO repo_rulesets (repo_id, name, target, rules, enforcement, bypass_mode) VALUES (?, ?, ?, ?, ?, ?)',
      repo.id, name, target || 'branch', JSON.stringify(rules || {}), enforcement || 'active', bypass_mode || 'none');
    const ruleset = db.get('SELECT * FROM repo_rulesets WHERE id = ?', result.lastInsertRowid);
    res.status(201).json({ ruleset });
  } catch { res.status(400).json({ error: 'Error creating ruleset' }); }
});

router.put('/:owner/:name/rulesets/:id', authenticate, (req, res) => {
  const { name, rules, enforcement, bypass_mode } = req.body;
  const sets = []; const params = [];
  if (name !== undefined) { sets.push('name = ?'); params.push(name); }
  if (rules !== undefined) { sets.push('rules = ?'); params.push(JSON.stringify(rules)); }
  if (enforcement !== undefined) { sets.push('enforcement = ?'); params.push(enforcement); }
  if (bypass_mode !== undefined) { sets.push('bypass_mode = ?'); params.push(bypass_mode); }
  sets.push('updated_at = CURRENT_TIMESTAMP');
  params.push(parseInt(req.params.id));
  db.run(`UPDATE repo_rulesets SET ${sets.join(', ')} WHERE id = ?`, ...params);
  const ruleset = db.get('SELECT * FROM repo_rulesets WHERE id = ?', parseInt(req.params.id));
  res.json({ ruleset });
});

router.delete('/:owner/:name/rulesets/:id', authenticate, (req, res) => {
  db.run('DELETE FROM repo_rulesets WHERE id = ?', parseInt(req.params.id));
  res.json({ message: 'Ruleset deleted' });
});

module.exports = router;
