import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useToast } from './Toast';

const REACTIONS = [
  { emoji: '👍', label: 'Thumbs Up' },
  { emoji: '❤️', label: 'Heart' },
  { emoji: '🎉', label: 'Hooray' },
  { emoji: '🚀', label: 'Rocket' },
  { emoji: '😄', label: 'Laugh' },
  { emoji: '😕', label: 'Confused' },
  { emoji: '👀', label: 'Eyes' },
];

export default function EmojiReactions({ targetType, targetId, initialReactions = {}, currentUser }) {
  const [reactions, setReactions] = useState(initialReactions);
  const [showPicker, setShowPicker] = useState(false);
  const { addToast } = useToast() || {};

  const handleReact = async (emoji) => {
    if (!currentUser) {
      addToast?.('Login to react', 'warning');
      return;
    }
    const key = emoji;
    const updated = { ...reactions };
    const users = updated[key] || [];
    const idx = users.indexOf(currentUser);
    if (idx > -1) {
      updated[key] = users.filter((u) => u !== idx);
    } else {
      updated[key] = [...users, currentUser];
    }
    if (updated[key].length === 0) delete updated[key];
    setReactions(updated);
    setShowPicker(false);
    try {
      await fetch('/api/reactions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ targetType, targetId, emoji }),
        credentials: 'include',
      });
    } catch {}
  };

  return (
    <div className="flex flex-wrap items-center space-x-1 relative">
      {Object.entries(reactions).map(([emoji, users]) => (
        <motion.button
          key={emoji}
          whileTap={{ scale: 0.8 }}
          onClick={() => handleReact(emoji)}
          className="inline-flex items-center space-x-1 px-2 py-1 rounded-full text-xs border border-gray-200 dark:border-dark-600 bg-white/50 dark:bg-dark-800/50 hover:bg-gray-100 dark:hover:bg-dark-700 transition-colors"
        >
          <span>{emoji}</span>
          <span className="text-gray-500 dark:text-gray-400 text-[10px] font-medium">{users.length}</span>
        </motion.button>
      ))}
      <motion.button
        whileHover={{ scale: 1.15 }}
        whileTap={{ scale: 0.9 }}
        onClick={() => setShowPicker(!showPicker)}
        className="w-6 h-6 rounded-full border border-dashed border-gray-300 dark:border-dark-500 flex items-center justify-center text-xs text-gray-400 hover:text-gray-600 hover:border-gray-400 transition-colors"
      >
        +
      </motion.button>
      <AnimatePresence>
        {showPicker && (
          <motion.div
            initial={{ opacity: 0, y: 10, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.9 }}
            className="absolute bottom-full left-0 mb-2 flex space-x-1 bg-white dark:bg-dark-800 rounded-xl shadow-2xl border border-gray-100 dark:border-dark-600 p-2 z-20"
          >
            {REACTIONS.map((r) => (
              <motion.button
                key={r.emoji}
                whileHover={{ scale: 1.3 }}
                whileTap={{ scale: 0.8 }}
                onClick={() => handleReact(r.emoji)}
                className="hover:bg-gray-100 dark:hover:bg-dark-700 rounded-lg p-1 text-lg transition-colors"
                title={r.label}
              >
                {r.emoji}
              </motion.button>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
