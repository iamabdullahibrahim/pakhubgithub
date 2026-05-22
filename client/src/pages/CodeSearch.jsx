import { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { codeSearch as codeSearchApi } from '../api';

export default function CodeSearch() {
  const { owner, name } = useParams();
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);

  const handleSearch = async (e) => {
    e.preventDefault();
    if (!query.trim()) return;
    setLoading(true); setSearched(true);
    try { const res = await codeSearchApi.search(owner, name, query); setResults(res.data.results); } catch {} finally { setLoading(false); }
  };

  return (
    <div className="max-w-5xl mx-auto px-4 py-6">
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
        <div className="flex items-center space-x-3 mb-6">
          <span className="text-lg">🇵🇰</span>
          <div>
            <h1 className="text-xl font-bold text-gray-900 dark:text-dark-100">Code Search</h1>
            <p className="text-xs text-gray-500 dark:text-dark-400">{owner}/{name}</p>
          </div>
        </div>

        <form onSubmit={handleSearch} className="mb-6">
          <div className="flex space-x-2">
            <input type="text" value={query} onChange={(e) => setQuery(e.target.value)}
              placeholder="Search file contents..." className="input-field flex-1 text-sm" autoFocus />
            <button type="submit" className="btn-primary text-sm px-6 py-2">Search</button>
          </div>
        </form>

        {loading ? (
          <div className="space-y-2">{[...Array(5)].map((_, i) => <div key={i} className="h-12 bg-gray-100 dark:bg-dark-800 rounded-lg animate-pulse" />)}</div>
        ) : searched && results.length === 0 ? (
          <div className="card p-12 text-center text-gray-400 dark:text-dark-500">
            <span className="text-4xl block mb-2">🔍</span>
            <p>No results found for "{query}"</p>
          </div>
        ) : (
          <div className="space-y-2">
            {results.map((f, i) => (
              <motion.div key={f.id} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.03 }}
                className="card p-3 hover:shadow-md transition-all">
                <div className="flex items-center justify-between mb-1">
                  <span className="text-xs font-mono font-medium text-blue-600 dark:text-blue-400">{f.path}</span>
                  <span className="text-[10px] text-gray-400 dark:text-dark-500">{f.match_count} matches</span>
                </div>
                <pre className="text-xs text-gray-600 dark:text-dark-400 bg-gray-50 dark:bg-dark-800/50 p-2 rounded-lg overflow-x-auto whitespace-pre-wrap font-mono">
                  {f.snippet || '(content hidden)'}
                </pre>
              </motion.div>
            ))}
          </div>
        )}
      </motion.div>
    </div>
  );
}
