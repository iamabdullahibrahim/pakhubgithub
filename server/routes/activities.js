const express = require('express');
const db = require('../db');
const { authenticate } = require('../middleware/auth');

const router = express.Router();

router.get('/', (req, res) => {
  const { repo, user } = req.query;
  let sql = 'SELECT * FROM activities';
  const params = [];
  const conditions = [];

  if (repo) {
    conditions.push('repo_link = ?');
    params.push(`/${repo}`);
  }
  if (user) {
    conditions.push('username = ?');
    params.push(user);
  }

  if (conditions.length) {
    sql += ' WHERE ' + conditions.join(' AND ');
  }
  sql += ' ORDER BY created_at DESC LIMIT 50';

  const activities = db.all(sql, ...params);
  res.json(activities);
});

module.exports = router;
