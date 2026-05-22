import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { issues as issuesApi } from '../api';
import IssueCard from '../components/IssueCard';
import PakistanFlag from '../components/PakistanFlag';
import { useAuth } from '../context/AuthContext';

export default function Issues() {
  const { owner, name } = useParams();
  const { user } = useAuth();
  const [issues, setIssues] = useState([]);
  const [filter, setFilter] = useState('open');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    issuesApi.list(owner, name, filter)
      .then((res) => setIssues(res.data.issues))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [owner, name, filter]);

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-6">
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
        <div className="flex items-center justify-between mb-4">
          <div>
            <Link to={`/${owner}/${name}`} className="text-sm text-blue-600 dark:text-blue-400 hover:underline">{owner}/{name}</Link>
            <div className="flex items-center space-x-2">
              <motion.div animate={{ y: [0, -3, 0] }} transition={{ duration: 2.5, repeat: Infinity }}>
                <PakistanFlag size={28} animated />
              </motion.div>
              <h1 className="text-xl font-bold text-gray-900 dark:text-dark-100">🐛 Issues</h1>
            </div>
          </div>
          {user && (
            <Link to={`/${owner}/${name}/issues/new`} className="btn-primary text-sm">+ New Issue</Link>
          )}
        </div>

        <div className="flex space-x-2 mb-4">
          {['open', 'closed'].map((s) => (
            <motion.button
              key={s}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => setFilter(s)}
              className={`px-4 py-1.5 rounded-xl text-sm font-medium transition-all ${
                filter === s
                  ? 'bg-green-600 dark:bg-green-500 text-white shadow-sm'
                  : 'bg-gray-100 dark:bg-dark-800 text-gray-600 dark:text-dark-300 hover:bg-gray-200 dark:hover:bg-dark-700 border border-gray-200 dark:border-dark-700'
              }`}
            >
              {s.charAt(0).toUpperCase() + s.slice(1)}
            </motion.button>
          ))}
        </div>

        <div className="card overflow-hidden">
          {loading ? (
            <div className="p-8 text-center text-gray-400 dark:text-dark-500"><div className="animate-spin w-6 h-6 border-2 border-green-500 border-t-transparent rounded-full mx-auto mb-2" /><p>Loading...</p></div>
          ) : issues.length === 0 ? (
            <div className="p-12 text-center text-gray-400 dark:text-dark-500">
              <span className="text-4xl block mb-2">✅</span>
              <p className="text-sm">No {filter} issues.</p>
            </div>
          ) : (
            issues.map((issue) => <IssueCard key={issue.id} issue={issue} repoOwner={owner} repoName={name} />)
          )}
        </div>
      </motion.div>
    </div>
  );
}
