import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { repos as reposApi } from '../api';
import RepoCard from '../components/RepoCard';
import { useAuth } from '../context/AuthContext';
import ClickRipple from '../components/ClickRipple';
import { useConfetti } from '../components/ConfettiEffect';

const fadeUp = {
  hidden: { opacity: 0, y: 30 },
  visible: (i = 0) => ({ opacity: 1, y: 0, transition: { duration: 0.5, delay: i * 0.1 } }),
};

const stagger = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.08 } },
};

const stats = [
  { value: '100%', label: 'Pakistani Made', icon: 'pakflag' },
  { value: 'Open', label: 'Source Platform', icon: '📂' },
  { value: 'Free', label: 'For Everyone', icon: '🎯' },
  { value: '24/7', label: 'Community', icon: '🌙' },
];

const features = [
  { icon: '📦', title: 'Unlimited Repos', desc: 'Create as many public or private repositories as you need.' },
  { icon: '🔄', title: 'Pull Requests', desc: 'Review code changes and collaborate with your team seamlessly.' },
  { icon: '🐛', title: 'Issue Tracking', desc: 'Track bugs, feature requests, and tasks with labels.' },
  { icon: '👥', title: 'Team Profiles', desc: 'Connect with Pakistani developers and follow their work.' },
  { icon: '🔍', title: 'Smart Search', desc: 'Find repos, users, and code across the platform instantly.' },
  { icon: '🌙', title: 'Dark Mode', desc: 'Code comfortably at night with our built-in dark theme.' },
];

