import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { users as usersApi } from '../api';
import { useAuth } from '../context/AuthContext';
import PakistanFlag from '../components/PakistanFlag';
import RepoCard from '../components/RepoCard';

export default function Profile() {
  const { username } = useParams();
  const { user: currentUser } = useAuth();
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isFollowing, setIsFollowing] = useState(false);

  useEffect(() => {
    setLoading(true);
    usersApi.get(username)
      .then((res) => setProfile(res.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [username]);

  const handleFollow = async () => {
    try {
      if (isFollowing) { await usersApi.unfollow(username); setIsFollowing(false); }
      else { await usersApi.follow(username); setIsFollowing(true); }
    } catch {}
  };

  if (loading) return <div className="text-center py-20 text-gray-400 dark:text-dark-500"><div className="animate-spin w-8 h-8 border-2 border-green-500 border-t-transparent rounded-full mx-auto mb-4" /><p>Loading...</p></div>;
  if (!profile) return <div className="text-center py-20 text-red-500">User not found</div>;

  const { user, repos, followers, following } = profile;
  const isOwnProfile = currentUser && currentUser.id === user.id;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }}>
          <div className="card p-6 text-center">
            <div className="relative inline-block mx-auto mb-4">
              <motion.div
                className="w-24 h-24 rounded-2xl gradient-bg flex items-center justify-center text-white text-4xl font-bold shadow-lg"
                whileHover={{ scale: 1.05, rotate: 5 }}
              >
                {user.username[0].toUpperCase()}
              </motion.div>
              <motion.div
                className="absolute -top-3 -right-3"
                animate={{ y: [0, -4, 0], rotate: [0, 8, -8, 0] }}
                transition={{ duration: 2.5, repeat: Infinity, ease: 'easeInOut' }}
              >
                <div className="relative">
                  <motion.div
                    className="absolute -inset-2 rounded-full bg-green-500/20 blur-sm"
                    animate={{ scale: [1, 1.3, 1], opacity: [0.4, 0.8, 0.4] }}
                    transition={{ duration: 2, repeat: Infinity }}
                  />
                  <PakistanFlag size={30} animated />
                </div>
              </motion.div>
            </div>
            <h1 className="text-xl font-bold text-gray-900 dark:text-dark-100">{user.full_name || user.username}</h1>
            <p className="text-gray-500 dark:text-dark-400 text-sm">@{user.username}</p>
            {user.bio && <p className="text-sm text-gray-600 dark:text-dark-300 mt-2">{user.bio}</p>}
            {user.location && <p className="text-xs text-gray-400 dark:text-dark-500 mt-1">📍 {user.location}</p>}
            {user.website && (
              <a href={user.website.startsWith('http') ? user.website : `https://${user.website}`} className="text-xs text-blue-600 dark:text-blue-400 hover:underline block mt-1" target="_blank" rel="noopener noreferrer">
                🔗 {user.website.replace(/^https?:\/\//, '')}
              </a>
            )}
            <div className="flex justify-center space-x-6 mt-4 py-3 border-t border-gray-100 dark:border-dark-700">
              <div>
                <span className="font-bold text-lg text-gray-900 dark:text-dark-100">{repos.length}</span>
                <p className="text-gray-500 dark:text-dark-400 text-xs">Repos</p>
              </div>
              <div>
                <span className="font-bold text-lg text-gray-900 dark:text-dark-100">{followers}</span>
                <p className="text-gray-500 dark:text-dark-400 text-xs">Followers</p>
              </div>
              <div>
                <span className="font-bold text-lg text-gray-900 dark:text-dark-100">{following}</span>
                <p className="text-gray-500 dark:text-dark-400 text-xs">Following</p>
              </div>
            </div>
            {currentUser && !isOwnProfile && (
              <motion.button onClick={handleFollow} whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}
                className={`mt-3 w-full py-2 rounded-xl text-sm font-medium transition-all ${
                  isFollowing
                    ? 'bg-gray-100 dark:bg-dark-700 text-gray-700 dark:text-dark-200 border border-gray-200 dark:border-dark-600'
                    : 'btn-primary'
                }`}
              >
                {isFollowing ? 'Unfollow' : 'Follow'}
              </motion.button>
            )}
          </div>
        </motion.div>

        <div className="lg:col-span-2">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center space-x-2">
                <motion.div animate={{ y: [0, -3, 0] }} transition={{ duration: 2.5, repeat: Infinity }}>
                  <PakistanFlag size={26} animated />
                </motion.div>
                <h3 className="text-lg font-semibold text-gray-800 dark:text-dark-200">📦 Repositories</h3>
              </div>
              <span className="text-xs text-gray-400 dark:text-dark-500">{repos.length} total</span>
            </div>
            {repos.length === 0 ? (
              <div className="card p-12 text-center">
                <span className="text-4xl block mb-2">📦</span>
                <p className="text-gray-400 dark:text-dark-500">
                  {isOwnProfile ? "You haven't created any repositories yet." : `${username} hasn't created any repositories yet.`}
                </p>
                {isOwnProfile && <Link to="/new" className="btn-primary inline-block mt-4 text-sm">Create Repo</Link>}
              </div>
            ) : (
              <div className="space-y-4">
                {repos.map((repo, i) => (
                  <motion.div key={repo.id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}>
                    <RepoCard repo={repo} />
                  </motion.div>
                ))}
              </div>
            )}
          </motion.div>
        </div>
      </div>
    </div>
  );
}
