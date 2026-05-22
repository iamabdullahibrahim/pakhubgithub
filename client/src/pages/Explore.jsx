import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { repos as reposApi } from '../api';
import RepoCard from '../components/RepoCard';
import { SkeletonCard } from '../components/Skeleton';

const categories = ['All', 'JavaScript', 'TypeScript', 'Python', 'Go', 'Rust', 'CSS', 'HTML', 'Java'];

export default function Explore() {
  const [repos, setRepos] = useState([]);
  const [filter, setFilter] = useState('All');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    reposApi.list({ trending: true, limit: 50 })
      .then((res) => setRepos(res.data.repos))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const filtered = filter === 'All' ? repos : repos.filter(r => r.language === filter);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="mb-8">
        <div className="flex items-center space-x-3 mb-2">
          <motion.span
            className="text-3xl"
            animate={{ y: [0, -4, 0] }}
            transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
          >🇵🇰</motion.span>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-dark-100">Explore</h1>
        </div>
        <p className="text-gray-500 dark:text-dark-400">Discover what the Pakistani dev community is building.</p>
      </motion.div>

      <div className="flex flex-wrap gap-2 mb-6">
        {categories.map((cat) => (
          <motion.button
            key={cat}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => setFilter(cat)}
            className={`px-4 py-2 rounded-xl text-sm font-medium transition-all ${
              filter === cat
                ? 'bg-green-600 dark:bg-green-500 text-white shadow-md'
                : 'bg-gray-100 dark:bg-dark-800 text-gray-600 dark:text-dark-300 hover:bg-gray-200 dark:hover:bg-dark-700 border border-gray-200 dark:border-dark-700'
            }`}
          >
            {cat}
          </motion.button>
        ))}
      </div>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {[...Array(6)].map((_, i) => <SkeletonCard key={i} />)}
        </div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-16 card p-8">
          <span className="text-5xl block mb-4">🔍</span>
          <p className="text-gray-400 dark:text-dark-500">No repositories found for {filter}.</p>
        </div>
      ) : (
        <motion.div initial="hidden" animate="visible" className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filtered.map((repo, i) => (
            <motion.div
              key={repo.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.03 }}
            >
              <RepoCard repo={repo} />
            </motion.div>
          ))}
        </motion.div>
      )}
    </div>
  );
}
