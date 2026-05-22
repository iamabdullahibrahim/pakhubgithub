import { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { templates as templatesApi, files as filesApi } from '../api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../components/Toast';
import ClickRipple from '../components/ClickRipple';

const TEMPLATE_TYPES = [
  { type: 'issue', filename: 'ISSUE_TEMPLATE.md', label: 'Issue Template', icon: '🐛' },
  { type: 'pr', filename: 'PULL_REQUEST_TEMPLATE.md', label: 'Pull Request Template', icon: '🔄' },
  { type: 'contributing', filename: 'CONTRIBUTING.md', label: 'Contributing Guide', icon: '🤝' },
  { type: 'support', filename: 'SUPPORT.md', label: 'Support Guide', icon: '🆘' },
  { type: 'security', filename: 'SECURITY.md', label: 'Security Policy', icon: '🔒' },
  { type: 'code_of_conduct', filename: 'CODE_OF_CONDUCT.md', label: 'Code of Conduct', icon: '📜' },
  { type: 'funding', filename: 'FUNDING.yml', label: 'Funding', icon: '💖' },
];

export default function TemplateSettings() {
  const { owner, name } = useParams();
  const { user } = useAuth();
  const { addToast } = useToast() || {};
  const [templates, setTemplates] = useState({});
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(null);
  const [content, setContent] = useState('');

  const load = async () => {
    try {
      const res = await templatesApi.list(owner, name);
      const map = {};
      for (const t of res.data.templates) map[t.template_type] = t;
      setTemplates(map);
    } catch {} finally { setLoading(false); }
  };
  useEffect(() => { load(); }, [owner, name]);

  const handleSave = async (templateType, filename) => {
    try {
      await templatesApi.save(owner, name, { template_type: templateType, filename, content });
      await filesApi.save(owner, name, { path: `.github/${filename}`, content, message: `Update ${filename}` });
      addToast?.('Template saved!', 'success');
      setEditing(null); setContent(''); load();
    } catch { addToast?.('Error saving template', 'error'); }
  };

  const handleUseExisting = async (type) => {
    const existing = templates[type];
    if (existing) { setEditing(type); setContent(existing.content); }
    else { setEditing(type); setContent(getDefaultTemplate(type)); }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-6">
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
        <div className="flex items-center space-x-3 mb-6">
          <span className="text-lg">🇵🇰</span>
          <div>
            <h1 className="text-xl font-bold text-gray-900 dark:text-dark-100">Repository Templates</h1>
            <p className="text-xs text-gray-500 dark:text-dark-400">{owner}/{name}</p>
          </div>
        </div>

        {editing && (
          <div className="card p-4 mb-6 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold text-gray-800 dark:text-dark-200">
                Editing {TEMPLATE_TYPES.find((t) => t.type === editing)?.label || editing}
              </h3>
              <button onClick={() => { setEditing(null); setContent(''); }} className="text-xs text-gray-400 hover:text-gray-600">Cancel</button>
            </div>
            <textarea value={content} onChange={(e) => setContent(e.target.value)}
              className="w-full h-64 p-3 border border-gray-200 dark:border-dark-700 rounded-xl text-sm font-mono resize-none focus:outline-none focus:ring-2 focus:ring-green-500/40"
              placeholder="Template content (Markdown)" />
            <ClickRipple className="w-full">
              <button onClick={() => handleSave(editing, TEMPLATE_TYPES.find((t) => t.type === editing)?.filename || `${editing}.md`)}
                className="btn-primary w-full text-sm py-2">Save Template</button>
            </ClickRipple>
          </div>
        )}

        {loading ? (
          <div className="space-y-2">{[...Array(5)].map((_, i) => <div key={i} className="h-16 bg-gray-100 dark:bg-dark-800 rounded-xl animate-pulse" />)}</div>
        ) : (
          <div className="space-y-2">
            {TEMPLATE_TYPES.map((t, i) => {
              const existing = templates[t.type];
              return (
                <motion.div key={t.type} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.03 }}
                  className="card p-4 flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <span className="text-lg">{t.icon}</span>
                    <div>
                      <span className="text-sm font-medium text-gray-800 dark:text-dark-200">{t.label}</span>
                      <p className="text-xs text-gray-400 dark:text-dark-500">{t.filename}</p>
                    </div>
                  </div>
                  <div className="flex items-center space-x-2">
                    {existing && <span className="text-xs text-green-600 dark:text-green-400 font-medium">✓ Active</span>}
                    <ClickRipple>
                      <button onClick={() => handleUseExisting(t.type)}
                        className="text-xs px-3 py-1.5 btn-ghost rounded-lg">
                        {existing ? 'Edit' : 'Create'}
                      </button>
                    </ClickRipple>
                  </div>
                </motion.div>
              );
            })}
          </div>
        )}
      </motion.div>
    </div>
  );
}

function getDefaultTemplate(type) {
  const defaults = {
    issue: `### Description\n<!-- Describe the issue -->\n\n### Steps to Reproduce\n1. \n2. \n3. \n\n### Expected Behavior\n\n### Actual Behavior\n\n### Environment\n- OS: \n- Browser: \n- Version:`,
    pr: `## Summary\n<!-- Describe the changes -->\n\n## Related Issues\n<!-- Closes # -->\n\n## Checklist\n- [ ] Tests pass\n- [ ] Code follows style guidelines\n- [ ] Documentation updated`,
    contributing: `# Contributing to this Project\n\n## How to Contribute\n1. Fork the repo\n2. Create a feature branch\n3. Submit a PR\n\n## Code Style\nFollow the existing code style.\n\n## Testing\nEnsure all tests pass before submitting.`,
    support: `# Support\n\nFor questions and support, please open an issue or reach out to the maintainers.`,
    security: `# Security Policy\n\n## Reporting a Vulnerability\n\nIf you discover a security vulnerability, please email the maintainers directly.\nPlease do not report security issues publicly.`,
    code_of_conduct: `# Code of Conduct\n\n## Our Pledge\n\nWe pledge to make participation in this project a harassment-free experience for everyone.\n\n## Enforcement\n\nInstances of abusive behavior may be reported to the project maintainers.`,
    funding: `# These are supported funding model platforms\n\n# github: # Replace with up to 4 GitHub Sponsors usernames\n# patreon: # Replace with a single Patreon username\n# open_collective: # Replace with a single Open Collective username`,
  };
  return defaults[type] || '# Template\n\nWrite your template content here.';
}
