const express = require('express');
const db = require('../db');

const router = express.Router();

router.get('/:owner/:name/pulse', (req, res) => {
  const repo = db.get('SELECT id FROM repos r JOIN users u ON r.owner_id = u.id WHERE u.username = ? AND r.name = ?', req.params.owner, req.params.name);
  if (!repo) return res.status(404).json({ error: 'Repo not found' });

  const weekAgo = new Date(Date.now() - 7 * 86400000).toISOString();

  const commits = db.all('SELECT * FROM file_history WHERE repo_id = ? AND created_at >= ? ORDER BY created_at DESC LIMIT 20', repo.id, weekAgo);
  const issuesOpened = db.get('SELECT COUNT(*) as c FROM issues WHERE repo_id = ? AND created_at >= ?', repo.id, weekAgo).c;
  const issuesClosed = db.get('SELECT COUNT(*) as c FROM issues WHERE repo_id = ? AND is_open = 0 AND updated_at >= ?', repo.id, weekAgo).c;
  const prsOpened = db.get('SELECT COUNT(*) as c FROM pull_requests WHERE repo_id = ? AND created_at >= ?', repo.id, weekAgo).c;
  const prsMerged = db.get('SELECT COUNT(*) as c FROM pull_requests WHERE repo_id = ? AND is_merged = 1 AND updated_at >= ?', repo.id, weekAgo).c;
  const stars = db.get('SELECT COUNT(*) as c FROM stars WHERE repo_id = ? AND created_at >= ?', repo.id, weekAgo).c;
  const forks = db.get('SELECT COUNT(*) as c FROM watchers WHERE repo_id = ? AND created_at >= ?', repo.id, weekAgo).c;

  const contributors = db.all(
    `SELECT DISTINCT u.username, u.avatar_url, (SELECT COUNT(*) FROM file_history WHERE author_id = u.id AND repo_id = ?) as commit_count
    FROM file_history fh JOIN users u ON fh.author_id = u.id WHERE fh.repo_id = ? ORDER BY commit_count DESC LIMIT 10`,
    repo.id, repo.id
  );

  res.json({
    weekCommits: commits.length, issuesOpened, issuesClosed, prsOpened, prsMerged, stars, forks, commits, contributors
  });
});

module.exports = router;
