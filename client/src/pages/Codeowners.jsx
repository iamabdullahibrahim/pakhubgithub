import { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { codeowners as coApi } from '../api';

export default function Codeowners() {
  const { owner, name } = useParams();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const res = await coApi.get(owner, name);
        setData(res.data.codeowners);
      } catch {} finally { setLoading(false); }
    })();
  }, [owner, name]);

  if (loading) return <div className="text-center py-20">Loading...</div>;

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold text-gray-900 dark:text-dark-100 mb-6">👥 CODEOWNERS</h1>

      {!data ? (
        <div className="text-center py-16 text-gray-400">
          <span className="text-5xl block mb-4">👥</span>
          <p className="mb-2">No CODEOWNERS file found.</p>
          <p className="text-sm">Create a <code>CODEOWNERS</code> file in the root or <code>.github/</code> directory.</p>
        </div>
      ) : (
        <div className="card overflow-hidden">
          <div className="px-4 py-3 border-b border-gray-200 dark:border-dark-700 bg-gray-50 dark:bg-dark-800 flex items-center justify-between">
            <span className="text-sm font-medium text-gray-500">{data.path}</span>
            <span className="text-xs text-gray-400">{data.size} bytes</span>
          </div>
          <pre className="p-4 text-sm overflow-x-auto">{data.content}</pre>
        </div>
      )}
    </div>
  );
}
