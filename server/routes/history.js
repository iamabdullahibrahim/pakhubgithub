const express = require('express');
const db = require('../db');
const { authenticate } = require('../middleware/auth');

const router = express.Router();

router.get('/:owner/:name/history', (req, res) => {
  const repo = db.get('SELECT id FROM repos r JOIN users u ON r.owner_id = u.id WHERE u.username = ? AND r.name = ?', req.params.owner, req.params.name);
  if (!repo) return res.status(404).json({ error: 'Repo not found' });
  const path = req.query.path || '';
  let history;
  if (path) {
    history = db.all(
      `SELECT fh.*, u.username as author_name FROM file_history fh JOIN users u ON fh.author_id = u.id
      WHERE fh.repo_id = ? AND fh.file_path = ? ORDER BY fh.created_at DESC LIMIT 100`,
      repo.id, path
    );
  } else {
    history = db.all(
      `SELECT fh.*, u.username as author_name FROM file_history fh JOIN users u ON fh.author_id = u.id
      WHERE fh.repo_id = ? ORDER BY fh.created_at DESC LIMIT 100`,
      repo.id
    );
  }
  res.json({ history });
});

router.get('/:owner/:name/blame', (req, res) => {
  const repo = db.get('SELECT id FROM repos r JOIN users u ON r.owner_id = u.id WHERE u.username = ? AND r.name = ?', req.params.owner, req.params.name);
  if (!repo) return res.status(404).json({ error: 'Repo not found' });
  const path = req.query.path;
  if (!path) return res.status(400).json({ error: 'Path required' });
  const file = db.get('SELECT * FROM repo_files WHERE repo_id = ? AND path = ?', repo.id, path);
  if (!file) return res.status(404).json({ error: 'File not found' });
  const history = db.all(
    `SELECT fh.*, u.username as author_name FROM file_history fh JOIN users u ON fh.author_id = u.id
    WHERE fh.repo_id = ? AND fh.file_path = ? ORDER BY fh.created_at DESC`,
    repo.id, path
  );
  const lines = (file.content || '').split('\n').map((line, idx) => {
    const entry = history.find(h => h.action === 'create' || h.action === 'update');
    return { line: idx + 1, content: line, author: entry ? entry.author_name : 'unknown', date: entry ? entry.created_at : null };
  });
  res.json({ blame: lines });
});

module.exports = router;
