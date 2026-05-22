import { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { dependencies as depApi } from '../api';

export default function Dependencies() {
  const { owner, name } = useParams();
  const [deps, setDeps] = useState({});
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const res = await depApi.list(owner, name);
        setDeps(res.data.dependencies || {});
        setTotal(res.data.total || 0);
      } catch {} finally { setLoading(false); }
    })();
  }, [owner, name]);

  if (loading) return <div className="text-center py-20">Loading...</div>;

  const ecosystems = Object.entries(deps);

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <div className="flex items-center space-x-2 mb-6">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-dark-100">📦 Dependencies</h1>
        <span className="text-sm text-gray-400">({total} total)</span>
      </div>

      {ecosystems.length === 0 ? (
        <div className="text-center py-16 text-gray-400">
          <span className="text-5xl block mb-4">📦</span>
          <p>No dependency files detected</p>
        </div>
      ) : (
        <div className="space-y-6">
          {ecosystems.map(([eco, pkgs]) => (
            <motion.div key={eco} initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="card">
              <div className="px-4 py-3 border-b border-gray-200 dark:border-dark-700 bg-gray-50 dark:bg-dark-800">
                <h3 className="font-semibold text-gray-900 dark:text-dark-100 text-sm uppercase">{eco}</h3>
              </div>
              <div className="divide-y divide-gray-100 dark:divide-dark-700">
                {pkgs.map((pkg, i) => (
                  <div key={i} className="px-4 py-2.5 flex items-center justify-between text-sm">
                    <span className="font-medium text-gray-700 dark:text-dark-200">{pkg.package_name}</span>
                    <div className="flex items-center space-x-2">
                      <span className="text-gray-400">{pkg.version}</span>
                      {pkg.is_dev === 1 && <span className="text-xs bg-gray-100 dark:bg-dark-700 px-1.5 py-0.5 rounded">dev</span>}
                    </div>
                  </div>
                ))}
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}
