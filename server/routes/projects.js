const express = require('express');
const db = require('../db');
const { authenticate } = require('../middleware/auth');

const router = express.Router();

router.get('/:owner/:name/projects', (req, res) => {
  const repo = db.get('SELECT id FROM repos r JOIN users u ON r.owner_id = u.id WHERE u.username = ? AND r.name = ?', req.params.owner, req.params.name);
  if (!repo) return res.status(404).json({ error: 'Repo not found' });
  const boards = db.all('SELECT * FROM project_boards WHERE repo_id = ? ORDER BY created_at DESC', repo.id);
  res.json({ boards });
});

router.post('/:owner/:name/projects', authenticate, (req, res) => {
  const repo = db.get('SELECT * FROM repos r JOIN users u ON r.owner_id = u.id WHERE u.username = ? AND r.name = ?', req.params.owner, req.params.name);
  if (!repo) return res.status(404).json({ error: 'Repo not found' });
  const { name, description } = req.body;
  if (!name) return res.status(400).json({ error: 'Name required' });
  const result = db.run('INSERT INTO project_boards (repo_id, name, description) VALUES (?, ?, ?)', repo.id, name, description || '');
  const board = db.get('SELECT * FROM project_boards WHERE id = ?', result.lastInsertRowid);
  const colResult = db.run('INSERT INTO project_columns (board_id, name, position) VALUES (?, ?, 0)', board.id, 'To Do');
  db.run('INSERT INTO project_columns (board_id, name, position) VALUES (?, ?, 1)', board.id, 'In Progress');
  db.run('INSERT INTO project_columns (board_id, name, position) VALUES (?, ?, 2)', board.id, 'Done');
  const columns = db.all('SELECT * FROM project_columns WHERE board_id = ? ORDER BY position', board.id);
  res.status(201).json({ board, columns });
});

router.get('/:owner/:name/projects/:id', (req, res) => {
  const repo = db.get('SELECT id FROM repos r JOIN users u ON r.owner_id = u.id WHERE u.username = ? AND r.name = ?', req.params.owner, req.params.name);
  if (!repo) return res.status(404).json({ error: 'Repo not found' });
  const board = db.get('SELECT * FROM project_boards WHERE id = ? AND repo_id = ?', parseInt(req.params.id), repo.id);
  if (!board) return res.status(404).json({ error: 'Board not found' });
  const columns = db.all('SELECT * FROM project_columns WHERE board_id = ? ORDER BY position', board.id);
  const cards = db.all('SELECT c.*, i.title as issue_title FROM project_cards c LEFT JOIN issues i ON c.issue_id = i.id WHERE c.column_id IN (SELECT id FROM project_columns WHERE board_id = ?) ORDER BY c.position', board.id);
  res.json({ board, columns, cards });
});

router.post('/:owner/:name/projects/:id/cards', authenticate, (req, res) => {
  const { column_id, content, issue_id } = req.body;
  if (!column_id) return res.status(400).json({ error: 'Column required' });
  const maxPos = db.get('SELECT COALESCE(MAX(position), -1) as p FROM project_cards WHERE column_id = ?', column_id);
  const result = db.run('INSERT INTO project_cards (column_id, content, issue_id, position) VALUES (?, ?, ?, ?)', column_id, content || '', issue_id || null, maxPos.p + 1);
  const card = db.get('SELECT * FROM project_cards WHERE id = ?', result.lastInsertRowid);
  res.status(201).json({ card });
});

router.patch('/:owner/:name/projects/:id/cards/:cardId', authenticate, (req, res) => {
  const { column_id, position, content } = req.body;
  if (column_id !== undefined) db.run('UPDATE project_cards SET column_id = ? WHERE id = ?', column_id, parseInt(req.params.cardId));
  if (position !== undefined) db.run('UPDATE project_cards SET position = ? WHERE id = ?', position, parseInt(req.params.cardId));
  if (content !== undefined) db.run('UPDATE project_cards SET content = ? WHERE id = ?', content, parseInt(req.params.cardId));
  const card = db.get('SELECT * FROM project_cards WHERE id = ?', parseInt(req.params.cardId));
  res.json({ card });
});

router.delete('/:owner/:name/projects/:id/cards/:cardId', authenticate, (req, res) => {
  db.run('DELETE FROM project_cards WHERE id = ?', parseInt(req.params.cardId));
  res.json({ message: 'Deleted' });
});

router.delete('/:owner/:name/projects/:id', authenticate, (req, res) => {
  db.run('DELETE FROM project_boards WHERE id = ?', parseInt(req.params.id));
  res.json({ message: 'Deleted' });
});

module.exports = router;
