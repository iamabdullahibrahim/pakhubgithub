import { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { milestones as milestonesApi } from '../api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../components/Toast';
import ClickRipple from '../components/ClickRipple';

export default function Milestones() {
  const { owner, name } = useParams();
  const { user } = useAuth();
  const { addToast } = useToast() || {};
  const [milestones, setMilestones] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({ title: '', description: '', due_date: '' });
  const [filter, setFilter] = useState('open');

  const load = async () => {
    try { const res = await milestonesApi.list(owner, name, filter); setMilestones(res.data.milestones); } catch {} finally { setLoading(false); }
  };
  useEffect(() => { load(); }, [owner, name, filter]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.title) return;
    try {
      if (editing) { await milestonesApi.update(owner, name, editing.id, form); addToast?.('Milestone updated', 'success'); }
      else { await milestonesApi.create(owner, name, form); addToast?.('Milestone created', 'success'); }
      setShowForm(false); setEditing(null); setForm({ title: '', description: '', due_date: '' });
      load();
    } catch { addToast?.('Error', 'error'); }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-6">
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center space-x-3">
            <span className="text-lg">🇵🇰</span>
            <div>
              <h1 className="text-xl font-bold text-gray-900 dark:text-dark-100">Milestones</h1>
              <p className="text-xs text-gray-500 dark:text-dark-400">{owner}/{name}</p>
            </div>
          </div>
          <ClickRipple>
            <button onClick={() => { setEditing(null); setForm({ title: '', description: '', due_date: '' }); setShowForm(!showForm); }}
              className="btn-primary text-sm px-4 py-2">{showForm ? 'Cancel' : 'New Milestone'}</button>
          </ClickRipple>
        </div>

        <div className="flex space-x-2 mb-4">
          {['open', 'closed'].map((s) => (
            <button key={s} onClick={() => setFilter(s)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${filter === s ? 'bg-green-600 text-white' : 'bg-gray-100 dark:bg-dark-800 text-gray-600 dark:text-dark-300'}`}>
              {s === 'open' ? 'Open' : 'Closed'}
            </button>
          ))}
        </div>

        <AnimatePresence>
          {showForm && (
            <motion.form initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }}
              onSubmit={handleSubmit} className="card p-4 mb-6 overflow-hidden space-y-3">
              <input type="text" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })}
                placeholder="Milestone title" className="input-field text-sm" required />
              <textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })}
                placeholder="Description" className="input-field text-sm" rows={2} />
              <input type="date" value={form.due_date} onChange={(e) => setForm({ ...form, due_date: e.target.value })}
                className="input-field text-sm" />
              <ClickRipple className="w-full">
                <button type="submit" className="btn-primary w-full text-sm py-2">{editing ? 'Update' : 'Create'}</button>
              </ClickRipple>
            </motion.form>
          )}
        </AnimatePresence>

        {loading ? (
          <div className="space-y-2">{[...Array(3)].map((_, i) => <div key={i} className="h-20 bg-gray-100 dark:bg-dark-800 rounded-xl animate-pulse" />)}</div>
        ) : milestones.length === 0 ? (
          <div className="card p-12 text-center text-gray-400 dark:text-dark-500">
            <span className="text-4xl block mb-2">🎯</span>
            <p>No milestones yet</p>
          </div>
        ) : (
          <div className="space-y-3">
            {milestones.map((m, i) => {
              const total = m.open_issues + m.closed_issues;
              const pct = total > 0 ? Math.round((m.closed_issues / total) * 100) : 0;
              return (
                <motion.div key={m.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}
                  className="card p-4">
                  <div className="flex items-start justify-between">
                    <div>
                      <h3 className="text-sm font-semibold text-gray-800 dark:text-dark-200">{m.title}</h3>
                      <p className="text-xs text-gray-500 dark:text-dark-400 mt-0.5">{m.description}</p>
                      <div className="flex items-center space-x-3 mt-2 text-xs text-gray-400 dark:text-dark-500">
                        <span>{total} issues ({m.closed_issues} closed)</span>
                        {m.due_date && <span>Due {new Date(m.due_date).toLocaleDateString('en-PK')}</span>}
                      </div>
                    </div>
                    <div className="flex items-center space-x-2">
                      <div className="w-24 h-2 bg-gray-200 dark:bg-dark-700 rounded-full overflow-hidden">
                        <div className="h-full bg-green-500 rounded-full transition-all" style={{ width: `${pct}%` }} />
                      </div>
                      <span className="text-xs text-gray-500 dark:text-dark-400">{pct}%</span>
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </div>
        )}
      </motion.div>
    </div>
  );
}
