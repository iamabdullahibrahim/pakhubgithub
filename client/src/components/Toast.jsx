import { createContext, useContext, useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

const ToastContext = createContext(null);

const icons = {
  success: '✅', error: '❌', info: 'ℹ️', warning: '⚠️', star: '⭐', merge: '🔄', fork: '⑂', rocket: '🚀',
};

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);

  const addToast = useCallback((message, type = 'info', duration = 3000) => {
    const id = Date.now() + Math.random();
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => setToasts((prev) => prev.filter((t) => t.id !== id)), duration);
  }, []);

  const removeToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  return (
    <ToastContext.Provider value={{ addToast }}>
      {children}
      <div className="fixed bottom-6 right-6 z-[100] flex flex-col space-y-2 pointer-events-none">
        <AnimatePresence>
          {toasts.map((toast) => (
            <motion.div
              key={toast.id}
              initial={{ opacity: 0, x: 100, scale: 0.8 }}
              animate={{ opacity: 1, x: 0, scale: 1 }}
              exit={{ opacity: 0, x: 100, scale: 0.8, transition: { duration: 0.2 } }}
              onClick={() => removeToast(toast.id)}
              className="pointer-events-auto cursor-pointer flex items-center space-x-3 px-5 py-3 rounded-2xl shadow-2xl border backdrop-blur-xl text-sm font-medium"
              style={{
                background: 'rgba(255,255,255,0.95)',
                borderColor: 'rgba(1,65,28,0.15)',
                color: '#1a1a2e',
                minWidth: 280,
                boxShadow: '0 10px 40px rgba(0,0,0,0.12)',
              }}
            >
              <span className="text-lg">{icons[toast.type] || 'ℹ️'}</span>
              <span className="flex-1">{toast.message}</span>
              <motion.span
                className="text-gray-300 hover:text-gray-500 text-xs"
                whileHover={{ scale: 1.2 }}
              >✕</motion.span>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </ToastContext.Provider>
  );
}

export const useToast = () => useContext(ToastContext);
