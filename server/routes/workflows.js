const express = require('express');
const db = require('../db');
const { authenticate } = require('../middleware/auth');

const router = express.Router();

router.get('/:owner/:name/actions/workflows', (req, res) => {
  const repo = db.get('SELECT id FROM repos r JOIN users u ON r.owner_id = u.id WHERE u.username = ? AND r.name = ?', req.params.owner, req.params.name);
  if (!repo) return res.status(404).json({ error: 'Repo not found' });
  const workflows = db.all('SELECT w.*, (SELECT status FROM workflow_runs WHERE workflow_id = w.id ORDER BY created_at DESC LIMIT 1) as last_status FROM workflows w WHERE w.repo_id = ? ORDER BY w.name', repo.id);
  res.json({ workflows });
});

router.get('/:owner/:name/actions/workflows/:id', (req, res) => {
  const workflow = db.get('SELECT * FROM workflows WHERE id = ?', parseInt(req.params.id));
  if (!workflow) return res.status(404).json({ error: 'Workflow not found' });
  const runs = db.all('SELECT * FROM workflow_runs WHERE workflow_id = ? ORDER BY created_at DESC LIMIT 20', workflow.id);
  res.json({ workflow, runs });
});

router.post('/:owner/:name/actions/workflows', authenticate, (req, res) => {
  const repo = db.get('SELECT * FROM repos r JOIN users u ON r.owner_id = u.id WHERE u.username = ? AND r.name = ?', req.params.owner, req.params.name);
  if (!repo) return res.status(404).json({ error: 'Repo not found' });
  const { name, filename, content } = req.body;
  if (!name || !content) return res.status(400).json({ error: 'Name and content required' });
  const result = db.run('INSERT INTO workflows (repo_id, name, filename, content) VALUES (?, ?, ?, ?)', repo.id, name, filename || `${name.toLowerCase().replace(/\s+/g, '-')}.yml`, content);
  const workflow = db.get('SELECT * FROM workflows WHERE id = ?', result.lastInsertRowid);
  res.status(201).json({ workflow });
});

router.post('/:owner/:name/actions/workflows/:id/trigger', authenticate, (req, res) => {
  const workflow = db.get('SELECT * FROM workflows WHERE id = ?', parseInt(req.params.id));
  if (!workflow) return res.status(404).json({ error: 'Workflow not found' });
  const runResult = db.run('INSERT INTO workflow_runs (workflow_id, status) VALUES (?, ?)', workflow.id, 'queued');
  db.run('UPDATE workflows SET last_run = CURRENT_TIMESTAMP WHERE id = ?', workflow.id);
  setTimeout(() => {
    db.run('UPDATE workflow_runs SET status = ?, started_at = CURRENT_TIMESTAMP WHERE id = ?', 'in_progress', runResult.lastInsertRowid);
    setTimeout(() => {
      const success = Math.random() > 0.3;
      db.run('UPDATE workflow_runs SET status = ?, finished_at = CURRENT_TIMESTAMP, log = ? WHERE id = ?',
        success ? 'success' : 'failure',
        success ? 'All steps completed successfully.\n- Checkout: ✅\n- Setup: ✅\n- Build: ✅\n- Test: ✅\n- Deploy: ✅' : 'Error: Step "build" failed.\n- Checkout: ✅\n- Setup: ✅\n- Build: ❌\n  > Command exited with code 1',
        runResult.lastInsertRowid);
    }, 2000);
  }, 1000);
  const run = db.get('SELECT * FROM workflow_runs WHERE id = ?', runResult.lastInsertRowid);
  res.json({ run });
});

router.put('/:owner/:name/actions/workflows/:id', authenticate, (req, res) => {
  const { content, is_active } = req.body;
  if (content !== undefined) db.run('UPDATE workflows SET content = ? WHERE id = ?', content, parseInt(req.params.id));
  if (is_active !== undefined) db.run('UPDATE workflows SET is_active = ? WHERE id = ?', is_active ? 1 : 0, parseInt(req.params.id));
  const workflow = db.get('SELECT * FROM workflows WHERE id = ?', parseInt(req.params.id));
  res.json({ workflow });
});

router.delete('/:owner/:name/actions/workflows/:id', authenticate, (req, res) => {
  db.run('DELETE FROM workflows WHERE id = ?', parseInt(req.params.id));
  res.json({ message: 'Deleted' });
});

module.exports = router;
