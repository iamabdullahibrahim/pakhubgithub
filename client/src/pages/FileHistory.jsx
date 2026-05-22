import { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { history as historyApi } from '../api';

export default function FileHistory() {
  const { owner, name } = useParams();
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const path = new URLSearchParams(window.location.search).get('path') || '';

  useEffect(() => {
    if (!path) { setLoading(false); return; }
    historyApi.get(owner, name, path)
      .then((res) => setHistory(res.data.history))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [owner, name, path]);

  const actionIcons = { create: '➕', update: '✏️', delete: '🗑️', rename: '📝' };

  return (
    <div className="max-w-4xl mx-auto px-4 py-6">
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
        <div className="flex items-center space-x-3 mb-6">
          <span className="text-lg">🇵🇰</span>
          <div>
            <h1 className="text-xl font-bold text-gray-900 dark:text-dark-100">File History</h1>
            <p className="text-xs text-gray-500 dark:text-dark-400">/{path}</p>
          </div>
        </div>

        {loading ? (
          <div className="space-y-3">
            {[...Array(5)].map((_, i) => <div key={i} className="h-16 bg-gray-100 dark:bg-dark-800 rounded-xl animate-pulse" />)}
          </div>
        ) : history.length === 0 ? (
          <div className="card p-12 text-center text-gray-400 dark:text-dark-500">
            <span className="text-4xl block mb-2">📜</span>
            <p>No history available</p>
          </div>
        ) : (
          <div className="space-y-2">
            {history.map((h, i) => (
              <motion.div key={h.id} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.03 }}
                className="card p-4 flex items-start space-x-3">
                <span className="text-lg mt-0.5">{actionIcons[h.action] || '📄'}</span>
                <div className="flex-1">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-medium text-gray-500 dark:text-dark-400 uppercase">{h.action}</span>
                    <span className="text-xs text-gray-400 dark:text-dark-500">{new Date(h.created_at).toLocaleString('en-PK')}</span>
                  </div>
                  <p className="text-sm text-gray-800 dark:text-dark-200 mt-1">{h.message || h.file_path}</p>
                  <p className="text-xs text-gray-400 dark:text-dark-500 mt-0.5">by {h.author_name}</p>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </motion.div>
    </div>
  );
}
