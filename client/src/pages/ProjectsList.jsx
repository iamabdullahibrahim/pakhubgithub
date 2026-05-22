import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { projects as projectsApi } from '../api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../components/Toast';
import ClickRipple from '../components/ClickRipple';

export default function ProjectsList() {
  const { owner, name } = useParams();
  const { user } = useAuth();
  const { addToast } = useToast() || {};
  const [boards, setBoards] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ name: '', description: '' });

  const load = async () => {
    try { const res = await projectsApi.list(owner, name); setBoards(res.data.boards); } catch {} finally { setLoading(false); }
  };
  useEffect(() => { load(); }, [owner, name]);

  const handleCreate = async (e) => {
    e.preventDefault();
    if (!form.name) return;
    try {
      const res = await projectsApi.create(owner, name, form);
      addToast?.('Project board created!', 'success');
      setShowForm(false); setForm({ name: '', description: '' }); load();
    } catch { addToast?.('Error', 'error'); }
  };

  return (
    <div className="max-w-5xl mx-auto px-4 py-6">
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center space-x-3">
            <span className="text-lg">🇵🇰</span>
            <div>
              <h1 className="text-xl font-bold text-gray-900 dark:text-dark-100">Projects</h1>
              <p className="text-xs text-gray-500 dark:text-dark-400">{owner}/{name}</p>
            </div>
          </div>
          {user && <ClickRipple>
            <button onClick={() => setShowForm(!showForm)} className="btn-primary text-sm px-4 py-2">{showForm ? 'Cancel' : 'New Project'}</button>
          </ClickRipple>}
        </div>

        {showForm && (
          <form onSubmit={handleCreate} className="card p-4 mb-6 space-y-3">
            <input type="text" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder="Project board name" className="input-field text-sm" required />
            <textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })}
              placeholder="Description" className="input-field text-sm" rows={2} />
            <ClickRipple className="w-full"><button type="submit" className="btn-primary w-full text-sm py-2">Create Board</button></ClickRipple>
          </form>
        )}

        {loading ? (
          <div className="space-y-2">{[...Array(3)].map((_, i) => <div key={i} className="h-16 bg-gray-100 dark:bg-dark-800 rounded-xl animate-pulse" />)}</div>
        ) : boards.length === 0 ? (
          <div className="card p-12 text-center text-gray-400 dark:text-dark-500">
            <span className="text-4xl block mb-2">📋</span>
            <p>No project boards yet</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {boards.map((b, i) => (
              <motion.div key={b.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}>
                <Link to={`/${owner}/${name}/projects/${b.id}`} className="card p-5 block hover:shadow-md transition-all group">
                  <div className="flex items-center space-x-3">
                    <span className="text-2xl">📋</span>
                    <div>
                      <h3 className="text-sm font-semibold text-gray-800 dark:text-dark-200 group-hover:text-green-600 transition-colors">{b.name}</h3>
                      {b.description && <p className="text-xs text-gray-500 dark:text-dark-400 mt-0.5">{b.description}</p>}
                    </div>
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
