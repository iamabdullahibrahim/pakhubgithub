import { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { releases as releasesApi } from '../api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../components/Toast';
import ClickRipple from '../components/ClickRipple';

export default function Releases() {
  const { owner, name } = useParams();
  const { user } = useAuth();
  const { addToast } = useToast() || {};
  const [releases, setReleases] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ tag: '', title: '', body: '', is_draft: false, is_prerelease: false });

  const load = async () => {
    try { const res = await releasesApi.list(owner, name); setReleases(res.data.releases); } catch {} finally { setLoading(false); }
  };
  useEffect(() => { load(); }, [owner, name]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.tag || !form.title) return;
    try {
      await releasesApi.create(owner, name, form);
      addToast?.('Release created!', 'success');
      setShowForm(false); setForm({ tag: '', title: '', body: '', is_draft: false, is_prerelease: false });
      load();
    } catch { addToast?.('Error creating release', 'error'); }
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete this release?')) return;
    try { await releasesApi.delete(owner, name, id); addToast?.('Deleted', 'info'); load(); } catch {}
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-6">
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center space-x-3">
            <span className="text-lg">🇵🇰</span>
            <div>
              <h1 className="text-xl font-bold text-gray-900 dark:text-dark-100">Releases</h1>
              <p className="text-xs text-gray-500 dark:text-dark-400">{owner}/{name}</p>
            </div>
          </div>
          <ClickRipple>
            <button onClick={() => setShowForm(!showForm)}
              className="btn-primary text-sm px-4 py-2">{showForm ? 'Cancel' : 'New Release'}</button>
          </ClickRipple>
        </div>

        <AnimatePresence>
          {showForm && (
            <motion.form initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }}
              onSubmit={handleSubmit} className="card p-4 mb-6 overflow-hidden space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <input type="text" value={form.tag} onChange={(e) => setForm({ ...form, tag: e.target.value })}
                  placeholder="Tag (e.g. v1.0.0)" className="input-field text-sm" required />
                <input type="text" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })}
                  placeholder="Release title" className="input-field text-sm" required />
              </div>
              <textarea value={form.body} onChange={(e) => setForm({ ...form, body: e.target.value })}
                placeholder="Release notes (Markdown supported)" className="input-field text-sm" rows={4} />
              <div className="flex items-center space-x-6">
                <label className="flex items-center space-x-2 text-sm text-gray-600 dark:text-dark-300">
                  <input type="checkbox" checked={form.is_draft} onChange={(e) => setForm({ ...form, is_draft: e.target.checked })} />
                  <span>Draft</span>
                </label>
                <label className="flex items-center space-x-2 text-sm text-gray-600 dark:text-dark-300">
                  <input type="checkbox" checked={form.is_prerelease} onChange={(e) => setForm({ ...form, is_prerelease: e.target.checked })} />
                  <span>Pre-release</span>
                </label>
              </div>
              <ClickRipple className="w-full">
                <button type="submit" className="btn-primary w-full text-sm py-2">Publish Release</button>
              </ClickRipple>
            </motion.form>
          )}
        </AnimatePresence>

        {loading ? (
          <div className="space-y-3">{[...Array(3)].map((_, i) => <div key={i} className="h-24 bg-gray-100 dark:bg-dark-800 rounded-xl animate-pulse" />)}</div>
        ) : releases.length === 0 ? (
          <div className="card p-12 text-center text-gray-400 dark:text-dark-500">
            <span className="text-4xl block mb-2">🏷️</span>
            <p>No releases yet. Create your first release!</p>
          </div>
        ) : (
          <div className="space-y-4">
            {releases.map((r, i) => (
              <motion.div key={r.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}
                className="card p-5">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center space-x-2">
                      <span className="text-lg">🏷️</span>
                      <h2 className="text-lg font-bold text-gray-900 dark:text-dark-100">{r.title}</h2>
                      <span className="badge bg-gray-100 dark:bg-dark-700 text-gray-600 dark:text-dark-300 border">{r.tag}</span>
                      {r.is_draft ? <span className="badge bg-yellow-100 text-yellow-700 border-yellow-200">Draft</span> : null}
                      {r.is_prerelease ? <span className="badge bg-purple-100 text-purple-700 border-purple-200">Pre-release</span> : null}
                    </div>
                    <p className="text-xs text-gray-500 dark:text-dark-400 mt-1">
                      Released {new Date(r.created_at).toLocaleDateString('en-PK')} by {r.author_name}
                    </p>
                    {r.body && (
                      <div className="mt-3 p-3 bg-gray-50 dark:bg-dark-800/50 rounded-lg markdown-body text-sm">
                        <ReactMarkdown remarkPlugins={[remarkGfm]}>{r.body}</ReactMarkdown>
                      </div>
                    )}
                  </div>
                  {user && (
                    <button onClick={() => handleDelete(r.id)} className="text-xs text-red-500 hover:underline ml-4">Delete</button>
                  )}
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </motion.div>
    </div>
  );
}
