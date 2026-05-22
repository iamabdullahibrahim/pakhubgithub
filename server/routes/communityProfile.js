const express = require('express');
const db = require('../db');
const { authenticate } = require('../middleware/auth');

const router = express.Router();

router.get('/:owner/:name/community', (req, res) => {
  const repo = db.get('SELECT id FROM repos r JOIN users u ON r.owner_id = u.id WHERE u.username = ? AND r.name = ?', req.params.owner, req.params.name);
  if (!repo) return res.status(404).json({ error: 'Repo not found' });
  let std = db.get('SELECT * FROM community_standards WHERE repo_id = ?', repo.id);
  if (!std) {
    const files = db.all('SELECT path FROM repo_files WHERE repo_id = ?', repo.id);
    const paths = files.map(f => f.path.toLowerCase());
    db.run('INSERT INTO community_standards (repo_id, has_readme, has_contributing, has_code_of_conduct, has_license, has_issue_template, has_pr_template, has_security_policy) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
      repo.id, paths.some(p => p === 'readme.md') ? 1 : 0, paths.some(p => p === 'contributing.md' || p === '.github/contributing.md') ? 1 : 0,
      paths.some(p => p === 'code_of_conduct.md' || p === '.github/code_of_conduct.md') ? 1 : 0,
      paths.some(p => p === 'license' || p === 'license.md') ? 1 : 0,
      paths.some(p => p.includes('issue_template') || p.includes('issue template')) ? 1 : 0,
      paths.some(p => p.includes('pull_request_template') || p.includes('pull request template')) ? 1 : 0,
      paths.some(p => p === 'security.md' || p === '.github/security.md') ? 1 : 0);
    std = db.get('SELECT * FROM community_standards WHERE repo_id = ?', repo.id);
  }
  res.json({ community: std });
});

router.post('/:owner/:name/community/files', authenticate, (req, res) => {
  const repo = db.get('SELECT id FROM repos r JOIN users u ON r.owner_id = u.id WHERE u.username = ? AND r.name = ?', req.params.owner, req.params.name);
  if (!repo) return res.status(404).json({ error: 'Repo not found' });
  const { file_type, content } = req.body;
  const fileMap = {
    contributing: { path: 'CONTRIBUTING.md', name: 'Contributing' },
    code_of_conduct: { path: 'CODE_OF_CONDUCT.md', name: 'Code of Conduct' },
    security: { path: 'SECURITY.md', name: 'Security Policy' },
  };
  const f = fileMap[file_type];
  if (!f) return res.status(400).json({ error: 'Invalid file type' });
  db.run('INSERT OR REPLACE INTO repo_files (repo_id, path, content, is_dir, size) VALUES (?, ?, ?, 0, ?)', repo.id, f.path, content || '', (content || '').length);
  res.json({ message: `${f.name} file created` });
});

module.exports = router;
