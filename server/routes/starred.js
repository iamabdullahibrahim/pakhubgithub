const express = require('express');
const db = require('../db');
const { authenticate } = require('../middleware/auth');

const router = express.Router();

router.get('/starred', authenticate, (req, res) => {
  const repos = db.all(
    `SELECT r.*, u.username as owner_name, s.created_at as starred_at
    FROM stars s JOIN repos r ON s.repo_id = r.id JOIN users u ON r.owner_id = u.id
    WHERE s.user_id = ? ORDER BY s.created_at DESC`, req.user.id
  );
  res.json({ repos });
});

module.exports = router;
