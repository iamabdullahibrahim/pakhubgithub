import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useToast } from './Toast';

export default function WatchButton({ repoId, currentUser }) {
  const [watching, setWatching] = useState(false);
  const [watchers, setWatchers] = useState(0);
  const { addToast } = useToast() || {};

  useEffect(() => {
    if (!currentUser || !repoId) return;
    fetch(`/api/repos/${repoId}/watch-status`, { credentials: 'include' })
      .then((r) => r.json())
      .then((d) => { setWatching(d.watching); setWatchers(d.count); })
      .catch(() => {});
  }, [repoId, currentUser]);

  const toggleWatch = async () => {
    if (!currentUser) { addToast?.('Login to watch', 'warning'); return; }
    try {
      const res = await fetch(`/api/repos/${repoId}/watch`, {
        method: 'POST', credentials: 'include',
      });
      if (res.ok) {
        setWatching(!watching);
        setWatchers((w) => watching ? w - 1 : w + 1);
        addToast?.(watching ? 'Unwatched' : 'Watching for notifications', watching ? 'info' : 'success');
      }
    } catch {}
  };

  return (
    <motion.button
      whileHover={{ scale: 1.03 }}
      whileTap={{ scale: 0.95 }}
      onClick={toggleWatch}
      className={`btn-ghost text-xs flex items-center space-x-1.5 ${watching ? 'text-pakhub-green' : ''}`}
    >
      <motion.svg
        animate={{ scale: watching ? [1, 1.3, 1] : 1 }}
        transition={{ duration: 0.3 }}
        className="w-4 h-4" fill={watching ? 'currentColor' : 'none'} stroke="currentColor" viewBox="0 0 24 24"
      >
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
          d="M15 12a3 3 0 11-6 0 3 3 0 016 0z M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"
        />
      </motion.svg>
      <span>{watching ? 'Watching' : 'Watch'}</span>
      {watchers > 0 && <span className="text-gray-400 dark:text-gray-500">{watchers}</span>}
    </motion.button>
  );
}
