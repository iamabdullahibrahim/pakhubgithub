import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Link } from 'react-router-dom';

const activityIcons = {
  create_repo: '📦',
  star: '⭐',
  fork: '⑂',
  open_issue: '❗',
  close_issue: '✅',
  open_pr: '🔄',
  merge_pr: '🎉',
  delete: '🗑️',
  push: '📤',
  watch: '👁️',
};

export default function ActivityFeed({ username, repoName, limit = 10 }) {
  const [activities, setActivities] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchActivities = async () => {
      try {
        let url = '/api/activities';
        if (username && repoName) url += `?repo=${username}/${repoName}`;
        else if (username) url += `?user=${username}`;
        const res = await fetch(url, { credentials: 'include' });
        if (res.ok) {
          const data = await res.json();
          setActivities(data.slice(0, limit));
        }
      } catch {} finally {
        setLoading(false);
      }
    };
    fetchActivities();
    const interval = setInterval(fetchActivities, 10000);
    return () => clearInterval(interval);
  }, [username, repoName, limit]);

  if (loading) {
    return (
      <div className="space-y-2">
        {[...Array(4)].map((_, i) => (
          <div key={i} className="h-12 rounded-xl bg-gray-100 dark:bg-dark-700 animate-pulse" />
        ))}
      </div>
    );
  }

  return (
    <div className="space-y-1">
      <AnimatePresence initial={false}>
        {activities.map((a, i) => (
          <motion.div
            key={a.id || i}
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: i * 0.03 }}
            className="flex items-start space-x-3 px-3 py-2.5 rounded-xl hover:bg-gray-50 dark:hover:bg-dark-700/50 transition-colors"
          >
            <span className="text-base mt-0.5">{activityIcons[a.type] || '📌'}</span>
            <div className="flex-1 min-w-0">
              <p className="text-xs text-gray-600 dark:text-gray-400">
                {a.link ? (
                  <Link to={a.link} className="font-medium text-pakhub-green hover:underline">
                    {a.username}
                  </Link>
                ) : (
                  <span className="font-medium text-gray-800 dark:text-gray-200">{a.username}</span>
                )}
                <span className="mx-1">{a.message}</span>
                {a.repoLink ? (
                  <Link to={a.repoLink} className="font-medium text-pakhub-green hover:underline">
                    {a.repo_name}
                  </Link>
                ) : (
                  <span className="font-medium text-gray-700 dark:text-gray-300">{a.repo_name}</span>
                )}
              </p>
              <p className="text-[10px] text-gray-400 dark:text-gray-500 mt-0.5">{a.time_ago || 'just now'}</p>
            </div>
          </motion.div>
        ))}
      </AnimatePresence>
      {activities.length === 0 && (
        <p className="text-xs text-gray-400 dark:text-gray-500 text-center py-4">
          No activity yet
        </p>
      )}
    </div>
  );
}
