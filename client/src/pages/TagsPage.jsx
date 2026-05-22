import { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { tags as tagApi } from '../api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../components/Toast';

export default function TagsPage() {
  const { owner, name } = useParams();
  const { user } = useAuth();
  const { addToast } = useToast() || {};
  const [tags, setTags] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [tagName, setTagName] = useState('');
  const [message, setMessage] = useState('');

  const load = async () => {
    try {
      const res = await tagApi.list(owner, name);
      setTags(res.data.tags || []);
    } catch {} finally { setLoading(false); }
  };

  useEffect(() => { load(); }, [owner, name]);

  const create = async (e) => {
    e.preventDefault();
    try {
      await tagApi.create(owner, name, { name: tagName, message });
      addToast?.('Tag created', 'success');
      setTagName('');
      setMessage('');
      setShowForm(false);
      load();
    } catch { addToast?.('Error', 'error'); }
  };

  const remove = async (tagName) => {
    if (!confirm(`Delete tag ${tagName}?`)) return;
    try { await tagApi.delete(owner, name, tagName); load(); } catch {}
  };

  if (loading) return <div className="text-center py-20">Loading...</div>;

  return (
    <div className="max-w-3xl mx-auto px-4 py-8">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-dark-100">🔖 Tags</h1>
        {user && <button onClick={() => setShowForm(!showForm)} className="btn-primary text-sm">New Tag</button>}
      </div>

      {showForm && (
        <motion.form initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} onSubmit={create} className="card p-4 mb-6 space-y-3">
          <input value={tagName} onChange={e => setTagName(e.target.value)} placeholder="v1.0.0" className="input w-full" required />
          <input value={message} onChange={e => setMessage(e.target.value)} placeholder="Release message" className="input w-full" />
          <button type="submit" className="btn-primary text-sm">Create Tag</button>
        </motion.form>
      )}

      <div className="space-y-2">
        {tags.map(t => (
          <motion.div key={t.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="card p-4 flex items-center justify-between">
            <div>
              <span className="font-mono font-medium text-gray-900 dark:text-dark-100">{t.name}</span>
              {t.message && <span className="text-sm text-gray-500 ml-2">- {t.message}</span>}
              <div className="text-xs text-gray-400 mt-1">{t.sha?.substring(0, 7)}</div>
            </div>
            {user && <button onClick={() => remove(t.name)} className="text-xs text-red-500 hover:underline">Delete</button>}
          </motion.div>
        ))}
        {tags.length === 0 && <p className="text-center text-gray-400 py-8">No tags yet</p>}
      </div>
    </div>
  );
}
