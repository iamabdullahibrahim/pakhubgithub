import { useState, useEffect } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { search as searchApi } from '../api';
import RepoCard from '../components/RepoCard';
import PakistanFlag from '../components/PakistanFlag';

export default function SearchResults() {
  const [searchParams] = useSearchParams();
  const query = searchParams.get('q') || '';
  const [results, setResults] = useState({ users: [], repos: [] });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!query) { setLoading(false); return; }
    setLoading(true);
    searchApi.all(query)
      .then((res) => setResults(res.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [query]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
        <div className="flex items-center space-x-3 mb-2">
          <motion.div animate={{ y: [0, -3, 0] }} transition={{ duration: 2.5, repeat: Infinity }}>
            <PakistanFlag size={36} animated />
          </motion.div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-dark-100">🔍 Search Results</h1>
        </div>
        <p className="text-sm text-gray-500 dark:text-dark-400 mb-6">Showing results for "<span className="font-medium text-gray-700 dark:text-dark-300">{query}</span>"</p>

        {loading ? (
          <div className="text-center py-12 text-gray-400 dark:text-dark-500"><div className="animate-spin w-6 h-6 border-2 border-green-500 border-t-transparent rounded-full mx-auto mb-2" /><p>Searching...</p></div>
        ) : (
          <div className="space-y-8">
            <div>
              <h2 className="text-lg font-semibold text-gray-800 dark:text-dark-200 mb-3">👥 Users ({results.users?.length || 0})</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {results.users?.length > 0 ? results.users.map((u) => (
                  <Link key={u.id} to={`/${u.username}`} className="flex items-center space-x-3 card p-3 hover:shadow-md transition-all group">
                    <div className="w-10 h-10 rounded-xl gradient-bg flex items-center justify-center text-white text-sm font-bold shadow-sm group-hover:scale-110 transition-transform">{u.username[0].toUpperCase()}</div>
                    <div>
                      <p className="font-medium text-gray-800 dark:text-dark-100">{u.full_name || u.username}</p>
                      <p className="text-xs text-gray-500 dark:text-dark-400">@{u.username}</p>
                    </div>
                  </Link>
                )) : <p className="text-gray-400 dark:text-dark-500 text-sm">No users found</p>}
              </div>
            </div>

            <div>
              <h2 className="text-lg font-semibold text-gray-800 dark:text-dark-200 mb-3">📦 Repositories ({results.repos?.length || 0})</h2>
              <div className="space-y-3">
                {results.repos?.length > 0 ? results.repos.map((repo) => (
                  <RepoCard key={repo.id} repo={repo} />
                )) : <p className="text-gray-400 dark:text-dark-500 text-sm">No repositories found</p>}
              </div>
            </div>
          </div>
        )}
      </motion.div>
    </div>
  );
}
