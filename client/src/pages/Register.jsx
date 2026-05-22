import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import ClickRipple from '../components/ClickRipple';
import { useConfetti } from '../components/ConfettiEffect';

export default function Register() {
  const { register, user } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ username: '', email: '', password: '', confirmPassword: '' });
  const [error, setError] = useState('');

  if (user) {
    navigate('/dashboard', { replace: true });
    return null;
  }

  const { fire } = useConfetti();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (form.password !== form.confirmPassword) {
      setError('Passwords do not match');
      return;
    }
    try {
      await register({ username: form.username, email: form.email, password: form.password });
      fire({ particleCount: 60, spread: 80, double: true });
      navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data?.error || 'Registration failed');
    }
  };

  return (
    <div className="min-h-[85vh] flex items-center justify-center px-4 py-12">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="w-full max-w-md">
        <div className="text-center mb-8">
            <motion.div className="flex justify-center mb-4 relative" animate={{ y: [0, -8, 0] }} transition={{ duration: 3.5, repeat: Infinity, ease: 'easeInOut' }}>
              <motion.div
                className="absolute -inset-4 rounded-full bg-green-500/10 blur-xl"
                animate={{ scale: [1, 1.2, 1], opacity: [0.3, 0.7, 0.3] }}
                transition={{ duration: 2.5, repeat: Infinity }}
              />
              <motion.span
                className="text-6xl block"
                animate={{ rotate: [0, 4, -4, 0], scale: [1, 1.05, 1] }}
                transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
              >🇵🇰</motion.span>
              <motion.div
                className="absolute -top-1 -right-2 text-lg"
                animate={{ opacity: [0, 1, 0], scale: [0.5, 1.2, 0.5], rotate: [0, 15, -15, 0] }}
                transition={{ duration: 2, repeat: Infinity }}
              >✨</motion.div>
            </motion.div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-dark-100">Join PakHub</h1>
          <p className="text-gray-500 dark:text-dark-400 text-sm mt-1">Create your account — it's free!</p>
        </div>
        <form onSubmit={handleSubmit} className="card p-6 space-y-4">
          {error && (
            <motion.div initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} className="bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 text-sm p-3 rounded-xl border border-red-200 dark:border-red-800">
              {error}
            </motion.div>
          )}
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-dark-300 mb-1.5">Username</label>
            <input type="text" value={form.username} onChange={(e) => setForm({ ...form, username: e.target.value })} className="input-field" placeholder="Choose a username" required minLength={3} />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-dark-300 mb-1.5">Email</label>
            <input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="input-field" placeholder="your@email.com" required />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-dark-300 mb-1.5">Password</label>
            <input type="password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} className="input-field" placeholder="At least 6 characters" required minLength={6} />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-dark-300 mb-1.5">Confirm Password</label>
            <input type="password" value={form.confirmPassword} onChange={(e) => setForm({ ...form, confirmPassword: e.target.value })} className="input-field" placeholder="Repeat your password" required />
          </div>
          <ClickRipple className="w-full">
            <motion.button type="submit" className="btn-primary w-full" whileHover={{ scale: 1.01 }} whileTap={{ scale: 0.99 }}>
              Create Account
            </motion.button>
          </ClickRipple>
          <p className="text-center text-sm text-gray-500 dark:text-dark-400">
            Already have an account? <Link to="/login" className="text-blue-600 dark:text-blue-400 hover:underline font-medium">Sign in</Link>
          </p>
        </form>
      </motion.div>
    </div>
  );
}
