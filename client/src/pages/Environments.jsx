import { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { environments as envApi } from '../api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../components/Toast';

export default function Environments() {
  const { owner, name } = useParams();
  const { user } = useAuth();
  const { addToast } = useToast() || {};
  const [environments, setEnvironments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ name: '', wait_timer: 0, required_reviewers: 0, deployment_branch: '*' });
  const [editing, setEditing] = useState(null);

  const load = async () => {
    try {
      const res = await envApi.list(owner, name);
      setEnvironments(res.data.environments || []);
    } catch {} finally { setLoading(false); }
  };

  useEffect(() => { load(); }, [owner, name]);

  const create = async (e) => {
    e.preventDefault();
    try {
      await envApi.create(owner, name, form);
      addToast?.('Environment created', 'success');
      setShowForm(false);
      setForm({ name: '', wait_timer: 0, required_reviewers: 0, deployment_branch: '*' });
      load();
    } catch { addToast?.('Error', 'error'); }
  };

  const update = async (id) => {
    try {
      await envApi.update(owner, name, id, { wait_timer: form.wait_timer, required_reviewers: form.required_reviewers, deployment_branch: form.deployment_branch });
      addToast?.('Updated', 'success');
      setEditing(null);
      load();
    } catch { addToast?.('Error', 'error'); }
  };

  const remove = async (id) => {
    if (!confirm('Delete this environment?')) return;
    try { await envApi.delete(owner, name, id); load(); } catch {}
  };

  if (loading) return <div className="text-center py-20">Loading...</div>;

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-dark-100">🌍 Environments</h1>
        {user && <button onClick={() => { setShowForm(!showForm); setEditing(null); }} className="btn-primary text-sm">New Environment</button>}
      </div>

      {showForm && (
        <motion.form initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} onSubmit={editing ? (e) => { e.preventDefault(); update(editing); } : create} className="card p-4 mb-6 space-y-3">
          <input value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} placeholder="Environment name" className="input w-full" required disabled={!!editing} />
          <div className="grid grid-cols-3 gap-2">
            <div>
              <label className="block text-xs text-gray-500 mb-1">Wait timer (minutes)</label>
              <input type="number" min="0" value={form.wait_timer} onChange={e => setForm({ ...form, wait_timer: parseInt(e.target.value) || 0 })} className="input w-full" />
            </div>
            <div>
              <label className="block text-xs text-gray-500 mb-1">Required reviewers</label>
              <input type="number" min="0" value={form.required_reviewers} onChange={e => setForm({ ...form, required_reviewers: parseInt(e.target.value) || 0 })} className="input w-full" />
            </div>
            <div>
              <label className="block text-xs text-gray-500 mb-1">Deployment branch</label>
              <input value={form.deployment_branch} onChange={e => setForm({ ...form, deployment_branch: e.target.value })} className="input w-full" />
            </div>
          </div>
          <button type="submit" className="btn-primary text-sm">{editing ? 'Update' : 'Create'}</button>
        </motion.form>
      )}

      <div className="space-y-3">
        {environments.map(env => (
          <motion.div key={env.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="card p-4">
            <div className="flex items-center justify-between">
              <div>
                <div className="flex items-center space-x-2">
                  <span className="text-lg">🌍</span>
                  <h3 className="font-medium text-gray-900 dark:text-dark-100">{env.name}</h3>
                </div>
                <div className="flex items-center space-x-3 text-xs text-gray-400 mt-1 ml-7">
                  <span>Wait: {env.wait_timer}m</span>
                  <span>Reviewers: {env.required_reviewers}</span>
                  <span>Branch: {env.deployment_branch}</span>
                </div>
              </div>
              {user && (
                <div className="flex space-x-2">
                  <button onClick={() => { setEditing(env.id); setForm({ name: env.name, wait_timer: env.wait_timer, required_reviewers: env.required_reviewers, deployment_branch: env.deployment_branch }); setShowForm(true); }} className="text-xs text-blue-500 hover:underline">Edit</button>
                  <button onClick={() => remove(env.id)} className="text-xs text-red-500 hover:underline">Delete</button>
                </div>
              )}
            </div>
          </motion.div>
        ))}
        {environments.length === 0 && <p className="text-center text-gray-400 py-8">No environments yet</p>}
      </div>
    </div>
  );
}
