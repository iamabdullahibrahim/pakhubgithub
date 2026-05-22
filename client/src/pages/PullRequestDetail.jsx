import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { pulls as pullsApi } from '../api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../components/Toast';
import { useConfetti } from '../components/ConfettiEffect';
import ClickRipple from '../components/ClickRipple';
import EmojiReactions from '../components/EmojiReactions';

export default function PullRequestDetail() {
  const { owner, name, id } = useParams();
  const { user } = useAuth();
  const { addToast } = useToast() || {};
  const { fire, fireMerge } = useConfetti();
  const [pull, setPull] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    pullsApi.get(owner, name, id)
      .then((res) => setPull(res.data.pull))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [owner, name, id]);

  const handleAction = async (action) => {
    try {
      const data = {};
      if (action === 'close') data.is_open = false;
      if (action === 'reopen') data.is_open = true;
      if (action === 'merge') data.is_merged = true;
      const res = await pullsApi.update(owner, name, id, data);
      setPull(res.data.pull);
      if (action === 'merge') {
        addToast?.('Pull request merged!', 'merge');
        fireMerge();
      } else if (action === 'close') {
        addToast?.('Pull request closed', 'info');
      } else {
        addToast?.('Pull request reopened', 'success');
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
  if (!pull) return <div className="text-center py-20 text-red-500">Pull request not found</div>;

  const statusBadge = pull.is_merged
    ? { text: 'Merged', color: 'bg-purple-100 dark:bg-purple-900/30 text-purple-700 dark:text-purple-400 border-purple-200 dark:border-purple-800' }
    : pull.is_open
    ? { text: 'Open', color: 'bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400 border-green-200 dark:border-green-800' }
    : { text: 'Closed', color: 'bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-400 border-red-200 dark:border-red-800' };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-6">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
        <Link to={`/${owner}/${name}/pulls`} className="text-sm text-blue-600 dark:text-blue-400 hover:underline">&larr; Back to PRs</Link>
        <div className="card p-6 mt-4">
          <div className="flex items-start space-x-4">
            <motion.span
              className="text-2xl"
              animate={{ scale: [1, 1.2, 1] }}
              transition={{ duration: 0.5 }}
            >{pull.is_merged ? '✅' : pull.is_open ? '🟢' : '🔴'}</motion.span>
            <div className="flex-1">
              <div className="flex items-start justify-between">
                <div>
                  <h1 className="text-2xl font-bold text-gray-900 dark:text-dark-100">{pull.title}</h1>
                  <p className="text-sm text-gray-500 dark:text-dark-400 mt-1">
                    #{pull.id} opened {new Date(pull.created_at).toLocaleDateString('en-PK')} by <span className="font-medium text-gray-700 dark:text-dark-300">{pull.author_name}</span>
                  </p>
                  <div className="flex items-center gap-2 mt-2">
                    <span className={`badge text-xs border ${statusBadge.color}`}>{statusBadge.text}</span>
                    <span className="badge bg-gray-100 dark:bg-dark-700 text-gray-600 dark:text-dark-300 border border-gray-200 dark:border-dark-600">
                      {pull.source_branch} → {pull.target_branch}
                    </span>
                  </div>
                </div>
                {user && (
                  <div className="flex space-x-2">
                    {pull.is_open && !pull.is_merged && (
                      <>
                        <ClickRipple>
                          <motion.button onClick={() => handleAction('close')} whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}
                            className="px-4 py-2 rounded-xl text-sm font-medium bg-red-500 text-white hover:bg-red-600 transition-all">Close</motion.button>
                        </ClickRipple>
                        <ClickRipple>
                          <motion.button onClick={() => handleAction('merge')} whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}
                            className="px-4 py-2 rounded-xl text-sm font-medium bg-purple-500 text-white hover:bg-purple-600 transition-all">Merge PR</motion.button>
                        </ClickRipple>
                      </>
                    )}
                    {!pull.is_open && !pull.is_merged && (
                      <ClickRipple>
                        <motion.button onClick={() => handleAction('reopen')} whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}
                          className="px-4 py-2 rounded-xl text-sm font-medium bg-green-500 text-white hover:bg-green-600 transition-all">Reopen</motion.button>
                      </ClickRipple>
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>
          {pull.body && (
            <div className="mt-6 p-5 bg-gray-50 dark:bg-dark-800/50 rounded-xl border border-gray-200 dark:border-dark-700 whitespace-pre-wrap text-sm text-gray-700 dark:text-dark-200">
              {pull.body}
            </div>
          )}
          <div className="mt-4 pt-4 border-t border-gray-100 dark:border-dark-700">
            <EmojiReactions
              targetType="pull_request"
              targetId={pull.id}
              currentUser={user?.username}
            />
          </div>
        </div>
      </motion.div>
    </div>
  );
}
