import { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { communityProfile as cpApi } from '../api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../components/Toast';

export default function CommunityProfile() {
  const { owner, name } = useParams();
  const { user } = useAuth();
  const { addToast } = useToast() || {};
  const [community, setCommunity] = useState(null);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    try {
      const res = await cpApi.get(owner, name);
      setCommunity(res.data.community);
    } catch {} finally { setLoading(false); }
  };

  useEffect(() => { load(); }, [owner, name]);

  const createFile = async (type) => {
    const templates = {
      contributing: { file_type: 'contributing', content: '# Contributing\n\nThank you for considering contributing!' },
      code_of_conduct: { file_type: 'code_of_conduct', content: '# Code of Conduct\n\nWe pledge to be a welcoming community.' },
      security: { file_type: 'security', content: '# Security Policy\n\nContact us to report vulnerabilities.' },
    };
    try {
      await cpApi.createFile(owner, name, templates[type]);
      addToast?.('File created!', 'success');
      load();
    } catch { addToast?.('Error', 'error'); }
  };

  const checks = [
    { key: 'has_readme', label: 'README', desc: 'A README describes your project', icon: '📄', fileType: null },
    { key: 'has_contributing', label: 'CONTRIBUTING', desc: 'Contributing guidelines help others contribute', icon: '🤝', fileType: 'contributing' },
    { key: 'has_code_of_conduct', label: 'Code of Conduct', desc: 'A code of conduct sets ground rules', icon: '📜', fileType: 'code_of_conduct' },
    { key: 'has_license', label: 'License', desc: 'A license tells others what they can do', icon: '⚖️', fileType: null },
    { key: 'has_issue_template', label: 'Issue Template', desc: 'Issue templates help structure bug reports', icon: '🐛', fileType: null },
    { key: 'has_pr_template', label: 'PR Template', desc: 'PR templates help structure contributions', icon: '🔄', fileType: null },
    { key: 'has_security_policy', label: 'Security Policy', desc: 'A security policy tells users how to report vulnerabilities', icon: '🛡️', fileType: 'security' },
  ];

  if (loading) return <div className="text-center py-20">Loading...</div>;
  const completed = checks.filter(c => community && community[c.key]).length;

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold text-gray-900 dark:text-dark-100 mb-2">🤝 Community Profile</h1>
      <p className="text-sm text-gray-500 mb-6">{completed}/{checks.length} standards met</p>

      <div className="w-full bg-gray-200 dark:bg-dark-700 rounded-full h-3 mb-6">
        <div className="bg-green-500 h-3 rounded-full transition-all" style={{ width: `${(completed / checks.length) * 100}%` }} />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {checks.map(c => {
          const checked = community && community[c.key];
          return (
            <motion.div key={c.key} initial={{ opacity: 0 }} animate={{ opacity: 1 }} className={`card p-4 border-2 ${checked ? 'border-green-300 dark:border-green-700' : 'border-gray-200 dark:border-dark-600'}`}>
              <div className="flex items-start justify-between">
                <div className="flex items-center space-x-2">
                  <span className={`text-xl ${checked ? '' : 'opacity-40'}`}>{c.icon}</span>
                  <div>
                    <h3 className={`font-medium text-sm ${checked ? 'text-gray-900 dark:text-dark-100' : 'text-gray-400'}`}>{c.label}</h3>
                    <p className="text-xs text-gray-400">{c.desc}</p>
                  </div>
                </div>
                <div>
                  {checked ? (
                    <span className="text-green-500 text-lg">✓</span>
                  ) : (
                    c.fileType && user && (
                      <button onClick={() => createFile(c.fileType)} className="text-xs text-blue-500 hover:underline">Create</button>
                    )
                  )}
                </div>
              </div>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}
