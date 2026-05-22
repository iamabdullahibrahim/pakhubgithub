import { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { deployKeys as keyApi } from '../api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../components/Toast';

export default function DeployKeys() {
  const { owner, name } = useParams();
  const { user } = useAuth();
  const { addToast } = useToast() || {};
  const [keys, setKeys] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [title, setTitle] = useState('');
  const [keyValue, setKeyValue] = useState('');
  const [readonly, setReadonly] = useState(true);

  const load = async () => {
    try {
      const res = await keyApi.list(owner, name);
      setKeys(res.data.keys || []);
    } catch {} finally { setLoading(false); }
  };

  useEffect(() => { load(); }, [owner, name]);

  const addKey = async (e) => {
    e.preventDefault();
    try {
      await keyApi.create(owner, name, { title, key: keyValue, is_readonly: readonly });
      addToast?.('Key added', 'success');
      setShowForm(false);
      setTitle('');
      setKeyValue('');
      load();
    } catch { addToast?.('Error adding key', 'error'); }
  };

  const removeKey = async (id) => {
    if (!confirm('Delete this deploy key?')) return;
    try { await keyApi.delete(owner, name, id); load(); } catch {}
  };

  if (loading) return <div className="text-center py-20">Loading...</div>;

  return (
    <div className="max-w-3xl mx-auto px-4 py-8">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-dark-100">🔑 Deploy Keys</h1>
        {user && <button onClick={() => setShowForm(!showForm)} className="btn-primary text-sm">Add Key</button>}
      </div>

      {showForm && (
        <motion.form initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} onSubmit={addKey} className="card p-4 mb-6 space-y-3">
          <input value={title} onChange={e => setTitle(e.target.value)} placeholder="Key title" className="input w-full" required />
          <textarea value={keyValue} onChange={e => setKeyValue(e.target.value)} placeholder="ssh-rsa AAA..." className="input w-full font-mono text-xs" rows={4} required />
          <label className="flex items-center space-x-2 text-sm">
            <input type="checkbox" checked={readonly} onChange={e => setReadonly(e.target.checked)} />
            <span>Read-only</span>
          </label>
          <button type="submit" className="btn-primary text-sm">Add Deploy Key</button>
        </motion.form>
      )}

      <div className="space-y-3">
        {keys.map(k => (
          <motion.div key={k.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="card p-4 flex items-center justify-between">
            <div>
              <h3 className="font-medium text-gray-900 dark:text-dark-100">{k.title}</h3>
              <span className="text-xs text-gray-400">{k.fingerprint} {k.is_readonly ? '(read-only)' : '(read/write)'}</span>
            </div>
            <button onClick={() => removeKey(k.id)} className="text-xs text-red-500 hover:underline">Delete</button>
          </motion.div>
        ))}
        {keys.length === 0 && <p className="text-center text-gray-400 py-8">No deploy keys</p>}
      </div>
    </div>
  );
}
