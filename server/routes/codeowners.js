const express = require('express');
const db = require('../db');

const router = express.Router();

router.get('/:owner/:name/codeowners', (req, res) => {
  const repo = db.get('SELECT id FROM repos r JOIN users u ON r.owner_id = u.id WHERE u.username = ? AND r.name = ?', req.params.owner, req.params.name);
  if (!repo) return res.status(404).json({ error: 'Repo not found' });
  const file = db.get('SELECT * FROM repo_files WHERE repo_id = ? AND path = ?', repo.id, 'CODEOWNERS');
  const alternate = !file ? db.get("SELECT * FROM repo_files WHERE repo_id = ? AND path = ?", repo.id, '.github/CODEOWNERS') : null;
  const codeowners = file || alternate;
  const owners = [];
  if (codeowners) {
    for (const line of (codeowners.content || '').split('\n')) {
      const m = line.match(/^(\S+)\s+(.+)/);
      if (m && !line.trim().startsWith('#')) {
        owners.push({ pattern: m[1], owners: m[2].split(/\s+/) });
      }
    }
  }
  res.json({ codeowners: codeowners ? { ...codeowners, parsed: owners } : null });
});

module.exports = router;
