import { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { statuses as statusApi } from '../api';

export default function CommitStatuses() {
  const { owner, name, sha } = useParams();
  const [statuses, setStatuses] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const res = await statusApi.list(owner, name, sha);
        setStatuses(res.data.statuses || []);
      } catch {} finally { setLoading(false); }
    })();
  }, [owner, name, sha]);

  if (loading) return <div className="text-center py-20">Loading...</div>;

  return (
    <div className="max-w-3xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold text-gray-900 dark:text-dark-100 mb-2">✅ Commit Statuses</h1>
      <p className="text-sm text-gray-500 mb-6 font-mono">SHA: {sha}</p>

      {statuses.length === 0 ? (
        <div className="text-center py-16 text-gray-400">
          <span className="text-5xl block mb-4">✅</span>
          <p>No status checks for this commit</p>
        </div>
      ) : (
        <div className="space-y-3">
          {statuses.map((s, i) => (
            <motion.div key={i} initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="card p-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <span className={`w-3 h-3 rounded-full ${s.state === 'success' ? 'bg-green-500' : s.state === 'failure' ? 'bg-red-500' : s.state === 'pending' ? 'bg-yellow-500' : 'bg-gray-400'}`} />
                  <span className="font-medium text-gray-900 dark:text-dark-100">{s.context}</span>
                </div>
                <span className="text-xs text-gray-400">{new Date(s.created_at).toLocaleString()}</span>
              </div>
              {s.description && <p className="text-sm text-gray-500 mt-1 ml-5">{s.description}</p>}
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}
