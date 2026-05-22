import { useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

export default function ClickRipple({ children, className = '', onClick, color = 'rgba(1,65,28,0.3)' }) {
  const [ripples, setRipples] = useState([]);

  const handleClick = useCallback((e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const id = Date.now() + Math.random();
    setRipples((prev) => [...prev, { id, x, y }]);
    setTimeout(() => setRipples((prev) => prev.filter((r) => r.id !== id)), 600);
    onClick?.(e);
  }, [onClick]);

  return (
    <div className={`relative overflow-hidden ${className}`} onClick={handleClick}>
      {children}
      <AnimatePresence>
        {ripples.map((r) => (
          <motion.span
            key={r.id}
            initial={{ scale: 0, opacity: 0.6, x: r.x, y: r.y }}
            animate={{ scale: 4, opacity: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.6, ease: 'easeOut' }}
            className="absolute pointer-events-none rounded-full"
            style={{ width: 20, height: 20, marginLeft: -10, marginTop: -10, background: color }}
          />
        ))}
      </AnimatePresence>
    </div>
  );
}
