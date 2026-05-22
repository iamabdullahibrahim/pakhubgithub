import { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { gists as gistsApi } from '../api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../components/Toast';
import ClickRipple from '../components/ClickRipple';
import { SkeletonCard } from '../components/Skeleton';

export default function Gists() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const { addToast } = useToast() || {};
  const [gists, setGists] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ description: '', is_public: true, files: [{ filename: 'snippet.txt', content: '', language: '' }] });

  const load = async () => {
    try {
      const params = user ? {} : {};
      const res = await gistsApi.list(params);
      setGists(res.data.gists);
    } catch {} finally { setLoading(false); }
  };
  useEffect(() => { load(); }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const res = await gistsApi.create(form);
      addToast?.('Gist created!', 'success');
      setShowForm(false);
      setForm({ description: '', is_public: true, files: [{ filename: 'snippet.txt', content: '', language: '' }] });
      load();
    } catch { addToast?.('Error', 'error'); }
  };

  const addFile = () => setForm((prev) => ({ ...prev, files: [...prev.files, { filename: '', content: '', language: '' }] }));
  const updateFile = (idx, field, value) => {
    const files = [...form.files];
    files[idx] = { ...files[idx], [field]: value };
    setForm({ ...form, files });
  };

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center space-x-3">
            <span className="text-lg">🇵🇰</span>
            <div>
              <h1 className="text-2xl font-bold text-gray-900 dark:text-dark-100">Snippets / Gists</h1>
              <p className="text-sm text-gray-500 dark:text-dark-400">Share code snippets with the community</p>
            </div>
          </div>
          {user && <ClickRipple><button onClick={() => setShowForm(!showForm)} className="btn-primary text-sm px-4 py-2">{showForm ? 'Cancel' : 'New Gist'}</button></ClickRipple>}
        </div>

        <AnimatePresence>
          {showForm && (
            <motion.form initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }}
              onSubmit={handleSubmit} className="card p-4 mb-6 overflow-hidden space-y-3">
              <input type="text" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })}
                placeholder="Gist description..." className="input-field text-sm" />
              {form.files.map((file, idx) => (
                <div key={idx} className="space-y-2 p-3 bg-gray-50 dark:bg-dark-800/50 rounded-xl">
                  <div className="flex items-center space-x-2">
                    <input type="text" value={file.filename} onChange={(e) => updateFile(idx, 'filename', e.target.value)}
                      placeholder="filename.ext" className="input-field text-sm flex-1" required />
                    <input type="text" value={file.language} onChange={(e) => updateFile(idx, 'language', e.target.value)}
                      placeholder="Language" className="input-field text-sm w-28" />
                    {form.files.length > 1 && <button type="button" onClick={() => setForm({ ...form, files: form.files.filter((_, i) => i !== idx) })}
                      className="text-xs text-red-500">Remove</button>}
                  </div>
                  <textarea value={file.content} onChange={(e) => updateFile(idx, 'content', e.target.value)}
                    className="w-full h-32 p-2 bg-gray-900 dark:bg-dark-950 text-green-400 font-mono text-xs rounded-lg resize-none focus:outline-none"
                    placeholder="Paste your code here..." />
                </div>
              ))}
              <button type="button" onClick={addFile} className="text-xs text-blue-600 hover:underline">+ Add file</button>
              <div className="flex items-center space-x-4">
                <label className="flex items-center space-x-2 text-sm text-gray-600 dark:text-dark-300">
                  <input type="checkbox" checked={form.is_public} onChange={(e) => setForm({ ...form, is_public: e.target.checked })} />
                  <span>Public</span>
                </label>
              </div>
              <ClickRipple className="w-full"><button type="submit" className="btn-primary w-full text-sm py-2">Create Gist</button></ClickRipple>
            </motion.form>
          )}
        </AnimatePresence>

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">{[...Array(4)].map((_, i) => <SkeletonCard key={i} />)}</div>
        ) : gists.length === 0 ? (
          <div className="card p-12 text-center text-gray-400 dark:text-dark-500">
            <span className="text-5xl block mb-2">📝</span>
            <p>No gists yet. Share your first code snippet!</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {gists.map((g, i) => (
              <motion.div key={g.id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.03 }}>
                <Link to={`/gists/${g.id}`} className="card p-4 block hover:shadow-md transition-all group">
                  <div className="flex items-start justify-between">
                    <div className="flex-1 min-w-0">
                      <h3 className="text-sm font-semibold text-gray-800 dark:text-dark-200 group-hover:text-green-600 truncate">{g.description || 'Untitled gist'}</h3>
                      <p className="text-xs text-gray-400 dark:text-dark-500 mt-1">by {g.username}</p>
                      <p className="text-xs text-gray-400 dark:text-dark-500">{new Date(g.created_at).toLocaleDateString('en-PK')}</p>
                    </div>
                  </div>
                </Link>
              </motion.div>
            ))}
          </div>
        )}
      </motion.div>
    </div>
  );
}
