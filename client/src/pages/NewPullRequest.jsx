import { useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { pulls as pullsApi } from '../api';

export default function NewPullRequest() {
  const { owner, name } = useParams();
  const navigate = useNavigate();
  const [form, setForm] = useState({ title: '', body: '', source_branch: '', target_branch: 'main' });
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      const res = await pullsApi.create(owner, name, form);
      navigate(`/${owner}/${name}/pulls/${res.data.pull.id}`);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to create pull request');
    }
  };

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-6">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
        <Link to={`/${owner}/${name}/pulls`} className="text-sm text-blue-600 dark:text-blue-400 hover:underline">&larr; Back to PRs</Link>
        <h1 className="text-xl font-bold text-gray-900 dark:text-dark-100 mt-2">New Pull Request</h1>
        <p className="text-sm text-gray-500 dark:text-dark-400 mb-4">{owner}/{name}</p>

        <form onSubmit={handleSubmit} className="card p-6 space-y-4">
          {error && (
            <motion.div initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} className="bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 text-sm p-3 rounded-xl border border-red-200 dark:border-red-800">
              {error}
            </motion.div>
          )}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-dark-300 mb-1.5">Source Branch</label>
              <input type="text" placeholder="feature-branch" value={form.source_branch} onChange={(e) => setForm({ ...form, source_branch: e.target.value })} className="input-field" required />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-dark-300 mb-1.5">Target Branch</label>
              <input type="text" value={form.target_branch} onChange={(e) => setForm({ ...form, target_branch: e.target.value })} className="input-field" defaultValue="main" />
            </div>
          </div>
          <div>
            <input type="text" placeholder="Pull request title" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} className="input-field text-lg" required />
          </div>
          <div>
            <textarea placeholder="Describe your changes..." value={form.body} onChange={(e) => setForm({ ...form, body: e.target.value })} className="input-field" rows={8} />
          </div>
          <motion.button type="submit" className="btn-primary" whileHover={{ scale: 1.01 }} whileTap={{ scale: 0.99 }}>Create Pull Request</motion.button>
        </form>
      </motion.div>
    </div>
  );
}
