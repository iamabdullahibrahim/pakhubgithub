const express = require('express');
const db = require('../db');
const { authenticate, optionalAuth } = require('../middleware/auth');
const { logActivity, createNotification } = require('../helpers/activityLogger');

const router = express.Router();

router.get('/', (req, res) => {
  const page = parseInt(req.query.page) || 1;
  const limit = parseInt(req.query.limit) || 20;
  const offset = (page - 1) * limit;

  let repos;
  if (req.query.trending) {
    repos = db.all(
      `SELECT r.*, u.username as owner_name,
        (SELECT COUNT(*) FROM stars WHERE repo_id = r.id) as star_count
      FROM repos r JOIN users u ON r.owner_id = u.id
      WHERE r.is_private = 0
      ORDER BY star_count DESC, r.updated_at DESC
      LIMIT ? OFFSET ?`,
      limit, offset
    );
  } else {
    repos = db.all(
      `SELECT r.*, u.username as owner_name,
        (SELECT COUNT(*) FROM stars WHERE repo_id = r.id) as star_count
      FROM repos r JOIN users u ON r.owner_id = u.id
      WHERE r.is_private = 0
      ORDER BY r.updated_at DESC
      LIMIT ? OFFSET ?`,
      limit, offset
    );
  }

  res.json({ repos });
});

router.post('/', authenticate, (req, res) => {
  const { name, description, is_private, language } = req.body;
  if (!name) return res.status(400).json({ error: 'Repository name is required' });

  const validName = /^[a-zA-Z0-9_.-]+$/.test(name);
  if (!validName) return res.status(400).json({ error: 'Invalid repository name' });

  const existing = db.get('SELECT id FROM repos WHERE owner_id = ? AND name = ?', req.user.id, name);
  if (existing) return res.status(400).json({ error: 'Repository already exists' });

  const repoResult = db.run('INSERT INTO repos (owner_id, name, description, is_private, language) VALUES (?, ?, ?, ?, ?)',
    req.user.id, name, description || '', is_private ? 1 : 0, language || '');

  const repo = db.get('SELECT r.*, u.username as owner_name FROM repos r JOIN users u ON r.owner_id = u.id WHERE r.id = ?', repoResult.lastInsertRowid);
  logActivity({ username: req.user.username, userId: req.user.id, type: 'create_repo', repoName: name, repoLink: `/${req.user.username}/${name}` });
  res.status(201).json({ repo });
});

router.get('/:owner/:name', optionalAuth, (req, res) => {
  const repo = db.get('SELECT r.*, u.username as owner_name FROM repos r JOIN users u ON r.owner_id = u.id WHERE u.username = ? AND r.name = ?', req.params.owner, req.params.name);
  if (!repo) return res.status(404).json({ error: 'Repository not found' });

  if (repo.is_private && (!req.user || req.user.id !== repo.owner_id)) {
    return res.status(403).json({ error: 'Private repository' });
  }

  const files = db.all('SELECT * FROM repo_files WHERE repo_id = ? AND path NOT LIKE "%/%" ORDER BY is_dir DESC, path ASC', repo.id);
  const issues = db.all('SELECT i.*, u.username as author_name FROM issues i JOIN users u ON i.author_id = u.id WHERE i.repo_id = ? AND i.is_open = 1 ORDER BY i.created_at DESC LIMIT 5', repo.id);
  const pulls = db.all('SELECT p.*, u.username as author_name FROM pull_requests p JOIN users u ON p.author_id = u.id WHERE p.repo_id = ? AND p.is_open = 1 ORDER BY p.created_at DESC LIMIT 5', repo.id);
  const languages = db.all('SELECT DISTINCT language FROM repo_files WHERE repo_id = ? AND language != ""', repo.id);

  let isStarred = false;
  if (req.user) {
    const star = db.get('SELECT id FROM stars WHERE user_id = ? AND repo_id = ?', req.user.id, repo.id);
    isStarred = !!star;
  }

  res.json({ repo, files, issues, pulls, languages, isStarred });
});

router.delete('/:owner/:name', authenticate, (req, res) => {
  const repo = db.get('SELECT r.* FROM repos r JOIN users u ON r.owner_id = u.id WHERE u.username = ? AND r.name = ?', req.params.owner, req.params.name);
  if (!repo) return res.status(404).json({ error: 'Repository not found' });
  if (repo.owner_id !== req.user.id) return res.status(403).json({ error: 'Not authorized' });

  db.run('DELETE FROM repos WHERE id = ?', repo.id);
  logActivity({ username: req.user.username, userId: req.user.id, type: 'delete_repo', repoName: repo.name });
  res.json({ message: 'Repository deleted' });
});

