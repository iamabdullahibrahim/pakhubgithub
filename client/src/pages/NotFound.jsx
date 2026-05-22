import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import PakistanFlag from '../components/PakistanFlag';

export default function NotFound() {
  return (
    <div className="min-h-[70vh] flex items-center justify-center px-4">
      <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="text-center">
        <motion.div
          className="flex justify-center mb-6 relative"
          animate={{ y: [0, -10, 0] }}
          transition={{ duration: 3.5, repeat: Infinity, ease: 'easeInOut' }}
        >
          <motion.div
            className="absolute -inset-6 rounded-full bg-green-500/10 blur-2xl"
            animate={{ scale: [1, 1.2, 1], opacity: [0.2, 0.6, 0.2] }}
            transition={{ duration: 2.5, repeat: Infinity }}
          />
          <motion.div
            animate={{ rotate: [0, 5, -5, 0] }}
            transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
          >
            <PakistanFlag size={110} animated variant="rounded" />
          </motion.div>
          <motion.div
            className="absolute -top-2 -right-2 text-2xl"
            animate={{ opacity: [0, 1, 0], scale: [0.5, 1.3, 0.5], rotate: [0, 20, -20, 0] }}
            transition={{ duration: 2, repeat: Infinity }}
          >✨</motion.div>
          <motion.div
            className="absolute -bottom-2 -left-2 text-xl"
            animate={{ opacity: [0, 0.8, 0], y: [0, -6, 0] }}
            transition={{ duration: 2.8, repeat: Infinity, delay: 1 }}
          >💫</motion.div>
        </motion.div>
        <h1 className="text-6xl font-bold gradient-text mb-2">404</h1>
        <p className="text-lg text-gray-500 dark:text-dark-400 mb-6">This page doesn't exist.</p>
        <Link to="/" className="btn-primary inline-block">Go Home</Link>
      </motion.div>
    </div>
  );
}
