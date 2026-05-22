import { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { actionsSecrets as secApi } from '../api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../components/Toast';

export default function ActionsSecrets() {
  const { owner, name } = useParams();
  const { user } = useAuth();
  const { addToast } = useToast() || {};
  const [secrets, setSecrets] = useState([]);
  const [variables, setVariables] = useState([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState('secrets');
  const [showAdd, setShowAdd] = useState(false);
  const [secName, setSecName] = useState('');
  const [secValue, setSecValue] = useState('');

  const load = async () => {
    try {
      const res = await secApi.list(owner, name);
      setSecrets(res.data.secrets || []);
      setVariables(res.data.variables || []);
    } catch {} finally { setLoading(false); }
  };

  useEffect(() => { load(); }, [owner, name]);

  const add = async (e) => {
    e.preventDefault();
    try {
      if (tab === 'secrets') await secApi.createSecret(owner, name, { name: secName, value: secValue });
      else await secApi.createVariable(owner, name, { name: secName, value: secValue });
      addToast?.('Added', 'success');
      setSecName(''); setSecValue(''); setShowAdd(false); load();
    } catch { addToast?.('Error', 'error'); }
  };

  const remove = async (name, isSecret) => {
    try {
      if (isSecret) await secApi.deleteSecret(owner, name);
      else await secApi.deleteVariable(owner, name);
      load();
    } catch {}
  };

  if (loading) return <div className="text-center py-20">Loading...</div>;

  return (
    <div className="max-w-3xl mx-auto px-4 py-8">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-dark-100">🤫 Actions Secrets & Variables</h1>
        {user && <button onClick={() => setShowAdd(!showAdd)} className="btn-primary text-sm">Add</button>}
      </div>

      <div className="flex space-x-1 mb-6 border-b border-gray-200 dark:border-dark-700">
        <button onClick={() => setTab('secrets')} className={`px-4 py-2 text-sm font-medium border-b-2 ${tab === 'secrets' ? 'border-green-600 text-green-700' : 'border-transparent text-gray-500'}`}>Secrets ({secrets.length})</button>
        <button onClick={() => setTab('variables')} className={`px-4 py-2 text-sm font-medium border-b-2 ${tab === 'variables' ? 'border-green-600 text-green-700' : 'border-transparent text-gray-500'}`}>Variables ({variables.length})</button>
      </div>

      {showAdd && (
        <motion.form initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} onSubmit={add} className="card p-4 mb-6 space-y-3">
          <input value={secName} onChange={e => setSecName(e.target.value.toUpperCase())} placeholder={tab === 'secrets' ? 'MY_SECRET' : 'MY_VARIABLE'} className="input w-full font-mono" required />
          <textarea value={secValue} onChange={e => setSecValue(e.target.value)} placeholder="Value" className="input w-full font-mono" rows={2} required />
          <button type="submit" className="btn-primary text-sm">Add {tab === 'secrets' ? 'Secret' : 'Variable'}</button>
        </motion.form>
      )}

      <div className="space-y-2">
        {(tab === 'secrets' ? secrets : variables).map((item, i) => (
          <motion.div key={item.id || i} initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="card p-3 flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <span className="font-mono text-sm font-medium text-gray-900 dark:text-dark-100">{item.name}</span>
              <span className="text-xs text-gray-400">{tab === 'secrets' ? '••••••••' : item.value}</span>
            </div>
            <button onClick={() => remove(item.name, tab === 'secrets')} className="text-xs text-red-500 hover:underline">Delete</button>
          </motion.div>
        ))}
        {(tab === 'secrets' ? secrets : variables).length === 0 && <p className="text-center text-gray-400 py-8">No {tab} yet</p>}
      </div>
    </div>
  );
}
