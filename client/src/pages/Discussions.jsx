import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { discussions as discussionsApi } from '../api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../components/Toast';
import ClickRipple from '../components/ClickRipple';

export default function Discussions() {
  const { owner, name } = useParams();
  const { user } = useAuth();
  const { addToast } = useToast() || {};
  const [discussions, setDiscussions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ title: '', body: '', category: 'general' });
  const [selectedCategory, setSelectedCategory] = useState('');

  const categories = ['general', 'ideas', 'qna', 'showcase', 'announcements'];

  const load = async () => {
    try {
      const params = selectedCategory ? { category: selectedCategory } : {};
      const res = await discussionsApi.list(owner, name, params);
      setDiscussions(res.data.discussions);
    } catch {} finally { setLoading(false); }
  };
  useEffect(() => { load(); }, [owner, name, selectedCategory]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.title) return;
    try { await discussionsApi.create(owner, name, form); addToast?.('Discussion created!', 'success'); setShowForm(false); setForm({ title: '', body: '', category: 'general' }); load(); } catch { addToast?.('Error', 'error'); }
  };

  return (
    <div className="max-w-5xl mx-auto px-4 py-6">
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center space-x-3">
            <span className="text-lg">🇵🇰</span>
            <div>
              <h1 className="text-xl font-bold text-gray-900 dark:text-dark-100">Discussions</h1>
              <p className="text-xs text-gray-500 dark:text-dark-400">{owner}/{name}</p>
            </div>
          </div>
          {user && <ClickRipple>
            <button onClick={() => setShowForm(!showForm)} className="btn-primary text-sm px-4 py-2">{showForm ? 'Cancel' : 'New Discussion'}</button>
          </ClickRipple>}
        </div>

        <div className="flex flex-wrap gap-1.5 mb-4">
          <button onClick={() => setSelectedCategory('')}
            className={`px-3 py-1 rounded-lg text-xs font-medium transition-all ${!selectedCategory ? 'bg-green-600 text-white' : 'bg-gray-100 dark:bg-dark-800 text-gray-600 dark:text-dark-300'}`}>All</button>
          {categories.map((cat) => (
            <button key={cat} onClick={() => setSelectedCategory(cat)}
              className={`px-3 py-1 rounded-lg text-xs font-medium capitalize transition-all ${selectedCategory === cat ? 'bg-green-600 text-white' : 'bg-gray-100 dark:bg-dark-800 text-gray-600 dark:text-dark-300'}`}>{cat}</button>
          ))}
        </div>

        <AnimatePresence>
          {showForm && (
            <motion.form initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }}
              onSubmit={handleSubmit} className="card p-4 mb-6 overflow-hidden space-y-3">
              <input type="text" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })}
                placeholder="Discussion title" className="input-field text-sm" required />
              <div className="flex flex-wrap gap-2">
                {categories.map((cat) => (
                  <button key={cat} type="button" onClick={() => setForm({ ...form, category: cat })}
                    className={`px-2 py-1 rounded-lg text-xs capitalize border transition-all ${form.category === cat ? 'bg-green-600 text-white border-green-600' : 'bg-gray-100 dark:bg-dark-800 text-gray-600 dark:text-dark-300'}`}>{cat}</button>
                ))}
              </div>
              <textarea value={form.body} onChange={(e) => setForm({ ...form, body: e.target.value })}
                placeholder="What's on your mind? (Markdown supported)" className="input-field text-sm" rows={4} />
              <ClickRipple className="w-full"><button type="submit" className="btn-primary w-full text-sm py-2">Start Discussion</button></ClickRipple>
            </motion.form>
          )}
        </AnimatePresence>

        {loading ? (
          <div className="space-y-2">{[...Array(4)].map((_, i) => <div key={i} className="h-16 bg-gray-100 dark:bg-dark-800 rounded-xl animate-pulse" />)}</div>
        ) : discussions.length === 0 ? (
          <div className="card p-12 text-center text-gray-400 dark:text-dark-500">
            <span className="text-4xl block mb-2">💬</span>
            <p>No discussions yet. Start a conversation!</p>
          </div>
        ) : (
          <div className="space-y-1">
            {discussions.map((d, i) => (
              <motion.div key={d.id} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.03 }}>
                <Link to={`/${owner}/${name}/discussions/${d.id}`} className="card p-4 flex items-start justify-between hover:shadow-md transition-all group">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center space-x-2">
                      {d.is_pinned ? <span className="text-xs">📌</span> : null}
                      <h3 className="text-sm font-semibold text-gray-800 dark:text-dark-200 group-hover:text-green-600 truncate">{d.title}</h3>
                      <span className="badge bg-gray-100 dark:bg-dark-700 text-[10px] text-gray-500 dark:text-dark-400 capitalize">{d.category}</span>
                    </div>
                    <p className="text-xs text-gray-400 dark:text-dark-500 mt-1">
                      {d.author_name} · {new Date(d.created_at).toLocaleDateString('en-PK')} · {d.comment_count || 0} comments
                    </p>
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
