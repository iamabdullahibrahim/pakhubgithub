const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const db = require('../db');
const { authenticate, JWT_SECRET } = require('../middleware/auth');

const router = express.Router();

router.post('/register', async (req, res) => {
  try {
    const { username, email, password } = req.body;
    if (!username || !email || !password) {
      return res.status(400).json({ error: 'All fields are required' });
    }
    if (username.length < 3) {
      return res.status(400).json({ error: 'Username must be at least 3 characters' });
    }
    if (password.length < 6) {
      return res.status(400).json({ error: 'Password must be at least 6 characters' });
    }

    const existing = db.get('SELECT id FROM users WHERE username = ? OR email = ?', username, email);
    if (existing) {
      return res.status(400).json({ error: 'Username or email already exists' });
    }

    const hashed = bcrypt.hashSync(password, 10);
    const userResult = db.run('INSERT INTO users (username, email, password) VALUES (?, ?, ?)', username, email, hashed);
    const userId = userResult.lastInsertRowid;

    const token = jwt.sign({ id: userId }, JWT_SECRET, { expiresIn: '7d' });
    const user = db.get('SELECT id, username, email, full_name, bio, location, avatar_url, website, created_at FROM users WHERE id = ?', userId);

    res.status(201).json({ token, user });
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
});

router.post('/login', async (req, res) => {
  try {
    const { username, password } = req.body;
    if (!username || !password) {
      return res.status(400).json({ error: 'Username and password are required' });
    }

    const user = db.get('SELECT * FROM users WHERE username = ? OR email = ?', username, username);
    if (!user) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    if (!bcrypt.compareSync(password, user.password)) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    const token = jwt.sign({ id: user.id }, JWT_SECRET, { expiresIn: '7d' });
    const userData = db.get('SELECT id, username, email, full_name, bio, location, avatar_url, website, created_at FROM users WHERE id = ?', user.id);

    res.json({ token, user: userData });
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
});

router.get('/me', authenticate, (req, res) => {
  res.json({ user: req.user });
});

router.put('/me', authenticate, (req, res) => {
  const { full_name, bio, location, avatar_url, website } = req.body;
  db.run('UPDATE users SET full_name = ?, bio = ?, location = ?, avatar_url = ?, website = ? WHERE id = ?',
    full_name || '', bio || '', location || '', avatar_url || '', website || '', req.user.id);
  const user = db.get('SELECT id, username, email, full_name, bio, location, avatar_url, website, created_at FROM users WHERE id = ?', req.user.id);
  res.json({ user });
});

module.exports = router;
