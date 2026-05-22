import { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { rulesets as ruleApi } from '../api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../components/Toast';

export default function Rulesets() {
  const { owner, name } = useParams();
  const { user } = useAuth();
  const { addToast } = useToast() || {};
  const [rulesets, setRulesets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ name: '', target: 'branch', enforcement: 'active', bypass_mode: 'none' });

  const load = async () => {
    try {
      const res = await ruleApi.list(owner, name);
      setRulesets(res.data.rulesets || []);
    } catch {} finally { setLoading(false); }
  };

  useEffect(() => { load(); }, [owner, name]);

  const create = async (e) => {
    e.preventDefault();
    try {
      await ruleApi.create(owner, name, form);
      addToast?.('Ruleset created', 'success');
      setShowForm(false);
      setForm({ name: '', target: 'branch', enforcement: 'active', bypass_mode: 'none' });
      load();
    } catch { addToast?.('Error', 'error'); }
  };

  const remove = async (id) => {
    if (!confirm('Delete ruleset?')) return;
    try { await ruleApi.delete(owner, name, id); load(); } catch {}
  };

  if (loading) return <div className="text-center py-20">Loading...</div>;

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-dark-100">📜 Rulesets</h1>
        {user && <button onClick={() => setShowForm(!showForm)} className="btn-primary text-sm">New Ruleset</button>}
      </div>

      {showForm && (
        <motion.form initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} onSubmit={create} className="card p-4 mb-6 space-y-3">
          <input value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} placeholder="Ruleset name" className="input w-full" required />
          <div className="grid grid-cols-3 gap-2">
            <select value={form.target} onChange={e => setForm({ ...form, target: e.target.value })} className="input">
              <option value="branch">Branch</option>
              <option value="tag">Tag</option>
            </select>
            <select value={form.enforcement} onChange={e => setForm({ ...form, enforcement: e.target.value })} className="input">
              <option value="active">Active</option>
              <option value="disabled">Disabled</option>
              <option value="evaluate">Evaluate</option>
            </select>
            <select value={form.bypass_mode} onChange={e => setForm({ ...form, bypass_mode: e.target.value })} className="input">
              <option value="none">No bypass</option>
              <option value="repo_admin">Repo admins</option>
              <option value="org_admin">Org admins</option>
            </select>
          </div>
          <button type="submit" className="btn-primary text-sm">Create Ruleset</button>
        </motion.form>
      )}

      <div className="space-y-3">
        {rulesets.map(r => (
          <motion.div key={r.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="card p-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-medium text-gray-900 dark:text-dark-100">{r.name}</h3>
                <div className="flex items-center space-x-2 text-xs text-gray-400 mt-1">
                  <span className={`px-2 py-0.5 rounded-full ${r.target === 'branch' ? 'bg-blue-100 text-blue-700' : 'bg-purple-100 text-purple-700'}`}>{r.target}</span>
                  <span className={`px-2 py-0.5 rounded-full ${r.enforcement === 'active' ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'}`}>{r.enforcement}</span>
                </div>
              </div>
              {user && <button onClick={() => remove(r.id)} className="text-xs text-red-500 hover:underline">Delete</button>}
            </div>
          </motion.div>
        ))}
        {rulesets.length === 0 && <p className="text-center text-gray-400 py-8">No rulesets yet</p>}
      </div>
    </div>
  );
}
