const express = require('express');
const db = require('../db');
const { authenticate, optionalAuth } = require('../middleware/auth');
const { dispatchWebhook } = require('../helpers/webhookDispatcher');

const router = express.Router();

router.get('/', (req, res) => {
  const { user, page = 1 } = req.query;
  const limit = 20;
  const offset = (parseInt(page) - 1) * limit;
  let gists;
  if (user) {
    gists = db.all(
      `SELECT g.*, u.username FROM gists g JOIN users u ON g.user_id = u.id
      WHERE u.username = ? AND g.is_public = 1 ORDER BY g.created_at DESC LIMIT ? OFFSET ?`,
      user, limit, offset
    );
  } else {
    gists = db.all(
      `SELECT g.*, u.username FROM gists g JOIN users u ON g.user_id = u.id
      WHERE g.is_public = 1 ORDER BY g.created_at DESC LIMIT ? OFFSET ?`, limit, offset
    );
  }
  res.json({ gists });
});

router.get('/:id', (req, res) => {
  const gist = db.get(
    `SELECT g.*, u.username FROM gists g JOIN users u ON g.user_id = u.id WHERE g.id = ?`,
    parseInt(req.params.id)
  );
  if (!gist) return res.status(404).json({ error: 'Gist not found' });
  const files = db.all('SELECT * FROM gist_files WHERE gist_id = ?', gist.id);
  res.json({ gist, files });
});

router.post('/', authenticate, (req, res) => {
  const { description, is_public, files } = req.body;
  if (!files || !files.length) return res.status(400).json({ error: 'At least one file required' });
  const gistResult = db.run('INSERT INTO gists (user_id, description, is_public) VALUES (?, ?, ?)',
    req.user.id, description || '', is_public !== undefined ? (is_public ? 1 : 0) : 1);
  for (const file of files) {
    db.run('INSERT INTO gist_files (gist_id, filename, language, content) VALUES (?, ?, ?, ?)',
      gistResult.lastInsertRowid, file.filename, file.language || '', file.content || '');
  }
  const gist = db.get('SELECT g.*, u.username FROM gists g JOIN users u ON g.user_id = u.id WHERE g.id = ?', gistResult.lastInsertRowid);
  const gistFiles = db.all('SELECT * FROM gist_files WHERE gist_id = ?', gist.id);
  res.status(201).json({ gist, files: gistFiles });
});

router.put('/:id', authenticate, (req, res) => {
  const gist = db.get('SELECT * FROM gists WHERE id = ?', parseInt(req.params.id));
  if (!gist) return res.status(404).json({ error: 'Gist not found' });
  if (gist.user_id !== req.user.id) return res.status(403).json({ error: 'Not authorized' });
  const { description, is_public, files } = req.body;
  if (description !== undefined) db.run('UPDATE gists SET description = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?', description, gist.id);
  if (is_public !== undefined) db.run('UPDATE gists SET is_public = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?', is_public ? 1 : 0, gist.id);
  if (files) {
    db.run('DELETE FROM gist_files WHERE gist_id = ?', gist.id);
    for (const file of files) {
      db.run('INSERT INTO gist_files (gist_id, filename, language, content) VALUES (?, ?, ?, ?)',
        gist.id, file.filename, file.language || '', file.content || '');
    }
  }
  const updated = db.get('SELECT g.*, u.username FROM gists g JOIN users u ON g.user_id = u.id WHERE g.id = ?', gist.id);
  const gistFiles = db.all('SELECT * FROM gist_files WHERE gist_id = ?', gist.id);
  res.json({ gist: updated, files: gistFiles });
});

router.delete('/:id', authenticate, (req, res) => {
  const gist = db.get('SELECT * FROM gists WHERE id = ?', parseInt(req.params.id));
  if (!gist) return res.status(404).json({ error: 'Gist not found' });
  if (gist.user_id !== req.user.id) return res.status(403).json({ error: 'Not authorized' });
  db.run('DELETE FROM gists WHERE id = ?', gist.id);
  res.json({ message: 'Gist deleted' });
});

router.get('/:id/star', authenticate, (req, res) => {
  const star = db.get('SELECT id FROM stars WHERE user_id = ? AND repo_id = ? AND repo_id < 0', req.user.id, -parseInt(req.params.id));
  res.json({ starred: !!star });
});

router.post('/:id/star', authenticate, (req, res) => {
  const gistId = parseInt(req.params.id);
  const existing = db.get('SELECT id FROM stars WHERE user_id = ? AND repo_id = ?', req.user.id, -gistId);
  if (existing) { db.run('DELETE FROM stars WHERE id = ?', existing.id); return res.json({ starred: false }); }
  db.run('INSERT INTO stars (user_id, repo_id) VALUES (?, ?)', req.user.id, -gistId);
  res.json({ starred: true });
});

module.exports = router;
