import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { tokens as tokensApi } from '../api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../components/Toast';
import ClickRipple from '../components/ClickRipple';

export default function AccessTokens() {
  const { user } = useAuth();
  const { addToast } = useToast() || {};
  const [tokens, setTokens] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ name: '', scopes: 'repo,user' });
  const [newToken, setNewToken] = useState(null);

  const load = async () => {
    try { const res = await tokensApi.list(); setTokens(res.data.tokens); } catch {} finally { setLoading(false); }
  };
  useEffect(() => { load(); }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    if (!form.name) return;
    try {
      const res = await tokensApi.create(form);
      setNewToken(res.data.token);
      addToast?.('Token created! Copy it now — you won\'t see it again.', 'success');
      setShowForm(false); setForm({ name: '', scopes: 'repo,user' }); load();
    } catch { addToast?.('Error', 'error'); }
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete this token? Any services using it will lose access.')) return;
    try { await tokensApi.delete(id); addToast?.('Token deleted', 'info'); load(); } catch {}
  };

  return (
    <div className="max-w-3xl mx-auto px-4 py-8">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center space-x-3">
            <span className="text-lg">🇵🇰</span>
            <h1 className="text-2xl font-bold text-gray-900 dark:text-dark-100">Personal Access Tokens</h1>
          </div>
          <ClickRipple>
            <button onClick={() => { setNewToken(null); setShowForm(!showForm); }}
              className="btn-primary text-sm px-4 py-2">{showForm ? 'Cancel' : 'Generate Token'}</button>
          </ClickRipple>
        </div>

        <AnimatePresence>
          {newToken && (
            <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
              className="bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 rounded-xl p-4 mb-6">
              <p className="text-xs font-bold text-yellow-800 dark:text-yellow-400 mb-2">⚠️ Copy your token now!</p>
              <code className="block p-3 bg-yellow-100 dark:bg-yellow-900/30 rounded-lg text-xs font-mono break-all select-all">
                {newToken.token}
              </code>
              <p className="text-xs text-yellow-700 dark:text-yellow-500 mt-2">You won't be able to see this again.</p>
            </motion.div>
          )}
        </AnimatePresence>

        <AnimatePresence>
          {showForm && (
            <motion.form initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }}
              onSubmit={handleCreate} className="card p-4 mb-6 overflow-hidden space-y-3">
              <input type="text" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="Token name (e.g. my-dev-machine)" className="input-field text-sm" required />
              <div>
                <label className="text-xs font-medium text-gray-600 dark:text-dark-400 mb-1 block">Scopes</label>
                <div className="flex flex-wrap gap-2">
                  {['repo', 'user', 'gist', 'notifications'].map((s) => (
                    <button key={s} type="button" onClick={() => {
                      const scopes = form.scopes.split(',').filter(Boolean);
                      const idx = scopes.indexOf(s);
                      if (idx > -1) scopes.splice(idx, 1); else scopes.push(s);
                      setForm({ ...form, scopes: scopes.join(',') });
                    }} className={`px-2 py-1 rounded-lg text-xs border transition-all ${form.scopes.includes(s) ? 'bg-green-600 text-white border-green-600' : 'bg-gray-100 dark:bg-dark-800 text-gray-600 dark:text-dark-300'}`}>{s}</button>
                  ))}
                </div>
              </div>
              <ClickRipple className="w-full"><button type="submit" className="btn-primary w-full text-sm py-2">Generate</button></ClickRipple>
            </motion.form>
          )}
        </AnimatePresence>

        {loading ? (
          <div className="space-y-2">{[...Array(2)].map((_, i) => <div key={i} className="h-16 bg-gray-100 dark:bg-dark-800 rounded-xl animate-pulse" />)}</div>
        ) : tokens.length === 0 ? (
          <div className="card p-12 text-center text-gray-400 dark:text-dark-500">
            <span className="text-4xl block mb-2">🔑</span>
            <p>No personal access tokens. Generate one for API access!</p>
          </div>
        ) : (
          <div className="space-y-2">
            {tokens.map((t, i) => (
              <motion.div key={t.id} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.03 }}
                className="card p-4 flex items-center justify-between">
                <div>
                  <span className="text-sm font-medium text-gray-800 dark:text-dark-200">{t.name}</span>
                  <div className="flex items-center space-x-2 mt-1">
                    <span className="text-[10px] text-gray-400 dark:text-dark-500">{t.scopes}</span>
                    {t.last_used && <span className="text-[10px] text-gray-400">Last used: {new Date(t.last_used).toLocaleDateString()}</span>}
                    <span className="text-[10px] text-gray-400">Created {new Date(t.created_at).toLocaleDateString()}</span>
                  </div>
                </div>
                <button onClick={() => handleDelete(t.id)} className="text-xs text-red-500 hover:underline">Delete</button>
              </motion.div>
            ))}
          </div>
        )}
      </motion.div>
    </div>
  );
}
