import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { workflows as wfApi } from '../api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../components/Toast';

export default function Workflows() {
  const { owner, name } = useParams();
  const { user } = useAuth();
  const { addToast } = useToast() || {};
  const [workflows, setWorkflows] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    try {
      const res = await wfApi.list(owner, name);
      setWorkflows(res.data.workflows || []);
    } catch {} finally { setLoading(false); }
  };

  useEffect(() => { load(); }, [owner, name]);

  const trigger = async (id) => {
    try {
      await wfApi.trigger(owner, name, id);
      addToast?.('Workflow triggered!', 'success');
      load();
    } catch { addToast?.('Error triggering workflow', 'error'); }
  };

  if (loading) return <div className="text-center py-20">Loading...</div>;

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold text-gray-900 dark:text-dark-100 mb-6">⚡ Actions / Workflows</h1>
      {workflows.length === 0 ? (
        <div className="text-center py-16 text-gray-400">
          <span className="text-5xl block mb-4">⚡</span>
          <p>No workflows yet. Create a .github/workflows/*.yml file to get started.</p>
          <Link to={`/${owner}/${name}/edit`} className="btn-primary mt-4 inline-block text-sm">Create Workflow</Link>
        </div>
      ) : (
        <div className="space-y-3">
          {workflows.map(wf => (
            <motion.div key={wf.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="card p-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-medium text-gray-900 dark:text-dark-100">{wf.name}</h3>
                  <span className="text-xs text-gray-400">{wf.filename}</span>
                  {wf.last_status && (
                    <span className={`ml-2 text-xs px-2 py-0.5 rounded-full ${wf.last_status === 'success' ? 'bg-green-100 text-green-700' : wf.last_status === 'failure' ? 'bg-red-100 text-red-700' : 'bg-yellow-100 text-yellow-700'}`}>{wf.last_status}</span>
                  )}
                </div>
                <div className="flex space-x-2">
                  <button onClick={() => trigger(wf.id)} className="btn-primary text-xs">Run</button>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}
