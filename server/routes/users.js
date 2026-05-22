const express = require('express');
const db = require('../db');
const { authenticate } = require('../middleware/auth');

const router = express.Router();

router.get('/:username', (req, res) => {
  const user = db.get('SELECT id, username, email, full_name, bio, location, avatar_url, website, created_at FROM users WHERE username = ?', req.params.username);
  if (!user) return res.status(404).json({ error: 'User not found' });

  const repos = db.all('SELECT r.*, u.username as owner_name FROM repos r JOIN users u ON r.owner_id = u.id WHERE r.owner_id = ? ORDER BY r.updated_at DESC', user.id);
  const followers = db.get('SELECT COUNT(*) as count FROM follows WHERE following_id = ?', user.id).count;
  const following = db.get('SELECT COUNT(*) as count FROM follows WHERE follower_id = ?', user.id).count;

  res.json({ user, repos, followers, following });
});

router.post('/:username/follow', authenticate, (req, res) => {
  const target = db.get('SELECT id FROM users WHERE username = ?', req.params.username);
  if (!target) return res.status(404).json({ error: 'User not found' });
  if (target.id === req.user.id) return res.status(400).json({ error: 'Cannot follow yourself' });

  try {
    db.run('INSERT OR IGNORE INTO follows (follower_id, following_id) VALUES (?, ?)', req.user.id, target.id);
    res.json({ message: 'Followed successfully' });
  } catch {
    res.status(400).json({ error: 'Already following' });
  }
});

router.post('/:username/unfollow', authenticate, (req, res) => {
  const target = db.get('SELECT id FROM users WHERE username = ?', req.params.username);
  if (!target) return res.status(404).json({ error: 'User not found' });

  db.run('DELETE FROM follows WHERE follower_id = ? AND following_id = ?', req.user.id, target.id);
  res.json({ message: 'Unfollowed successfully' });
});

router.get('/:username/followers', (req, res) => {
  const followers = db.all(
    `SELECT u.id, u.username, u.full_name, u.avatar_url FROM follows f
    JOIN users u ON f.follower_id = u.id
    WHERE f.following_id = (SELECT id FROM users WHERE username = ?)`,
    req.params.username
  );
  res.json({ followers });
});

router.get('/:username/following', (req, res) => {
  const following = db.all(
    `SELECT u.id, u.username, u.full_name, u.avatar_url FROM follows f
    JOIN users u ON f.following_id = u.id
    WHERE f.follower_id = (SELECT id FROM users WHERE username = ?)`,
    req.params.username
  );
  res.json({ following });
});

module.exports = router;
