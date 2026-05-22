import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { repos as reposApi } from '../api';
import ClickRipple from '../components/ClickRipple';
import { useConfetti } from '../components/ConfettiEffect';
import { useToast } from '../components/Toast';

export default function NewRepo() {
  const navigate = useNavigate();
  const { addToast } = useToast() || {};
  const { fire } = useConfetti();
  const [form, setForm] = useState({ name: '', description: '', is_private: false, language: '' });
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      const res = await reposApi.create(form);
      addToast?.('Repository created!', 'success');
      fire({ particleCount: 60, spread: 80, double: true, origin: { y: 0.4 } });
      navigate(`/${res.data.repo.owner_name}/${res.data.repo.name}`);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to create repository');
    }
  };

  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 py-8">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
        <div className="flex items-center space-x-3 mb-2">
          <motion.span className="text-3xl" animate={{ y: [0, -3, 0] }} transition={{ duration: 2.5, repeat: Infinity }}>🇵🇰</motion.span>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-dark-100">Create a New Repository</h1>
        </div>
        <p className="text-gray-500 dark:text-dark-400 text-sm mb-6 ml-[50px]">A repository contains all project files, including the revision history.</p>

        <form onSubmit={handleSubmit} className="card p-6 space-y-5">
          {error && (
            <motion.div initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} className="bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 text-sm p-3 rounded-xl border border-red-200 dark:border-red-800">
              {error}
            </motion.div>
          )}

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-dark-300 mb-1.5">Repository Name *</label>
            <input type="text" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="input-field" placeholder="my-awesome-project" required />
            <p className="text-xs text-gray-400 dark:text-dark-500 mt-1">Only letters, numbers, hyphens, dots, and underscores.</p>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-dark-300 mb-1.5">Description</label>
            <textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className="input-field" rows={3} placeholder="A short description of your project..." />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-dark-300 mb-1.5">Language</label>
              <select value={form.language} onChange={(e) => setForm({ ...form, language: e.target.value })} className="input-field">
                <option value="">None</option>
                <option value="JavaScript">JavaScript</option>
                <option value="TypeScript">TypeScript</option>
                <option value="Python">Python</option>
                <option value="Java">Java</option>
                <option value="Go">Go</option>
                <option value="Rust">Rust</option>
                <option value="C++">C++</option>
                <option value="HTML">HTML</option>
                <option value="CSS">CSS</option>
                <option value="PHP">PHP</option>
                <option value="Ruby">Ruby</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-dark-300 mb-1.5">Visibility</label>
              <div className="flex items-center space-x-4 mt-3">
                <label className="flex items-center space-x-2 cursor-pointer">
                  <input type="radio" checked={!form.is_private} onChange={() => setForm({ ...form, is_private: false })} className="text-green-600 dark:bg-dark-700" />
                  <span className="text-sm text-gray-700 dark:text-dark-200">🌍 Public</span>
                </label>
                <label className="flex items-center space-x-2 cursor-pointer">
                  <input type="radio" checked={form.is_private} onChange={() => setForm({ ...form, is_private: true })} className="text-green-600 dark:bg-dark-700" />
                  <span className="text-sm text-gray-700 dark:text-dark-200">🔒 Private</span>
                </label>
              </div>
            </div>
          </div>

          <ClickRipple className="w-full">
            <motion.button type="submit" className="btn-primary w-full" whileHover={{ scale: 1.01 }} whileTap={{ scale: 0.99 }}>
              Create Repository
            </motion.button>
          </ClickRipple>
        </form>
      </motion.div>
    </div>
  );
}
