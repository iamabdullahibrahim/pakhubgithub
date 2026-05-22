import { useState } from 'react';
import { motion } from 'framer-motion';
import { useToast } from './Toast';
import { useConfetti } from './ConfettiEffect';

export default function ForkButton({ repoId, username, currentUser, forksCount: initialForks = 0 }) {
  const [forks, setForks] = useState(initialForks);
  const [forking, setForking] = useState(false);
  const { addToast } = useToast() || {};
  const { fire } = useConfetti();

  const handleFork = async () => {
    if (!currentUser) { addToast?.('Login to fork', 'warning'); return; }
    if (forking) return;
    setForking(true);
    try {
      const res = await fetch(`/api/repos/${username}/fork`, {
        method: 'POST', credentials: 'include',
      });
      if (res.ok) {
        setForks((f) => f + 1);
        addToast?.('Repository forked! 🍴', 'success');
        fire({ particleCount: 40, spread: 60, origin: { y: 0.5 } });
      } else {
        const data = await res.json();
        addToast?.(data.error || 'Fork failed', 'error');
      }
    } catch {
      addToast?.('Network error', 'error');
    } finally {
      setForking(false);
    }
  };

  return (
    <motion.button
      whileHover={{ scale: 1.03 }}
      whileTap={{ scale: 0.95 }}
      onClick={handleFork}
      disabled={forking}
      className="btn-ghost text-xs flex items-center space-x-1.5"
    >
      <motion.span animate={{ rotate: forking ? 360 : 0 }}
        transition={{ duration: 0.6, repeat: forking ? Infinity : 0, ease: 'linear' }}
      >⑂</motion.span>
      <span>{forking ? 'Forking...' : 'Fork'}</span>
      {forks > 0 && <span className="text-gray-400 dark:text-gray-500">{forks}</span>}
    </motion.button>
  );
}
