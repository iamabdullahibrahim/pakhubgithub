const express = require('express');
const db = require('../db');

const router = express.Router();

router.get('/:owner/:name/code-search', (req, res) => {
  const repo = db.get('SELECT id FROM repos r JOIN users u ON r.owner_id = u.id WHERE u.username = ? AND r.name = ?', req.params.owner, req.params.name);
  if (!repo) return res.status(404).json({ error: 'Repo not found' });
  const q = req.query.q;
  if (!q) return res.status(400).json({ error: 'Query required' });
  const files = db.all(
    `SELECT * FROM repo_files WHERE repo_id = ? AND content LIKE ? AND is_dir = 0 ORDER BY path LIMIT 50`,
    repo.id, `%${q}%`
  );
  const results = files.map((f) => {
    const idx = (f.content || '').toLowerCase().indexOf(q.toLowerCase());
    const snippet = idx > -1 ? f.content.substring(Math.max(0, idx - 40), idx + q.length + 40) : '';
    return { ...f, snippet, match_count: ((f.content || '').toLowerCase().split(q.toLowerCase()).length - 1) };
  });
  res.json({ results, query: q });
});

module.exports = router;
