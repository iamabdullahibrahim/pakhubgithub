import { useState, useRef, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import PakistanFlag from './PakistanFlag';
import NotificationBell from './NotificationBell';

export default function Navbar() {
  const { user, logout } = useAuth();
  const { dark, toggle } = useTheme();
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState('');
  const [menuOpen, setMenuOpen] = useState(false);
  const [mobileSearch, setMobileSearch] = useState(false);
  const menuRef = useRef(null);

  useEffect(() => {
    const handleClick = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) setMenuOpen(false);
    };
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/search?q=${encodeURIComponent(searchQuery.trim())}`);
      setSearchQuery('');
      setMobileSearch(false);
    }
  };

  return (
    <nav className="sticky top-0 z-50 glass border-b border-gray-200/60 dark:border-dark-700/60 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="flex items-center justify-between h-16">
          <div className="flex items-center space-x-6">
            <Link to="/" className="flex items-center space-x-2 group">
              <div className="relative flex items-center">
                <motion.div
                  className="absolute -inset-2 rounded-full bg-green-500/10 blur-sm"
                  animate={{ scale: [1, 1.3, 1], opacity: [0.3, 0.7, 0.3] }}
                  transition={{ duration: 2, repeat: Infinity }}
                />
                <motion.div
                  whileHover={{ scale: 1.2, rotate: 8 }}
                  whileTap={{ scale: 0.9 }}
                  className="relative"
                  animate={{ y: [0, -2, 0] }}
                  transition={{ duration: 2.5, repeat: Infinity, ease: 'easeInOut' }}
                >
                  <PakistanFlag size={30} animated />
                </motion.div>
              </div>
              <motion.span
                className="font-bold text-xl gradient-text"
                animate={{ textShadow: ['0 0 8px rgba(1,65,28,0)', '0 0 16px rgba(1,65,28,0.2)', '0 0 8px rgba(1,65,28,0)'] }}
                transition={{ duration: 3, repeat: Infinity }}
              >PakHub</motion.span>
            </Link>
            <form onSubmit={handleSearch} className="hidden md:block relative">
              <input
                type="text"
                placeholder="Search repos, users..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-72 lg:w-96 pl-10 pr-4 py-2 bg-gray-100 dark:bg-dark-800 border border-gray-200 dark:border-dark-700 rounded-xl text-sm text-gray-900 dark:text-dark-100 placeholder-gray-400 dark:placeholder-dark-400 focus:outline-none focus:ring-2 focus:ring-green-500/40 focus:border-green-500 transition-all duration-200"
              />
              <svg className="absolute left-3 top-2.5 w-4 h-4 text-gray-400 dark:text-dark-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
            </form>
          </div>

          <div className="flex items-center space-x-2">
            <Link to="/explore" className="hidden sm:block btn-ghost text-sm">Explore</Link>

            <button onClick={toggle} className="btn-ghost p-2 rounded-xl" title="Toggle theme">
              {dark ? (
                <svg className="w-5 h-5 text-yellow-400" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M10 2a1 1 0 011 1v1a1 1 0 11-2 0V3a1 1 0 011-1zm4 8a4 4 0 11-8 0 4 4 0 018 0zm-.464 4.95l.707.707a1 1 0 001.414-1.414l-.707-.707a1 1 0 00-1.414 1.414zm2.12-10.607a1 1 0 010 1.414l-.706.707a1 1 0 11-1.414-1.414l.707-.707a1 1 0 011.414 0zM17 11a1 1 0 100-2h-1a1 1 0 100 2h1zm-7 4a1 1 0 011 1v1a1 1 0 11-2 0v-1a1 1 0 011-1zM5.05 6.464A1 1 0 106.465 5.05l-.708-.707a1 1 0 00-1.414 1.414l.707.707zm1.414 8.486l-.707.707a1 1 0 01-1.414-1.414l.707-.707a1 1 0 011.414 1.414zM4 11a1 1 0 100-2H3a1 1 0 000 2h1z" clipRule="evenodd" />
                </svg>
              ) : (
                <svg className="w-5 h-5 text-gray-600" fill="currentColor" viewBox="0 0 20 20">
                  <path d="M17.293 13.293A8 8 0 016.707 2.707a8.001 8.001 0 1010.586 10.586z" />
                </svg>
              )}
            </button>

            {user && <NotificationBell currentUser={user} />}
            <button onClick={() => setMobileSearch(!mobileSearch)} className="md:hidden btn-ghost p-2 rounded-xl">
              <svg className="w-5 h-5 text-gray-600 dark:text-dark-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
            </button>

            {user ? (
              <div className="relative" ref={menuRef}>
                <motion.button
                  onClick={() => setMenuOpen(!menuOpen)}
                  className="flex items-center space-x-2 btn-ghost rounded-xl"
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                >
                  <span className="w-8 h-8 rounded-xl gradient-bg flex items-center justify-center text-white text-xs font-bold shadow-sm">
                    {user.username[0].toUpperCase()}
                  </span>
                  <span className="hidden sm:inline text-sm font-medium text-gray-700 dark:text-dark-200">{user.username}</span>
                  <svg className={`w-4 h-4 text-gray-400 dark:text-dark-400 transition-transform duration-200 ${menuOpen ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                  </svg>
                </motion.button>
                <AnimatePresence>
                  {menuOpen && (
                    <motion.div
                      initial={{ opacity: 0, y: -10, scale: 0.95 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: -10, scale: 0.95 }}
                      transition={{ duration: 0.15 }}
                      className="absolute right-0 mt-2 w-56 card p-1.5 shadow-xl z-50"
                    >
                      <div className="px-3 py-2 border-b border-gray-100 dark:border-dark-700 mb-1">
                        <p className="text-sm font-medium text-gray-900 dark:text-dark-100">{user.full_name || user.username}</p>
                        <p className="text-xs text-gray-500 dark:text-dark-400">@{user.username}</p>
                      </div>
                      <Link to={`/${user.username}`} className="flex items-center space-x-2 px-3 py-2 text-sm text-gray-700 dark:text-dark-200 hover:bg-gray-50 dark:hover:bg-dark-700 rounded-lg" onClick={() => setMenuOpen(false)}>
                        <span>👤</span><span>Profile</span>
                      </Link>
                      <Link to="/dashboard" className="flex items-center space-x-2 px-3 py-2 text-sm text-gray-700 dark:text-dark-200 hover:bg-gray-50 dark:hover:bg-dark-700 rounded-lg" onClick={() => setMenuOpen(false)}>
                        <span>📊</span><span>Dashboard</span>
                      </Link>
                      <Link to="/new" className="flex items-center space-x-2 px-3 py-2 text-sm text-gray-700 dark:text-dark-200 hover:bg-gray-50 dark:hover:bg-dark-700 rounded-lg" onClick={() => setMenuOpen(false)}>
                        <span>➕</span><span>New Repository</span>
                      </Link>
                      <Link to="/settings" className="flex items-center space-x-2 px-3 py-2 text-sm text-gray-700 dark:text-dark-200 hover:bg-gray-50 dark:hover:bg-dark-700 rounded-lg" onClick={() => setMenuOpen(false)}>
                        <span>⚙️</span><span>Settings</span>
                      </Link>
                      <hr className="my-1 border-gray-100 dark:border-dark-700" />
                      <button onClick={() => { logout(); setMenuOpen(false); }} className="flex items-center space-x-2 w-full text-left px-3 py-2 text-sm text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg">
                        <span>🚪</span><span>Sign Out</span>
                      </button>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            ) : (
              <div className="flex items-center space-x-2">
                <Link to="/login" className="btn-ghost text-sm">Login</Link>
                <Link to="/register" className="btn-primary text-sm !py-2 !px-4">Sign Up</Link>
              </div>
            )}
          </div>
        </div>

        <AnimatePresence>
          {mobileSearch && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="md:hidden pb-3"
            >
              <form onSubmit={handleSearch}>
                <input
                  type="text"
                  placeholder="Search repos and users..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full px-4 py-2.5 bg-gray-100 dark:bg-dark-800 border border-gray-200 dark:border-dark-700 rounded-xl text-sm text-gray-900 dark:text-dark-100 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-green-500/40"
                  autoFocus
                />
              </form>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </nav>
  );
}