router.post('/:owner/:name/star', authenticate, (req, res) => {
  const repo = db.get('SELECT r.* FROM repos r JOIN users u ON r.owner_id = u.id WHERE u.username = ? AND r.name = ?', req.params.owner, req.params.name);
  if (!repo) return res.status(404).json({ error: 'Repository not found' });

  try {
    db.run('INSERT OR IGNORE INTO stars (user_id, repo_id) VALUES (?, ?)', req.user.id, repo.id);
    const count = db.get('SELECT COUNT(*) as c FROM stars WHERE repo_id = ?', repo.id).c;
    db.run('UPDATE repos SET stars = ? WHERE id = ?', count, repo.id);
    logActivity({ username: req.user.username, userId: req.user.id, type: 'star', repoName: repo.name, repoLink: `/${req.params.owner}/${repo.name}` });
    createNotification({ userId: repo.owner_id, message: `${req.user.username} starred your repo`, icon: '⭐', link: `/${req.params.owner}/${repo.name}` });
    res.json({ message: 'Starred' });
  } catch {
    res.status(400).json({ error: 'Already starred' });
  }
});

router.post('/:owner/:name/unstar', authenticate, (req, res) => {
  const repo = db.get('SELECT r.* FROM repos r JOIN users u ON r.owner_id = u.id WHERE u.username = ? AND r.name = ?', req.params.owner, req.params.name);
  if (!repo) return res.status(404).json({ error: 'Repository not found' });

  db.run('DELETE FROM stars WHERE user_id = ? AND repo_id = ?', req.user.id, repo.id);
  const count = db.get('SELECT COUNT(*) as c FROM stars WHERE repo_id = ?', repo.id).c;
  db.run('UPDATE repos SET stars = ? WHERE id = ?', count, repo.id);
  res.json({ message: 'Unstarred' });
});

router.post('/:owner/:name/fork', authenticate, (req, res) => {
  const source = db.get('SELECT r.*, u.username as owner_name FROM repos r JOIN users u ON r.owner_id = u.id WHERE u.username = ? AND r.name = ?', req.params.owner, req.params.name);
  if (!source) return res.status(404).json({ error: 'Repository not found' });

  const existing = db.get('SELECT id FROM repos WHERE owner_id = ? AND name = ?', req.user.id, source.name);
  if (existing) return res.status(400).json({ error: 'You already have a repository with this name' });

  const forkResult = db.run('INSERT INTO repos (owner_id, name, description, is_private, language) VALUES (?, ?, ?, ?, ?)',
    req.user.id, source.name, source.description, 0, source.language);

  const sourceFiles = db.all('SELECT * FROM repo_files WHERE repo_id = ?', source.id);
  for (const file of sourceFiles) {
    db.run('INSERT INTO repo_files (repo_id, path, content, is_dir, size) VALUES (?, ?, ?, ?, ?)',
      forkResult.lastInsertRowid, file.path, file.content, file.is_dir, file.size);
  }

  db.run('UPDATE repos SET forks = forks + 1 WHERE id = ?', source.id);

  logActivity({ username: req.user.username, userId: req.user.id, type: 'fork', repoName: source.name, repoLink: `/${req.params.owner}/${source.name}` });
  createNotification({ userId: source.owner_id, message: `${req.user.username} forked ${source.name}`, icon: '⑂', link: `/${req.user.username}/${source.name}` });

  const forked = db.get('SELECT r.*, u.username as owner_name FROM repos r JOIN users u ON r.owner_id = u.id WHERE r.id = ?', forkResult.lastInsertRowid);
  res.status(201).json({ repo: forked });
});

router.put('/:owner/:name', authenticate, (req, res) => {
  const repo = db.get('SELECT r.* FROM repos r JOIN users u ON r.owner_id = u.id WHERE u.username = ? AND r.name = ?', req.params.owner, req.params.name);
  if (!repo) return res.status(404).json({ error: 'Repository not found' });
  if (repo.owner_id !== req.user.id) return res.status(403).json({ error: 'Not authorized' });

  const { description, is_private, language } = req.body;
  db.run('UPDATE repos SET description = ?, is_private = ?, language = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?',
    description !== undefined ? description : repo.description,
    is_private !== undefined ? (is_private ? 1 : 0) : repo.is_private,
    language || '', repo.id);

  const updated = db.get('SELECT r.*, u.username as owner_name FROM repos r JOIN users u ON r.owner_id = u.id WHERE r.id = ?', repo.id);
  res.json({ repo: updated });
});

module.exports = router;
