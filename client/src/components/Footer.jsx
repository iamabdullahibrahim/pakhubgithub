import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import PakistanFlag from './PakistanFlag';

export default function Footer() {
  return (
    <footer className="border-t border-gray-200 dark:border-dark-700 bg-white/50 dark:bg-dark-900/50 backdrop-blur-lg mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8 mb-8">
          <div>
            <motion.div
              className="flex items-center space-x-2 mb-3"
              animate={{ x: [0, 0] }}
            >
              <motion.div
                animate={{ y: [0, -3, 0], rotate: [0, 3, -3, 0] }}
                transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
              >
                <PakistanFlag size={30} animated />
              </motion.div>
              <span className="font-bold gradient-text">PakHub</span>
            </motion.div>
            <p className="text-sm text-gray-500 dark:text-dark-400">Pakistan's Open Source Platform for developers, by developers.</p>
          </div>
          <div>
            <h4 className="text-sm font-semibold text-gray-900 dark:text-dark-100 mb-3">Platform</h4>
            <ul className="space-y-2">
              <li><Link to="/explore" className="text-sm text-gray-500 dark:text-dark-400 hover:text-green-600 dark:hover:text-green-400 transition-colors">Explore</Link></li>
              <li><Link to="/search" className="text-sm text-gray-500 dark:text-dark-400 hover:text-green-600 dark:hover:text-green-400 transition-colors">Search</Link></li>
              <li><Link to="/new" className="text-sm text-gray-500 dark:text-dark-400 hover:text-green-600 dark:hover:text-green-400 transition-colors">New Repo</Link></li>
            </ul>
          </div>
          <div>
            <h4 className="text-sm font-semibold text-gray-900 dark:text-dark-100 mb-3">Community</h4>
            <ul className="space-y-2">
              <li><a href="#" className="text-sm text-gray-500 dark:text-dark-400 hover:text-green-600 dark:hover:text-green-400 transition-colors">Blog</a></li>
              <li><a href="#" className="text-sm text-gray-500 dark:text-dark-400 hover:text-green-600 dark:hover:text-green-400 transition-colors">Forum</a></li>
              <li><a href="#" className="text-sm text-gray-500 dark:text-dark-400 hover:text-green-600 dark:hover:text-green-400 transition-colors">Events</a></li>
            </ul>
          </div>
          <div>
            <h4 className="text-sm font-semibold text-gray-900 dark:text-dark-100 mb-3">Legal</h4>
            <ul className="space-y-2">
              <li><a href="#" className="text-sm text-gray-500 dark:text-dark-400 hover:text-green-600 dark:hover:text-green-400 transition-colors">Terms</a></li>
              <li><a href="#" className="text-sm text-gray-500 dark:text-dark-400 hover:text-green-600 dark:hover:text-green-400 transition-colors">Privacy</a></li>
              <li><a href="#" className="text-sm text-gray-500 dark:text-dark-400 hover:text-green-600 dark:hover:text-green-400 transition-colors">Security</a></li>
            </ul>
          </div>
        </div>
        <div className="border-t border-gray-200 dark:border-dark-700 pt-6 flex flex-col md:flex-row justify-between items-center text-sm text-gray-400 dark:text-dark-500">
          <p>© 2024 PakHub. Built with <PakistanFlag size={14} /> for Pakistan's tech community.</p>
          <div className="flex space-x-4 mt-2 md:mt-0">
            <span className="hover:text-gray-600 dark:hover:text-dark-300 cursor-pointer transition-colors">About</span>
            <span className="hover:text-gray-600 dark:hover:text-dark-300 cursor-pointer transition-colors">Contact</span>
            <span className="hover:text-gray-600 dark:hover:text-dark-300 cursor-pointer transition-colors">Status</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
