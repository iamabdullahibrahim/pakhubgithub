const express = require('express');
const db = require('../db');
const { authenticate } = require('../middleware/auth');

const router = express.Router();

router.get('/', (req, res) => {
  const orgs = db.all('SELECT * FROM organizations ORDER BY name');
  res.json({ organizations: orgs });
});

router.get('/:name', (req, res) => {
  const org = db.get('SELECT * FROM organizations WHERE name = ?', req.params.name);
  if (!org) return res.status(404).json({ error: 'Organization not found' });
  const members = db.all('SELECT u.id, u.username, u.avatar_url, om.role FROM org_members om JOIN users u ON om.user_id = u.id WHERE om.org_id = ?', org.id);
  const repos = db.all('SELECT r.*, u.username as owner_name FROM repos r JOIN users u ON r.owner_id = u.id WHERE r.owner_id IN (SELECT user_id FROM org_members WHERE org_id = ?) ORDER BY r.updated_at DESC', org.id);
  res.json({ organization: org, members, repos });
});

router.post('/', authenticate, (req, res) => {
  const { name, display_name, description } = req.body;
  if (!name) return res.status(400).json({ error: 'Name required' });
  try {
    const result = db.run('INSERT INTO organizations (name, display_name, description, owner_id) VALUES (?, ?, ?, ?)',
      name.toLowerCase(), display_name || name, description || '', req.user.id);
    db.run('INSERT INTO org_members (org_id, user_id, role) VALUES (?, ?, ?)', result.lastInsertRowid, req.user.id, 'admin');
    const org = db.get('SELECT * FROM organizations WHERE id = ?', result.lastInsertRowid);
    res.status(201).json({ organization: org });
  } catch { res.status(400).json({ error: 'Organization name already exists' }); }
});

router.post('/:name/members', authenticate, (req, res) => {
  const org = db.get('SELECT * FROM organizations WHERE name = ?', req.params.name);
  if (!org) return res.status(404).json({ error: 'Organization not found' });
  const membership = db.get('SELECT * FROM org_members WHERE org_id = ? AND user_id = ? AND role = ?', org.id, req.user.id, 'admin');
  if (!membership) return res.status(403).json({ error: 'Only admins can add members' });
  const { username, role } = req.body;
  const target = db.get('SELECT id FROM users WHERE username = ?', username);
  if (!target) return res.status(404).json({ error: 'User not found' });
  try { db.run('INSERT OR IGNORE INTO org_members (org_id, user_id, role) VALUES (?, ?, ?)', org.id, target.id, role || 'member'); res.json({ message: 'Member added' }); }
  catch { res.status(400).json({ error: 'Already a member' }); }
});

router.delete('/:name/members/:userId', authenticate, (req, res) => {
  const org = db.get('SELECT * FROM organizations WHERE name = ?', req.params.name);
  if (!org) return res.status(404).json({ error: 'Organization not found' });
  const membership = db.get('SELECT * FROM org_members WHERE org_id = ? AND user_id = ? AND role = ?', org.id, req.user.id, 'admin');
  if (!membership) return res.status(403).json({ error: 'Not authorized' });
  db.run('DELETE FROM org_members WHERE org_id = ? AND user_id = ?', org.id, parseInt(req.params.userId));
  res.json({ message: 'Member removed' });
});

module.exports = router;