export default function Home() {
  const { user } = useAuth();
  const [trending, setTrending] = useState([]);

  useEffect(() => {
    reposApi.list({ trending: true, limit: 8 })
      .then((res) => setTrending(res.data.repos))
      .catch(() => {});
  }, []);

  const { fire } = useConfetti();

  if (user) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
        <motion.div initial="hidden" animate="visible" variants={stagger} className="mb-8">
          <motion.div
            variants={fadeUp}
            className="card p-6 mb-6 overflow-hidden relative"
          >
            <motion.div
              className="absolute -inset-4 bg-gradient-to-r from-green-500/5 via-transparent to-green-500/5"
              animate={{ x: ['-100%', '200%'] }}
              transition={{ duration: 4, repeat: Infinity, ease: 'linear' }}
            />
            <div className="flex items-center space-x-4 relative">
              <motion.div
                animate={{ rotate: [0, 8, -8, 0], scale: [1, 1.08, 1] }}
                transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
                className="relative"
              >
                <motion.div
                  className="absolute -inset-2 rounded-full bg-green-500/15 blur-md"
                  animate={{ scale: [1, 1.2, 1], opacity: [0.5, 1, 0.5] }}
                  transition={{ duration: 2.5, repeat: Infinity }}
                />
                <span className="text-4xl block">🇵🇰</span>
              </motion.div>
              <div>
                <h1 className="text-2xl font-bold text-gray-900 dark:text-dark-100">
                  Assalam-o-Alaikum, {user.full_name || user.username}! 👋
                </h1>
                <p className="text-gray-500 dark:text-dark-400">What are you building today?</p>
              </div>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-6">
              <Link to="/new"><ClickRipple className="flex items-center space-x-2 bg-green-50 dark:bg-green-900/20 text-green-700 dark:text-green-400 p-3 rounded-xl hover:bg-green-100 dark:hover:bg-green-900/40 transition-all group"><span className="text-lg">➕</span><span className="text-sm font-medium group-hover:ml-0.5 transition-all">New Repo</span></ClickRipple></Link>
              <Link to="/explore"><ClickRipple className="flex items-center space-x-2 bg-blue-50 dark:bg-blue-900/20 text-blue-700 dark:text-blue-400 p-3 rounded-xl hover:bg-blue-100 dark:hover:bg-blue-900/40 transition-all group"><span className="text-lg">🔭</span><span className="text-sm font-medium group-hover:ml-0.5 transition-all">Explore</span></ClickRipple></Link>
              <Link to={`/${user.username}`}><ClickRipple className="flex items-center space-x-2 bg-purple-50 dark:bg-purple-900/20 text-purple-700 dark:text-purple-400 p-3 rounded-xl hover:bg-purple-100 dark:hover:bg-purple-900/40 transition-all group"><span className="text-lg">👤</span><span className="text-sm font-medium group-hover:ml-0.5 transition-all">Profile</span></ClickRipple></Link>
              <Link to="/dashboard"><ClickRipple className="flex items-center space-x-2 bg-orange-50 dark:bg-orange-900/20 text-orange-700 dark:text-orange-400 p-3 rounded-xl hover:bg-orange-100 dark:hover:bg-orange-900/40 transition-all group"><span className="text-lg">📊</span><span className="text-sm font-medium group-hover:ml-0.5 transition-all">Dashboard</span></ClickRipple></Link>
            </div>
          </motion.div>
        </motion.div>

        <motion.div initial="hidden" animate="visible" variants={stagger}>
          <motion.div variants={fadeUp} className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-800 dark:text-dark-200">🔥 Trending Repositories</h3>
            <Link to="/explore" className="text-sm text-blue-600 dark:text-blue-400 hover:underline">View all</Link>
          </motion.div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {trending.map((repo, i) => (
              <motion.div key={repo.id} variants={fadeUp} custom={i}>
                <RepoCard repo={repo} />
              </motion.div>
            ))}
            {trending.length === 0 && (
              <div className="col-span-2 text-center py-12 text-gray-400 dark:text-dark-500 card p-8">
                <span className="text-4xl block mb-2">📦</span>
                <p>No repositories yet. Be the first to create one!</p>
              </div>
            )}
          </div>
        </motion.div>
      </div>
    );
  }

  return (
    <div>
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 gradient-bg opacity-5 dark:opacity-10" />
        <div className="absolute top-20 left-10 w-72 h-72 bg-green-500 rounded-full blur-[128px] opacity-20 dark:opacity-10 animate-pulse-slow" />
        <div className="absolute bottom-20 right-10 w-96 h-96 bg-emerald-400 rounded-full blur-[128px] opacity-20 dark:opacity-10 animate-pulse-slow" style={{ animationDelay: '1s' }} />
        <div className="absolute top-1/3 right-1/4 w-48 h-48 bg-green-300 rounded-full blur-[100px] opacity-10 dark:opacity-5 animate-pulse-slow" style={{ animationDelay: '2s' }} />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-20 md:py-32 relative">
          <motion.div initial="hidden" animate="visible" variants={stagger} className="text-center">

            <motion.div
              variants={fadeUp}
              className="inline-block mb-6"
              animate={{ y: [0, -14, 0] }}
              transition={{ duration: 3.5, repeat: Infinity, ease: 'easeInOut' }}
            >
              <div className="relative">
                <motion.div
                  className="absolute -inset-4 rounded-full bg-green-500/20 blur-xl"
                  animate={{ scale: [1, 1.15, 1], opacity: [0.4, 0.8, 0.4] }}
                  transition={{ duration: 2.5, repeat: Infinity }}
                />
                <motion.span
                  className="text-8xl block"
                  animate={{ rotate: [0, 5, -5, 0], scale: [1, 1.05, 1] }}
                  transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
                >🇵🇰</motion.span>

                <motion.div
                  className="absolute -top-3 -right-3 text-lg"
                  animate={{ opacity: [0, 1, 0], scale: [0.5, 1.3, 0.5], rotate: [0, 20, -20, 0] }}
                  transition={{ duration: 2, repeat: Infinity, delay: 0.3 }}
                >✨</motion.div>
                <motion.div
                  className="absolute -bottom-2 -left-2 text-md"
                  animate={{ opacity: [0, 1, 0], scale: [0.5, 1.2, 0.5] }}
                  transition={{ duration: 2.5, repeat: Infinity, delay: 1 }}
                >⭐</motion.div>
                <motion.div
                  className="absolute -top-1 -left-1 text-sm"
                  animate={{ opacity: [0, 0.8, 0], scale: [0.3, 1.1, 0.3] }}
                  transition={{ duration: 3, repeat: Infinity, delay: 1.8 }}
                >🌟</motion.div>

                <motion.div
                  className="absolute -right-1 -bottom-1 text-xs"
                  animate={{ opacity: [0, 0.6, 0], y: [0, -8, 0] }}
                  transition={{ duration: 2.8, repeat: Infinity, delay: 0.8 }}
                >💫</motion.div>
              </div>
            </motion.div>

            <motion.h1
              variants={fadeUp}
              className="text-5xl md:text-7xl font-bold mb-6"
              animate={{ textShadow: ['0 0 20px rgba(1,65,28,0)', '0 0 40px rgba(1,65,28,0.3)', '0 0 20px rgba(1,65,28,0)'] }}
              transition={{ duration: 3, repeat: Infinity }}
            >
              <span className="gradient-text">PakHub</span>
            </motion.h1>

            <motion.p variants={fadeUp} className="text-xl md:text-2xl text-gray-600 dark:text-dark-300 mb-4 max-w-2xl mx-auto">
              Pakistan's Open Source Platform
            </motion.p>
            <motion.p variants={fadeUp} className="text-base text-gray-500 dark:text-dark-400 mb-10 max-w-xl mx-auto">
              Code, Collaborate, and Contribute — built by Pakistani developers, for the world.
            </motion.p>

            <motion.div variants={fadeUp} className="flex flex-col sm:flex-row items-center justify-center space-y-4 sm:space-y-0 sm:space-x-4">
              <Link to="/register">
                <ClickRipple className="btn-primary text-lg px-8 py-3 shadow-lg hover:shadow-xl animate-glow"
                  onClick={() => fire({ particleCount: 40, spread: 60, origin: { y: 0.5 } })}
                >
                  Get Started Free
                </ClickRipple>
              </Link>
              <Link to="/explore">
                <ClickRipple className="btn-secondary text-lg px-8 py-3">
                  Explore Repos
                </ClickRipple>
              </Link>
            </motion.div>
          </motion.div>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-16">
        <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={stagger}>
          <motion.div variants={fadeUp} className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-16">
            {stats.map((stat, i) => (
              <motion.div
                key={stat.label}
                variants={fadeUp}
                custom={i}
                whileHover={{ scale: 1.05, y: -4 }}
                className="card p-5 text-center relative overflow-hidden group"
              >
                <motion.div
                  className="absolute inset-0 bg-gradient-to-b from-green-500/5 to-transparent"
                  initial={{ opacity: 0 }}
                  whileHover={{ opacity: 1 }}
                  transition={{ duration: 0.3 }}
                />
                <span className="text-3xl mb-2 block flex justify-center relative">
                  {stat.icon === 'pakflag' ? (
                    <motion.span
                      className="text-3xl"
                      animate={{ y: [0, -3, 0] }}
                      transition={{ duration: 2.5, repeat: Infinity, delay: i * 0.3 }}
                    >
                      🇵🇰
                    </motion.span>
                  ) : (
                    <motion.span
                      animate={{ y: [0, -3, 0] }}
                      transition={{ duration: 2.5, repeat: Infinity, delay: i * 0.3 }}
                    >
                      {stat.icon}
                    </motion.span>
                  )}
                </span>
                <p className="text-2xl font-bold gradient-text relative">{stat.value}</p>
                <p className="text-sm text-gray-500 dark:text-dark-400 relative">{stat.label}</p>
              </motion.div>
            ))}
          </motion.div>
        </motion.div>

        <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={stagger}>
          <motion.div variants={fadeUp} className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 dark:text-dark-100 mb-4">Why <span className="gradient-text">PakHub</span>?</h2>
            <p className="text-gray-500 dark:text-dark-400 max-w-lg mx-auto">Everything you love about GitHub, with a Pakistani touch.</p>
          </motion.div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map((feature, i) => (
              <motion.div
                key={feature.title}
                variants={fadeUp}
                custom={i}
                whileHover={{ y: -4, transition: { duration: 0.2 } }}
                className="card p-6 hover:shadow-lg transition-all duration-300 group"
              >
                <span className="text-3xl mb-3 block group-hover:scale-110 transition-transform duration-300">{feature.icon}</span>
                <h3 className="text-lg font-semibold text-gray-900 dark:text-dark-100 mb-2">{feature.title}</h3>
                <p className="text-sm text-gray-500 dark:text-dark-400">{feature.desc}</p>
              </motion.div>
            ))}
          </div>
        </motion.div>
      </section>

      <section className="gradient-bg py-16">
        <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={stagger} className="max-w-4xl mx-auto px-4 sm:px-6 text-center">
          <motion.div variants={fadeUp}>
            <span className="text-6xl block mb-4 animate-float">🚀</span>
            <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">Ready to Start Building?</h2>
            <p className="text-green-100 text-lg mb-8 max-w-lg mx-auto">Join Pakistan's growing developer community. It's free!</p>
            <Link to="/register" className="inline-block bg-white text-green-700 px-8 py-3 rounded-xl font-semibold text-lg hover:bg-green-50 transition-all duration-300 shadow-lg hover:shadow-xl active:scale-95">
              Create Your Account
            </Link>
          </motion.div>
        </motion.div>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-12">
        <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={stagger}>
          <motion.div variants={fadeUp} className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-800 dark:text-dark-200">🔥 Trending on PakHub</h3>
            <Link to="/explore" className="text-sm text-blue-600 dark:text-blue-400 hover:underline">View all</Link>
          </motion.div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {trending.map((repo, i) => (
              <motion.div key={repo.id} variants={fadeUp} custom={i}>
                <RepoCard repo={repo} />
              </motion.div>
            ))}
            {trending.length === 0 && (
              <div className="col-span-2 text-center py-12 text-gray-400 dark:text-dark-500">
                <p>No trending repositories yet.</p>
              </div>
            )}
          </div>
        </motion.div>
      </section>
    </div>
  );
}
