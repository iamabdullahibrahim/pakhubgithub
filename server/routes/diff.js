const express = require('express');
const db = require('../db');

const router = express.Router();

router.get('/:owner/:name/diff', (req, res) => {
  const repo = db.get('SELECT id FROM repos r JOIN users u ON r.owner_id = u.id WHERE u.username = ? AND r.name = ?', req.params.owner, req.params.name);
  if (!repo) return res.status(404).json({ error: 'Repo not found' });
  const { base, head, file } = req.query;
  if (!base || !head) return res.status(400).json({ error: 'Base and head required' });
  let baseFiles = file
    ? db.all('SELECT * FROM repo_files WHERE repo_id = ? AND path = ?', repo.id, file)
    : db.all('SELECT * FROM repo_files WHERE repo_id = ? AND path IN (SELECT DISTINCT path FROM repo_files WHERE repo_id = ?)', repo.id, repo.id);
  let headFiles = baseFiles;
  const diffs = baseFiles.map((f) => {
    const baseContent = f.content || '';
    const headContent = (headFiles.find((hf) => hf.path === f.path) || {}).content || '';
    const baseLines = baseContent.split('\n');
    const headLines = headContent.split('\n');
    const added = headLines.filter((l) => !baseContent.includes(l)).length;
    const removed = baseLines.filter((l) => !headContent.includes(l)).length;
    const changed = added + removed > 0;
    return { path: f.path, added, removed, changed, baseLines: baseLines.length, headLines: headLines.length, baseContent, headContent };
  });
  res.json({ diffs, base, head });
});

module.exports = router;
