import { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { actionsRunners as runnerApi } from '../api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../components/Toast';

export default function ActionsRunners() {
  const { owner, name } = useParams();
  const { user } = useAuth();
  const { addToast } = useToast() || {};
  const [runners, setRunners] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [rName, setRName] = useState('');
  const [rOs, setROs] = useState('linux');
  const [rLabels, setRLabels] = useState('');

  const load = async () => {
    try {
      const res = await runnerApi.list(owner, name);
      setRunners(res.data.runners || []);
    } catch {} finally { setLoading(false); }
  };

  useEffect(() => { load(); }, [owner, name]);

  const add = async (e) => {
    e.preventDefault();
    try {
      await runnerApi.create(owner, name, { name: rName, os: rOs, labels: rLabels });
      addToast?.('Runner added', 'success');
      setRName(''); setShowForm(false); load();
    } catch { addToast?.('Error', 'error'); }
  };

  const remove = async (id) => {
    try { await runnerApi.delete(owner, name, id); load(); } catch {}
  };

  if (loading) return <div className="text-center py-20">Loading...</div>;

  const statusColors = { online: 'bg-green-100 text-green-700', offline: 'bg-gray-100 text-gray-500', busy: 'bg-yellow-100 text-yellow-700' };

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-dark-100">🏃 Self-Hosted Runners</h1>
        {user && <button onClick={() => setShowForm(!showForm)} className="btn-primary text-sm">Add Runner</button>}
      </div>

      {showForm && (
        <motion.form initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} onSubmit={add} className="card p-4 mb-6 space-y-3">
          <input value={rName} onChange={e => setRName(e.target.value)} placeholder="Runner name" className="input w-full" required />
          <div className="grid grid-cols-2 gap-2">
            <select value={rOs} onChange={e => setROs(e.target.value)} className="input">
              <option value="linux">Linux</option>
              <option value="windows">Windows</option>
              <option value="macos">macOS</option>
            </select>
            <input value={rLabels} onChange={e => setRLabels(e.target.value)} placeholder="Labels (comma-separated)" className="input" />
          </div>
          <button type="submit" className="btn-primary text-sm">Add Runner</button>
        </motion.form>
      )}

      <div className="space-y-3">
        {runners.map(r => (
          <motion.div key={r.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="card p-4 flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <span className="text-xl">🖥️</span>
              <div>
                <h3 className="font-medium text-gray-900 dark:text-dark-100">{r.name}</h3>
                <div className="flex items-center space-x-2 text-xs text-gray-400">
                  <span className={`px-2 py-0.5 rounded-full ${statusColors[r.status] || 'bg-gray-100'}`}>{r.status}</span>
                  <span>{r.os}</span>
                  {r.labels && <span>| {r.labels}</span>}
                </div>
              </div>
            </div>
            {user && <button onClick={() => remove(r.id)} className="text-xs text-red-500 hover:underline">Remove</button>}
          </motion.div>
        ))}
        {runners.length === 0 && <p className="text-center text-gray-400 py-8">No runners configured</p>}
      </div>
    </div>
  );
}
