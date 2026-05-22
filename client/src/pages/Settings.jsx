import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import { auth as authApi } from '../api';
import PakistanFlag from '../components/PakistanFlag';

export default function Settings() {
  const { user, updateUser, logout } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    full_name: user?.full_name || '',
    bio: user?.bio || '',
    location: user?.location || '',
    avatar_url: user?.avatar_url || '',
    website: user?.website || '',
  });
  const [message, setMessage] = useState({ text: '', type: '' });

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const res = await authApi.updateProfile(form);
      updateUser(res.data.user);
      setMessage({ text: '✅ Profile updated successfully!', type: 'success' });
      setTimeout(() => setMessage({ text: '', type: '' }), 3000);
    } catch (err) {
      setMessage({ text: '❌ ' + (err.response?.data?.error || 'Update failed'), type: 'error' });
    }
  };

  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 py-8">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
        <div className="flex items-center space-x-3 mb-6">
          <motion.div animate={{ y: [0, -4, 0], rotate: [0, 3, -3, 0] }} transition={{ duration: 3, repeat: Infinity }}>
            <PakistanFlag size={40} animated />
          </motion.div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-dark-100">⚙️ Settings</h1>
        </div>

        <form onSubmit={handleSubmit} className="card p-6 space-y-5">
          <h2 className="text-lg font-semibold text-gray-800 dark:text-dark-200">Profile</h2>

          {message.text && (
            <motion.div initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }}
              className={`text-sm p-3 rounded-xl border ${
                message.type === 'success'
                  ? 'bg-green-50 dark:bg-green-900/20 text-green-700 dark:text-green-400 border-green-200 dark:border-green-800'
                  : 'bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 border-red-200 dark:border-red-800'
              }`}
            >
              {message.text}
            </motion.div>
          )}

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-dark-300 mb-1.5">Username</label>
              <input type="text" value={user.username} disabled className="input-field bg-gray-50 dark:bg-dark-800 text-gray-500 dark:text-dark-400 cursor-not-allowed" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-dark-300 mb-1.5">Email</label>
              <input type="email" value={user.email} disabled className="input-field bg-gray-50 dark:bg-dark-800 text-gray-500 dark:text-dark-400 cursor-not-allowed" />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-dark-300 mb-1.5">Full Name</label>
            <input type="text" value={form.full_name} onChange={(e) => setForm({ ...form, full_name: e.target.value })} className="input-field" placeholder="Your full name" />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-dark-300 mb-1.5">Bio</label>
            <textarea value={form.bio} onChange={(e) => setForm({ ...form, bio: e.target.value })} className="input-field" rows={3} placeholder="Tell us about yourself" />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-dark-300 mb-1.5">Location</label>
              <input type="text" value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} className="input-field" placeholder="Pakistan" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-dark-300 mb-1.5">Website</label>
              <input type="url" value={form.website} onChange={(e) => setForm({ ...form, website: e.target.value })} className="input-field" placeholder="https://yoursite.com" />
            </div>
          </div>

          <motion.button type="submit" className="btn-primary" whileHover={{ scale: 1.01 }} whileTap={{ scale: 0.99 }}>
            Save Changes
          </motion.button>
        </form>

        <div className="card p-6 mt-6">
          <h2 className="text-lg font-semibold text-gray-800 dark:text-dark-200 mb-2">🚪 Sign Out</h2>
          <p className="text-sm text-gray-500 dark:text-dark-400 mb-4">Sign out of your account on this device.</p>
          <button onClick={() => { logout(); navigate('/'); }} className="bg-red-500 hover:bg-red-600 text-white px-6 py-2.5 rounded-xl text-sm font-medium transition-all active:scale-95">
            Sign Out
          </button>
        </div>
      </motion.div>
    </div>
  );
}
