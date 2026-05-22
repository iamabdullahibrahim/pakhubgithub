import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { starred as starredApi } from '../api';
import RepoCard from '../components/RepoCard';
import { useAuth } from '../context/AuthContext';
import { SkeletonCard } from '../components/Skeleton';

export default function StarredRepos() {
  const { user } = useAuth();
  const [repos, setRepos] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    starredApi.list()
      .then((res) => setRepos(res.data.repos))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
        <div className="flex items-center space-x-3 mb-6">
          <span className="text-2xl">⭐</span>
          <div>
            <h1 className="text-2xl font-bold text-gray-900 dark:text-dark-100">Starred Repositories</h1>
            <p className="text-sm text-gray-500 dark:text-dark-400">Repositories you've starred</p>
          </div>
        </div>
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {[...Array(4)].map((_, i) => <SkeletonCard key={i} />)}
          </div>
        ) : repos.length === 0 ? (
          <div className="card p-12 text-center text-gray-400 dark:text-dark-500">
            <span className="text-5xl block mb-4">⭐</span>
            <p>You haven't starred any repositories yet.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {repos.map((repo, i) => (
              <motion.div key={repo.id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.03 }}>
                <RepoCard repo={repo} />
              </motion.div>
            ))}
          </div>
        )}
      </motion.div>
    </div>
  );
}
