const express = require('express');
const db = require('../db');

const router = express.Router();

router.get('/:owner/:name/dependencies', (req, res) => {
  const repo = db.get('SELECT id FROM repos r JOIN users u ON r.owner_id = u.id WHERE u.username = ? AND r.name = ?', req.params.owner, req.params.name);
  if (!repo) return res.status(404).json({ error: 'Repo not found' });

  let dependencies = db.all('SELECT * FROM dependencies WHERE repo_id = ? ORDER BY ecosystem, package_name', repo.id);

  if (dependencies.length === 0) {
    const files = db.all('SELECT path, content FROM repo_files WHERE repo_id = ? AND path IN (\'package.json\', \'requirements.txt\', \'Cargo.toml\', \'go.mod\', \'Gemfile\', \'pom.xml\', \'build.gradle\')', repo.id);
    for (const file of files) {
      parseDependencies(repo.id, file.path, file.content || '');
    }
    dependencies = db.all('SELECT * FROM dependencies WHERE repo_id = ? ORDER BY ecosystem, package_name', repo.id);
  }

  res.json({ dependencies });
});

function parseDependencies(repoId, filename, content) {
  try {
    if (filename === 'package.json') {
      const json = JSON.parse(content);
      for (const [pkg, ver] of Object.entries(json.dependencies || {})) {
        db.run('INSERT OR IGNORE INTO dependencies (repo_id, ecosystem, package_name, version, is_dev) VALUES (?, ?, ?, ?, ?)', repoId, 'npm', pkg, ver, 0);
      }
      for (const [pkg, ver] of Object.entries(json.devDependencies || {})) {
        db.run('INSERT OR IGNORE INTO dependencies (repo_id, ecosystem, package_name, version, is_dev) VALUES (?, ?, ?, ?, ?)', repoId, 'npm', pkg, ver, 1);
      }
    }
    if (filename === 'requirements.txt') {
      for (const line of content.split('\n')) {
        const match = line.match(/^([a-zA-Z0-9_.-]+)([><=!~]+)?([a-zA-Z0-9_.*-]+)?/);
        if (match) {
          db.run('INSERT OR IGNORE INTO dependencies (repo_id, ecosystem, package_name, version) VALUES (?, ?, ?, ?)', repoId, 'pip', match[1], match[3] || '*');
        }
      }
    }
    if (filename === 'Cargo.toml') {
      const deps = content.match(/\[dependencies\]([\s\S]*?)(?=\[|$)/);
      if (deps) {
        for (const line of deps[1].split('\n')) {
          const m = line.match(/^(\w+)\s*=\s*["{]([^"}]+)/);
          if (m) db.run('INSERT OR IGNORE INTO dependencies (repo_id, ecosystem, package_name, version) VALUES (?, ?, ?, ?)', repoId, 'cargo', m[1], m[2]);
        }
      }
    }
    if (filename === 'go.mod') {
      for (const line of content.split('\n')) {
        const m = line.match(/^\s+([a-zA-Z0-9_./-]+)\s+(v?[0-9]+\.[0-9]+\.[0-9]+)/);
        if (m) db.run('INSERT OR IGNORE INTO dependencies (repo_id, ecosystem, package_name, version) VALUES (?, ?, ?, ?)', repoId, 'go', m[1], m[2]);
      }
    }
  } catch {}
}

module.exports = router;
