import { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { diff as diffApi } from '../api';

export default function DiffView() {
  const { owner, name } = useParams();
  const [diffs, setDiffs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [base, setBase] = useState('');
  const [head, setHead] = useState('');
  const [filterFile, setFilterFile] = useState('');

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const b = params.get('base') || 'main';
    const h = params.get('head') || '';
    setBase(b); setHead(h);
    if (h) {
      diffApi.get(owner, name, { base: b, head: h, file: filterFile || undefined })
        .then((res) => setDiffs(res.data.diffs))
        .catch(() => {})
        .finally(() => setLoading(false));
    } else { setLoading(false); }
  }, [owner, name, filterFile]);

  const totalAdded = diffs.reduce((a, d) => a + d.added, 0);
  const totalRemoved = diffs.reduce((a, d) => a + d.removed, 0);
  const changed = diffs.filter((d) => d.changed).length;

  return (
    <div className="max-w-6xl mx-auto px-4 py-6">
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
        <div className="flex items-center space-x-3 mb-6">
          <span className="text-lg">🇵🇰</span>
          <div>
            <h1 className="text-xl font-bold text-gray-900 dark:text-dark-100">Compare Changes</h1>
            <p className="text-xs text-gray-500 dark:text-dark-400">{owner}/{name}</p>
          </div>
        </div>

        <div className="card p-4 mb-6">
          <div className="flex items-center justify-between text-sm">
            <span className="text-gray-600 dark:text-dark-300">
              Comparing <span className="font-mono font-bold text-gray-900 dark:text-dark-100">{base}</span>
              {head && <> ... <span className="font-mono font-bold text-green-600">{head}</span></>}
            </span>
            <div className="flex items-center space-x-3">
              <span className="text-green-600 font-medium">+{totalAdded}</span>
              <span className="text-red-500 font-medium">-{totalRemoved}</span>
              <span className="text-gray-400">{changed} files changed</span>
            </div>
          </div>
        </div>

        {loading ? (
          <div className="space-y-3">{[...Array(3)].map((_, i) => <div key={i} className="h-24 bg-gray-100 dark:bg-dark-800 rounded-xl animate-pulse" />)}</div>
        ) : !head ? (
          <div className="card p-12 text-center text-gray-400 dark:text-dark-500">
            <span className="text-4xl block mb-2">🔀</span>
            <p>Select a head branch to compare</p>
          </div>
        ) : diffs.length === 0 ? (
          <div className="card p-12 text-center text-gray-400 dark:text-dark-500">No changes found</div>
        ) : (
          <div className="space-y-3">
            {diffs.filter((d) => d.changed || !filterFile).map((d, i) => (
              <motion.div key={d.path} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.03 }}
                className="card overflow-hidden">
                <div className="flex items-center justify-between px-4 py-2 bg-gray-50 dark:bg-dark-800 border-b border-gray-200 dark:border-dark-700">
                  <span className="text-sm font-mono text-gray-700 dark:text-dark-300">{d.path}</span>
                  <div className="flex items-center space-x-2 text-xs">
                    <span className="text-green-600">+{d.added}</span>
                    <span className="text-red-500">-{d.removed}</span>
                  </div>
                </div>
                {d.changed && (
                  <div className="grid grid-cols-2 divide-x divide-gray-200 dark:divide-dark-700">
                    <div className="p-3">
                      <div className="text-[10px] text-gray-400 mb-1 font-semibold uppercase">{base}</div>
                      <pre className="text-xs text-gray-600 dark:text-dark-400 font-mono whitespace-pre-wrap max-h-40 overflow-y-auto">{d.baseContent}</pre>
                    </div>
                    <div className="p-3">
                      <div className="text-[10px] text-gray-400 mb-1 font-semibold uppercase">{head}</div>
                      <pre className="text-xs text-green-700 dark:text-green-400 font-mono whitespace-pre-wrap max-h-40 overflow-y-auto">{d.headContent}</pre>
                    </div>
                  </div>
                )}
              </motion.div>
            ))}
          </div>
        )}
      </motion.div>
    </div>
  );
}
