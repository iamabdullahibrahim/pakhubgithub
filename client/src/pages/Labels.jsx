import { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { labels as labelsApi } from '../api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../components/Toast';
import ClickRipple from '../components/ClickRipple';

const PRESET_COLORS = ['#0366d6', '#28a745', '#d73a4a', '#6f42c1', '#e4e669', '#f66a0a', '#1598b2', '#7057ff', '#b08800', '#008672', '#d876e3', '#cfd3d7'];

export default function Labels() {
  const { owner, name } = useParams();
  const { user } = useAuth();
  const { addToast } = useToast() || {};
  const [labels, setLabels] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({ name: '', color: '#0366d6', description: '' });

  const loadLabels = async () => {
    try { const res = await labelsApi.list(owner, name); setLabels(res.data.labels); } catch {} finally { setLoading(false); }
  };
  useEffect(() => { loadLabels(); }, [owner, name]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.name) return;
    try {
      if (editing) {
        await labelsApi.update(owner, name, editing.id, form);
        addToast?.('Label updated', 'success');
      } else {
        await labelsApi.create(owner, name, form);
        addToast?.('Label created', 'success');
      }
      setShowForm(false); setEditing(null); setForm({ name: '', color: '#0366d6', description: '' });
      loadLabels();
    } catch { addToast?.('Error saving label', 'error'); }
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete this label?')) return;
    try { await labelsApi.delete(owner, name, id); addToast?.('Label deleted', 'info'); loadLabels(); } catch {}
  };

  const handleEdit = (label) => {
    setEditing(label); setForm({ name: label.name, color: label.color, description: label.description }); setShowForm(true);
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-6">
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center space-x-3">
            <span className="text-lg">🇵🇰</span>
            <div>
              <h1 className="text-xl font-bold text-gray-900 dark:text-dark-100">Labels</h1>
              <p className="text-xs text-gray-500 dark:text-dark-400">{owner}/{name}</p>
            </div>
          </div>
          <ClickRipple>
            <button onClick={() => { setEditing(null); setForm({ name: '', color: '#0366d6', description: '' }); setShowForm(!showForm); }}
              className="btn-primary text-sm px-4 py-2">{showForm ? 'Cancel' : 'New Label'}</button>
          </ClickRipple>
        </div>

        <AnimatePresence>
          {showForm && (
            <motion.form initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }}
              onSubmit={handleSubmit} className="card p-4 mb-6 overflow-hidden space-y-3">
              <div className="flex items-center space-x-3">
                <div className="w-8 h-8 rounded-full border-2 border-gray-200 dark:border-dark-600" style={{ backgroundColor: form.color }} />
                <input type="text" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder="Label name" className="input-field flex-1 text-sm" required />
              </div>
              <div className="flex flex-wrap gap-1.5">
                {PRESET_COLORS.map((c) => (
                  <button key={c} type="button" onClick={() => setForm({ ...form, color: c })}
                    className={`w-6 h-6 rounded-full border-2 transition-all ${form.color === c ? 'border-gray-800 dark:border-white scale-125' : 'border-transparent'}`}
                    style={{ backgroundColor: c }} />
                ))}
                <input type="color" value={form.color} onChange={(e) => setForm({ ...form, color: e.target.value })}
                  className="w-6 h-6 rounded-full border-0 cursor-pointer" />
              </div>
              <input type="text" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })}
                placeholder="Description (optional)" className="input-field text-sm" />
              <ClickRipple className="w-full">
                <button type="submit" className="btn-primary w-full text-sm py-2">
                  {editing ? 'Update Label' : 'Create Label'}
                </button>
              </ClickRipple>
            </motion.form>
          )}
        </AnimatePresence>

        {loading ? (
          <div className="space-y-2">{[...Array(5)].map((_, i) => <div key={i} className="h-14 bg-gray-100 dark:bg-dark-800 rounded-xl animate-pulse" />)}</div>
        ) : labels.length === 0 ? (
          <div className="card p-12 text-center text-gray-400 dark:text-dark-500">
            <span className="text-4xl block mb-2">🏷️</span>
            <p>No labels yet</p>
          </div>
        ) : (
          <div className="space-y-2">
            {labels.map((label, i) => (
              <motion.div key={label.id} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.03 }}
                className="card p-4 flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <span className="w-4 h-4 rounded-full" style={{ backgroundColor: label.color }} />
                  <div>
                    <span className="text-sm font-medium text-gray-800 dark:text-dark-200">{label.name}</span>
                    {label.description && <span className="text-xs text-gray-400 dark:text-dark-500 ml-2">{label.description}</span>}
                  </div>
                </div>
                <div className="flex space-x-2">
                  <button onClick={() => handleEdit(label)} className="text-xs text-blue-600 hover:underline">Edit</button>
                  <button onClick={() => handleDelete(label.id)} className="text-xs text-red-500 hover:underline">Delete</button>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </motion.div>
    </div>
  );
}
