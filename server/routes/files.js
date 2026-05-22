const express = require('express');
const db = require('../db');
const { authenticate } = require('../middleware/auth');

const router = express.Router();

router.get('/:owner/:name/contents', (req, res) => {
  const repo = db.get('SELECT r.*, u.username as owner_name FROM repos r JOIN users u ON r.owner_id = u.id WHERE u.username = ? AND r.name = ?', req.params.owner, req.params.name);
  if (!repo) return res.status(404).json({ error: 'Repository not found' });

  const path = req.query.path || '';
  let files;

  if (path) {
    files = db.all(
      `SELECT * FROM repo_files WHERE repo_id = ? AND path LIKE ? AND path NOT LIKE ? ORDER BY is_dir DESC, path ASC`,
      repo.id, `${path}/%`, `${path}/%/%`
    );
    const file = db.get('SELECT * FROM repo_files WHERE repo_id = ? AND path = ?', repo.id, path);
    if (file && !file.is_dir) {
      return res.json({ file, files: [] });
    }
  } else {
    files = db.all(
      'SELECT * FROM repo_files WHERE repo_id = ? AND path NOT LIKE "%/%" ORDER BY is_dir DESC, path ASC',
      repo.id
    );
  }

  res.json({ files, path });
});

router.get('/:owner/:name/file', (req, res) => {
  const repo = db.get('SELECT r.*, u.username as owner_name FROM repos r JOIN users u ON r.owner_id = u.id WHERE u.username = ? AND r.name = ?', req.params.owner, req.params.name);
  if (!repo) return res.status(404).json({ error: 'Repository not found' });

  const filePath = req.query.path;
  if (!filePath) return res.status(400).json({ error: 'File path required' });

  const file = db.get('SELECT * FROM repo_files WHERE repo_id = ? AND path = ?', repo.id, filePath);
  if (!file) return res.status(404).json({ error: 'File not found' });

  res.json({ file });
});

router.put('/:owner/:name/contents', authenticate, (req, res) => {
  const repo = db.get('SELECT r.* FROM repos r JOIN users u ON r.owner_id = u.id WHERE u.username = ? AND r.name = ?', req.params.owner, req.params.name);
  if (!repo) return res.status(404).json({ error: 'Repository not found' });
  if (repo.owner_id !== req.user.id) return res.status(403).json({ error: 'Not authorized' });

  const { path, content, message } = req.body;
  if (!path || content === undefined) return res.status(400).json({ error: 'Path and content required' });

  const existing = db.get('SELECT id FROM repo_files WHERE repo_id = ? AND path = ?', repo.id, path);
  if (existing) {
    db.run('UPDATE repo_files SET content = ?, size = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?', content, content.length, existing.id);
  } else {
    db.run('INSERT INTO repo_files (repo_id, path, content, size) VALUES (?, ?, ?, ?)', repo.id, path, content, content.length);
  }

  db.run('UPDATE repos SET updated_at = CURRENT_TIMESTAMP WHERE id = ?', repo.id);
  res.json({ message: 'File saved' });
});

router.post('/:owner/:name/create-dir', authenticate, (req, res) => {
  const repo = db.get('SELECT r.* FROM repos r JOIN users u ON r.owner_id = u.id WHERE u.username = ? AND r.name = ?', req.params.owner, req.params.name);
  if (!repo) return res.status(404).json({ error: 'Repository not found' });
  if (repo.owner_id !== req.user.id) return res.status(403).json({ error: 'Not authorized' });

  const { path } = req.body;
  if (!path) return res.status(400).json({ error: 'Path required' });

  try {
    db.run('INSERT OR IGNORE INTO repo_files (repo_id, path, is_dir) VALUES (?, ?, 1)', repo.id, path);
    res.json({ message: 'Directory created' });
  } catch {
    res.status(400).json({ error: 'Failed to create directory' });
  }
});

router.delete('/:owner/:name/contents', authenticate, (req, res) => {
  const repo = db.get('SELECT r.* FROM repos r JOIN users u ON r.owner_id = u.id WHERE u.username = ? AND r.name = ?', req.params.owner, req.params.name);
  if (!repo) return res.status(404).json({ error: 'Repository not found' });
  if (repo.owner_id !== req.user.id) return res.status(403).json({ error: 'Not authorized' });

  const { path } = req.query;
  if (!path) return res.status(400).json({ error: 'Path required' });

  db.run("DELETE FROM repo_files WHERE repo_id = ? AND (path = ? OR path LIKE ? || '/%')", repo.id, path, path);
  db.run('UPDATE repos SET updated_at = CURRENT_TIMESTAMP WHERE id = ?', repo.id);
  res.json({ message: 'Deleted' });
});

module.exports = router;
