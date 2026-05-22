import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { savedReplies as repliesApi } from '../api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../components/Toast';
import ClickRipple from '../components/ClickRipple';

export default function SavedReplies() {
  const { user } = useAuth();
  const { addToast } = useToast() || {};
  const [replies, setReplies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({ title: '', body: '' });

  const load = async () => {
    try { const res = await repliesApi.list(); setReplies(res.data.replies); } catch {} finally { setLoading(false); }
  };
  useEffect(() => { load(); }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.title || !form.body) return;
    try {
      if (editing) { await repliesApi.update(editing.id, form); addToast?.('Updated', 'success'); }
      else { await repliesApi.create(form); addToast?.('Created', 'success'); }
      setShowForm(false); setEditing(null); setForm({ title: '', body: '' }); load();
    } catch { addToast?.('Error', 'error'); }
  };

  return (
    <div className="max-w-3xl mx-auto px-4 py-8">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center space-x-3">
            <span className="text-lg">🇵🇰</span>
            <h1 className="text-2xl font-bold text-gray-900 dark:text-dark-100">Saved Replies</h1>
          </div>
          <ClickRipple>
            <button onClick={() => { setEditing(null); setForm({ title: '', body: '' }); setShowForm(!showForm); }}
              className="btn-primary text-sm px-4 py-2">{showForm ? 'Cancel' : 'New Reply'}</button>
          </ClickRipple>
        </div>

        <AnimatePresence>
          {showForm && (
            <motion.form initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }}
              onSubmit={handleSubmit} className="card p-4 mb-6 overflow-hidden space-y-3">
              <input type="text" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })}
                placeholder="Reply title" className="input-field text-sm" required />
              <textarea value={form.body} onChange={(e) => setForm({ ...form, body: e.target.value })}
                placeholder="Reply body" className="input-field text-sm" rows={4} required />
              <ClickRipple className="w-full"><button type="submit" className="btn-primary w-full text-sm py-2">{editing ? 'Update' : 'Create'}</button></ClickRipple>
            </motion.form>
          )}
        </AnimatePresence>

        {loading ? (
          <div className="space-y-2">{[...Array(3)].map((_, i) => <div key={i} className="h-16 bg-gray-100 dark:bg-dark-800 rounded-xl animate-pulse" />)}</div>
        ) : replies.length === 0 ? (
          <div className="card p-12 text-center text-gray-400 dark:text-dark-500">
            <span className="text-4xl block mb-2">💬</span>
            <p>No saved replies yet. Create templates for commonly used comments!</p>
          </div>
        ) : (
          <div className="space-y-2">
            {replies.map((r, i) => (
              <motion.div key={r.id} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.03 }}
                className="card p-4">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <h3 className="text-sm font-semibold text-gray-800 dark:text-dark-200">{r.title}</h3>
                    <p className="text-xs text-gray-500 dark:text-dark-400 mt-1 whitespace-pre-wrap">{r.body}</p>
                  </div>
                  <div className="flex space-x-2 ml-3">
                    <button onClick={() => { setEditing(r); setForm({ title: r.title, body: r.body }); setShowForm(true); }}
                      className="text-xs text-blue-600 hover:underline">Edit</button>
                    <button onClick={async () => { if (confirm('Delete?')) { await repliesApi.delete(r.id); load(); } }}
                      className="text-xs text-red-500 hover:underline">Delete</button>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </motion.div>
    </div>
  );
}
