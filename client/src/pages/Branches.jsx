import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { branches as branchesApi } from '../api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../components/Toast';
import ClickRipple from '../components/ClickRipple';

export default function Branches() {
  const { owner, name } = useParams();
  const { user } = useAuth();
  const { addToast } = useToast() || {};
  const navigate = useNavigate();
  const [branches, setBranches] = useState([]);
  const [defaultBranch, setDefaultBranch] = useState('main');
  const [loading, setLoading] = useState(true);
  const [newName, setNewName] = useState('');

  const load = async () => {
    try { const res = await branchesApi.list(owner, name); setBranches(res.data.branches); setDefaultBranch(res.data.defaultBranch); } catch {} finally { setLoading(false); }
  };
  useEffect(() => { load(); }, [owner, name]);

  const handleCreate = async () => {
    if (!newName.trim()) return;
    try { await branchesApi.create(owner, name, { name: newName }); addToast?.('Branch created', 'success'); setNewName(''); load(); } catch { addToast?.('Error', 'error'); }
  };

  const handleDelete = async (branchName) => {
    if (!confirm(`Delete branch "${branchName}"?`)) return;
    try { await branchesApi.delete(owner, name, branchName); addToast?.('Deleted', 'info'); load(); } catch { addToast?.('Cannot delete default branch', 'error'); }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-6">
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
        <div className="flex items-center space-x-3 mb-6">
          <span className="text-lg">🇵🇰</span>
          <div>
            <h1 className="text-xl font-bold text-gray-900 dark:text-dark-100">Branches</h1>
            <p className="text-xs text-gray-500 dark:text-dark-400">{owner}/{name}</p>
          </div>
        </div>

        {user && (
          <div className="flex space-x-2 mb-6">
            <input type="text" value={newName} onChange={(e) => setNewName(e.target.value)}
              placeholder="New branch name" className="input-field text-sm flex-1" onKeyDown={(e) => e.key === 'Enter' && handleCreate()} />
            <ClickRipple><button onClick={handleCreate} className="btn-primary text-sm px-4 py-2">Create Branch</button></ClickRipple>
          </div>
        )}

        {loading ? (
          <div className="space-y-2">{[...Array(3)].map((_, i) => <div key={i} className="h-14 bg-gray-100 dark:bg-dark-800 rounded-xl animate-pulse" />)}</div>
        ) : (
          <div className="space-y-1">
            {branches.map((b, i) => (
              <motion.div key={b.id || b.name} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.03 }}
                className="card p-4 flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <span className="text-lg">🌿</span>
                  <div>
                    <span className="text-sm font-mono font-medium text-gray-800 dark:text-dark-200">{b.name}</span>
                    {b.name === defaultBranch && <span className="badge bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400 text-[10px] ml-2">default</span>}
                  </div>
                </div>
                <div className="flex items-center space-x-3">
                  <button onClick={() => navigate(`/${owner}/${name}/diff?head=${b.name}&base=${defaultBranch}`)}
                    className="text-xs text-blue-600 hover:underline">Compare</button>
                  {user && b.name !== defaultBranch && (
                    <button onClick={() => handleDelete(b.name)} className="text-xs text-red-500 hover:underline">Delete</button>
                  )}
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </motion.div>
    </div>
  );
}
