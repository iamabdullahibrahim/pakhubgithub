import { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { webhooks as webhooksApi } from '../api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../components/Toast';
import ClickRipple from '../components/ClickRipple';

const EVENT_OPTIONS = ['push', 'pull_request', 'issues', 'star', 'fork', 'release', 'wiki', '*'];

export default function WebhookSettings() {
  const { owner, name } = useParams();
  const { user } = useAuth();
  const { addToast } = useToast() || {};
  const [hooks, setHooks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ url: '', secret: '', events: 'push' });

  const load = async () => {
    try { const res = await webhooksApi.list(owner, name); setHooks(res.data.webhooks); } catch {} finally { setLoading(false); }
  };
  useEffect(() => { load(); }, [owner, name]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.url) return;
    try {
      await webhooksApi.create(owner, name, form);
      addToast?.('Webhook created', 'success');
      setShowForm(false); setForm({ url: '', secret: '', events: 'push' }); load();
    } catch { addToast?.('Error creating webhook', 'error'); }
  };

  const toggleActive = async (hook) => {
    try { await webhooksApi.update(owner, name, hook.id, { is_active: !hook.is_active }); load(); } catch {}
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete webhook?')) return;
    try { await webhooksApi.delete(owner, name, id); addToast?.('Deleted', 'info'); load(); } catch {}
  };

  return (
    <div className="max-w-3xl mx-auto px-4 py-6">
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center space-x-3">
            <span className="text-lg">🇵🇰</span>
            <div>
              <h1 className="text-xl font-bold text-gray-900 dark:text-dark-100">Webhooks</h1>
              <p className="text-xs text-gray-500 dark:text-dark-400">{owner}/{name}</p>
            </div>
          </div>
          <ClickRipple>
            <button onClick={() => setShowForm(!showForm)} className="btn-primary text-sm px-4 py-2">{showForm ? 'Cancel' : 'Add Webhook'}</button>
          </ClickRipple>
        </div>

        <AnimatePresence>
          {showForm && (
            <motion.form initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }}
              onSubmit={handleSubmit} className="card p-4 mb-6 overflow-hidden space-y-3">
              <input type="url" value={form.url} onChange={(e) => setForm({ ...form, url: e.target.value })}
                placeholder="Payload URL (https://...)" className="input-field text-sm" required />
              <input type="text" value={form.secret} onChange={(e) => setForm({ ...form, secret: e.target.value })}
                placeholder="Secret (optional)" className="input-field text-sm" />
              <div>
                <label className="text-xs font-medium text-gray-600 dark:text-dark-400 mb-1 block">Events</label>
                <div className="flex flex-wrap gap-2">
                  {EVENT_OPTIONS.map((e) => (
                    <button key={e} type="button" onClick={() => setForm({ ...form, events: e })}
                      className={`px-2 py-1 rounded-lg text-xs border transition-all ${form.events === e ? 'bg-green-600 text-white border-green-600' : 'bg-gray-100 dark:bg-dark-800 text-gray-600 dark:text-dark-300 border-gray-200 dark:border-dark-700'}`}>
                      {e === '*' ? 'All Events' : e}
                    </button>
                  ))}
                </div>
              </div>
              <ClickRipple className="w-full">
                <button type="submit" className="btn-primary w-full text-sm py-2">Create Webhook</button>
              </ClickRipple>
            </motion.form>
          )}
        </AnimatePresence>

        {loading ? (
          <div className="space-y-2">{[...Array(2)].map((_, i) => <div key={i} className="h-16 bg-gray-100 dark:bg-dark-800 rounded-xl animate-pulse" />)}</div>
        ) : hooks.length === 0 ? (
          <div className="card p-12 text-center text-gray-400 dark:text-dark-500">
            <span className="text-4xl block mb-2">🔗</span>
            <p>No webhooks configured</p>
          </div>
        ) : (
          <div className="space-y-2">
            {hooks.map((h, i) => (
              <motion.div key={h.id} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.05 }}
                className="card p-4 flex items-center justify-between">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center space-x-2">
                    <span className={`w-2 h-2 rounded-full ${h.is_active ? 'bg-green-500' : 'bg-gray-400'}`} />
                    <span className="text-sm font-mono text-gray-800 dark:text-dark-200 truncate">{h.url}</span>
                    <span className="badge bg-gray-100 dark:bg-dark-700 text-xs">{h.events === '*' ? 'All' : h.events}</span>
                  </div>
                  {h.secret && <p className="text-[10px] text-gray-400 mt-1">Has secret</p>}
                </div>
                <div className="flex items-center space-x-2 ml-3">
                  <button onClick={() => toggleActive(h)}
                    className={`text-xs px-2 py-1 rounded-lg border transition-all ${h.is_active ? 'text-yellow-600 border-yellow-200 hover:bg-yellow-50' : 'text-green-600 border-green-200 hover:bg-green-50'}`}>
                    {h.is_active ? 'Disable' : 'Enable'}
                  </button>
                  <button onClick={() => handleDelete(h.id)} className="text-xs text-red-500 hover:underline">Delete</button>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </motion.div>
    </div>
  );
}
