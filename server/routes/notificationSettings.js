const express = require('express');
const db = require('../db');
const { authenticate } = require('../middleware/auth');
const { createNotification } = require('../helpers/activityLogger');

const router = express.Router();

router.get('/settings', authenticate, (req, res) => {
  let settings = db.get('SELECT * FROM notification_settings WHERE user_id = ?', req.user.id);
  if (!settings) {
    db.run('INSERT INTO notification_settings (user_id) VALUES (?)', req.user.id);
    settings = db.get('SELECT * FROM notification_settings WHERE user_id = ?', req.user.id);
  }
  res.json({ settings });
});

router.put('/settings', authenticate, (req, res) => {
  const { email_notifications, watch_repos, issue_comments, pull_requests, releases } = req.body;
  const existing = db.get('SELECT id FROM notification_settings WHERE user_id = ?', req.user.id);
  if (!existing) db.run('INSERT INTO notification_settings (user_id) VALUES (?)', req.user.id);
  db.run(`UPDATE notification_settings SET
    email_notifications = ?, watch_repos = ?, issue_comments = ?, pull_requests = ?, releases = ?
    WHERE user_id = ?`,
    email_notifications !== undefined ? (email_notifications ? 1 : 0) : 1,
    watch_repos !== undefined ? (watch_repos ? 1 : 0) : 1,
    issue_comments !== undefined ? (issue_comments ? 1 : 0) : 1,
    pull_requests !== undefined ? (pull_requests ? 1 : 0) : 1,
    releases !== undefined ? (releases ? 1 : 0) : 1,
    req.user.id
  );
  const settings = db.get('SELECT * FROM notification_settings WHERE user_id = ?', req.user.id);
  res.json({ settings });
});

module.exports = router;
