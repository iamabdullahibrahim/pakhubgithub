const express = require('express');
const db = require('../db');
const { authenticate } = require('../middleware/auth');

const router = express.Router();

const licenses = {
  'MIT': { name: 'MIT License', content: 'MIT License\n\nCopyright (c) YEAR COPYRIGHT_HOLDER\n\nPermission is hereby granted...' },
  'Apache-2.0': { name: 'Apache License 2.0', content: 'Apache License\nVersion 2.0, January 2004' },
  'GPL-3.0': { name: 'GNU General Public License v3.0', content: 'GNU GENERAL PUBLIC LICENSE\nVersion 3, 29 June 2007' },
  'BSD-2-Clause': { name: 'BSD 2-Clause License', content: 'BSD 2-Clause License' },
  'BSD-3-Clause': { name: 'BSD 3-Clause License', content: 'BSD 3-Clause License' },
  'MPL-2.0': { name: 'Mozilla Public License 2.0', content: 'Mozilla Public License Version 2.0' },
  'LGPL-3.0': { name: 'GNU Lesser General Public License v3.0', content: 'GNU LESSER GENERAL PUBLIC LICENSE' },
  'Unlicense': { name: 'The Unlicense', content: 'This is free and unencumbered software released into the public domain.' },
};

router.get('/:owner/:name/license', (req, res) => {
  const repo = db.get('SELECT id FROM repos r JOIN users u ON r.owner_id = u.id WHERE u.username = ? AND r.name = ?', req.params.owner, req.params.name);
  if (!repo) return res.status(404).json({ error: 'Repo not found' });
  const license = db.get('SELECT * FROM repo_licenses WHERE repo_id = ?', repo.id);
  if (!license) return res.json({ license: null, available: Object.keys(licenses) });
  res.json({ license });
});

router.put('/:owner/:name/license', authenticate, (req, res) => {
  const repo = db.get('SELECT * FROM repos r JOIN users u ON r.owner_id = u.id WHERE u.username = ? AND r.name = ?', req.params.owner, req.params.name);
  if (!repo) return res.status(404).json({ error: 'Repo not found' });
  const { spdx_id } = req.body;
  const lic = licenses[spdx_id];
  if (!lic) return res.status(400).json({ error: 'Invalid license' });
  const existing = db.get('SELECT id FROM repo_licenses WHERE repo_id = ?', repo.id);
  if (existing) {
    db.run('UPDATE repo_licenses SET spdx_id = ?, name = ?, content = ? WHERE id = ?', spdx_id, lic.name, lic.content, existing.id);
  } else {
    db.run('INSERT INTO repo_licenses (repo_id, spdx_id, name, content) VALUES (?, ?, ?, ?)', repo.id, spdx_id, lic.name, lic.content);
  }
  db.run('INSERT OR REPLACE INTO repo_files (repo_id, path, content, is_dir, size) VALUES (?, ?, ?, 0, ?)', repo.id, 'LICENSE', lic.content, lic.content.length);
  const license = db.get('SELECT * FROM repo_licenses WHERE repo_id = ?', repo.id);
  res.json({ license, message: `License set to ${lic.name}` });
});

router.get('/licenses/list', (req, res) => {
  res.json({ licenses: Object.entries(licenses).map(([k, v]) => ({ key: k, name: v.name })) });
});

module.exports = router;
