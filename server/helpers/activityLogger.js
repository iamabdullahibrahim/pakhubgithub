const db = require('../db');

const actions = {
  create_repo: { icon: '📦', message: 'created' },
  star: { icon: '⭐', message: 'starred' },
  unstar: { icon: '⭐', message: 'unstarred' },
  fork: { icon: '⑂', message: 'forked' },
  open_issue: { icon: '❗', message: 'opened issue in' },
  close_issue: { icon: '✅', message: 'closed issue in' },
  open_pr: { icon: '🔄', message: 'opened PR in' },
  merge_pr: { icon: '🎉', message: 'merged PR in' },
  close_pr: { icon: '❌', message: 'closed PR in' },
  push: { icon: '📤', message: 'pushed to' },
  delete_repo: { icon: '🗑️', message: 'deleted' },
  follow: { icon: '👤', message: 'followed' },
};

function logActivity({ username, userId, type, message, repoName, repoLink, link }) {
  try {
    const action = actions[type] || { icon: '📌', message: message || '' };
    const dbMessage = message || action.message;
    db.run(`INSERT INTO activities (user_id, username, type, message, repo_name, repo_link, link) VALUES (?, ?, ?, ?, ?, ?, ?)`,
      userId, username, type, dbMessage, repoName || '', repoLink || '', link || '');
  } catch {}
}

function createNotification({ userId, message, icon, link }) {
  try {
    db.run(`INSERT INTO notifications (user_id, message, icon, link) VALUES (?, ?, ?, ?)`,
      userId, message, icon || '🔔', link || '');
  } catch {}
}

module.exports = { logActivity, createNotification, actions };
