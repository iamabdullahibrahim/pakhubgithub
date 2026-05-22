import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { issues as issuesApi } from '../api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../components/Toast';
import { useConfetti } from '../components/ConfettiEffect';
import ClickRipple from '../components/ClickRipple';
import EmojiReactions from '../components/EmojiReactions';

export default function IssueDetail() {
  const { owner, name, id } = useParams();
  const { user } = useAuth();
  const { addToast } = useToast() || {};
  const { fire } = useConfetti();
  const [issue, setIssue] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    issuesApi.get(owner, name, id)
      .then((res) => setIssue(res.data.issue))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [owner, name, id]);

  const handleClose = async () => {
    try {
      const res = await issuesApi.update(owner, name, id, { is_open: !issue.is_open });
      setIssue(res.data.issue);
      if (!res.data.issue.is_open) {
        addToast?.('Issue closed', 'success');
        fire({ particleCount: 20, spread: 40, origin: { y: 0.4 } });
      } else {
        addToast?.('Issue reopened', 'info');
      }
    } catch {}
  };

  if (loading) return (
    <div className="max-w-4xl mx-auto px-4 py-6 space-y-4">
      <div className="h-4 bg-gray-200 dark:bg-dark-700 rounded w-32 animate-pulse" />
      <div className="card p-6 space-y-4">
        <div className="h-8 bg-gray-200 dark:bg-dark-700 rounded w-3/4 animate-pulse" />
        <div className="h-4 bg-gray-200 dark:bg-dark-700 rounded w-1/2 animate-pulse" />
        <div className="h-32 bg-gray-200 dark:bg-dark-700 rounded animate-pulse" />
      </div>
    </div>
  );
  if (!issue) return <div className="text-center py-20 text-red-500">Issue not found</div>;

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-6">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
        <Link to={`/${owner}/${name}/issues`} className="text-sm text-blue-600 dark:text-blue-400 hover:underline">&larr; Back to Issues</Link>
        <div className="card p-6 mt-4">
          <div className="flex items-start space-x-4">
            <motion.span
              className="text-2xl"
              animate={{ scale: [1, 1.2, 1] }}
              transition={{ duration: 0.5 }}
            >{issue.is_open ? '🟢' : '🔴'}</motion.span>
            <div className="flex-1">
              <div className="flex items-start justify-between">
                <div>
                  <h1 className="text-2xl font-bold text-gray-900 dark:text-dark-100">{issue.title}</h1>
                  <p className="text-sm text-gray-500 dark:text-dark-400 mt-1">
                    #{issue.id} opened {new Date(issue.created_at).toLocaleDateString('en-PK')} by <span className="font-medium text-gray-700 dark:text-dark-300">{issue.author_name}</span>
                  </p>
                </div>
                {user && (user.id === issue.author_id) && (
                  <ClickRipple>
                    <motion.button onClick={handleClose} whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}
                      className={`px-4 py-2 rounded-xl text-sm font-medium text-white transition-all ${
                        issue.is_open ? 'bg-red-500 hover:bg-red-600' : 'bg-green-500 hover:bg-green-600'
                      }`}
                    >
                      {issue.is_open ? 'Close Issue' : 'Reopen'}
                    </motion.button>
                  </ClickRipple>
                )}
              </div>
              <div className="flex flex-wrap gap-1.5 mt-3">
                {issue.labels && issue.labels.split(',').filter(Boolean).map((label) => (
                  <span key={label} className="badge bg-gray-100 dark:bg-dark-700 text-gray-600 dark:text-dark-300 border border-gray-200 dark:border-dark-600">{label.trim()}</span>
                ))}
              </div>
            </div>
          </div>
          {issue.body && (
            <div className="mt-6 p-5 bg-gray-50 dark:bg-dark-800/50 rounded-xl border border-gray-200 dark:border-dark-700 whitespace-pre-wrap text-sm text-gray-700 dark:text-dark-200">
              {issue.body}
            </div>
          )}
          <div className="mt-4 pt-4 border-t border-gray-100 dark:border-dark-700">
            <EmojiReactions
              targetType="issue"
              targetId={issue.id}
              currentUser={user?.username}
            />
          </div>
        </div>
      </motion.div>
    </div>
  );
}
