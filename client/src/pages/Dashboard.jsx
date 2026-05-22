import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { repos as reposApi } from '../api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../components/Toast';
import { useConfetti } from '../components/ConfettiEffect';
import ClickRipple from '../components/ClickRipple';
import RepoCard from '../components/RepoCard';
import ActivityFeed from '../components/ActivityFeed';
import { SkeletonCard } from '../components/Skeleton';

export default function Dashboard() {
  const { user } = useAuth();
  const { addToast } = useToast() || {};
  const { fire } = useConfetti();
  const [repos, setRepos] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    reposApi.list()
      .then((res) => setRepos(res.data.repos.filter((r) => r.owner_id === user.id)))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [user.id]);

  const stats = [
    { label: 'Repositories', value: repos.length, icon: '📦', color: 'from-green-500 to-emerald-500' },
    { label: 'Starred', value: repos.reduce((a, r) => a + (r.stars || 0), 0), icon: '⭐', color: 'from-yellow-500 to-orange-500' },
    { label: 'Forks', value: repos.reduce((a, r) => a + (r.forks || 0), 0), icon: '⑂', color: 'from-blue-500 to-indigo-500' },
    { label: 'Total Issues', value: 0, icon: '🐛', color: 'from-purple-500 to-pink-500' },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="flex items-center justify-between mb-8">
        <div className="flex items-center space-x-4">
          <motion.div
            className="relative"
            animate={{ y: [0, -4, 0] }}
            transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
          >
            <motion.div
              className="absolute -inset-3 rounded-full bg-green-500/10 blur-lg"
              animate={{ scale: [1, 1.25, 1], opacity: [0.3, 0.6, 0.3] }}
              transition={{ duration: 2.5, repeat: Infinity }}
            />
            <span className="text-4xl block">🇵🇰</span>
          </motion.div>
          <div>
            <h1 className="text-2xl font-bold text-gray-900 dark:text-dark-100">Dashboard</h1>
            <p className="text-gray-500 dark:text-dark-400 text-sm">Welcome back, <span className="text-pakhub-green font-medium">{user.username}</span>!</p>
          </div>
        </div>
        <Link to="/new">
          <ClickRipple className="btn-primary text-sm inline-block">
            + New Repository
          </ClickRipple>
        </Link>
      </motion.div>

      <motion.div initial="hidden" animate="visible" className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        {stats.map((stat, i) => (
          <motion.div
            key={stat.label}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
            className="card p-4 hover:shadow-lg transition-all"
          >
            <div className="flex items-center space-x-3">
              <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${stat.color} flex items-center justify-center text-white text-lg shadow-sm`}>
                {stat.icon}
              </div>
              <div>
                <p className="text-2xl font-bold text-gray-900 dark:text-dark-100">{stat.value}</p>
                <p className="text-xs text-gray-500 dark:text-dark-400">{stat.label}</p>
              </div>
            </div>
          </motion.div>
        ))}
      </motion.div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-gray-800 dark:text-dark-200">Your Repositories</h3>
              {repos.length > 0 && <span className="text-xs text-gray-400 dark:text-dark-500">{repos.length} total</span>}
            </div>
            {loading ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {[...Array(4)].map((_, i) => <SkeletonCard key={i} />)}
              </div>
            ) : repos.length === 0 ? (
              <div className="card p-12 text-center">
                <motion.span className="text-5xl block mb-4" animate={{ y: [0, -8, 0] }} transition={{ duration: 2, repeat: Infinity }}>📦</motion.span>
                <p className="text-gray-400 dark:text-dark-500 mb-4">You haven't created any repositories yet.</p>
                <Link to="/new"><ClickRipple className="btn-primary inline-block">Create Your First Repo</ClickRipple></Link>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {repos.map((repo, i) => (
                  <motion.div key={repo.id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}>
                    <RepoCard repo={repo} />
                  </motion.div>
                ))}
              </div>
            )}
          </motion.div>
        </div>

        <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.3 }}>
          <div className="card p-4">
            <h3 className="text-sm font-semibold text-gray-800 dark:text-dark-200 mb-3 flex items-center space-x-2">
              <span className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse" />
              <span>Recent Activity</span>
            </h3>
            <ActivityFeed username={user.username} limit={8} />
          </div>
        </motion.div>
      </div>
    </div>
  );
}
