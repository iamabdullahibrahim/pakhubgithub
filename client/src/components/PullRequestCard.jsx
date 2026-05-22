import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';

export default function PullRequestCard({ pull, repoOwner, repoName }) {
  const status = pull.is_merged
    ? { text: 'Merged', color: 'bg-purple-100 dark:bg-purple-900/30 text-purple-700 dark:text-purple-400 border-purple-200 dark:border-purple-800' }
    : pull.is_open
    ? { text: 'Open', color: 'bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400 border-green-200 dark:border-green-800' }
    : { text: 'Closed', color: 'bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-400 border-red-200 dark:border-red-800' };

  return (
    <motion.div
      initial={{ opacity: 0, y: 5 }}
      animate={{ opacity: 1, y: 0 }}
      className="border-b border-gray-100 dark:border-dark-700/50 py-3 px-2 hover:bg-gray-50 dark:hover:bg-dark-800/50 transition-colors"
    >
      <div className="flex items-start space-x-3">
        <span className={`mt-0.5 ${pull.is_merged ? 'text-purple-500' : pull.is_open ? 'text-green-500' : 'text-red-500'}`}>
          {pull.is_merged ? '✅' : pull.is_open ? '🟢' : '🔴'}
        </span>
        <div className="flex-1 min-w-0">
          <Link to={`/${repoOwner}/${repoName}/pulls/${pull.id}`} className="text-blue-600 dark:text-blue-400 font-medium hover:underline text-sm">
            {pull.title}
          </Link>
          <div className="flex flex-wrap items-center gap-2 mt-1">
            <span className={`badge text-xs border ${status.color}`}>{status.text}</span>
          </div>
          <p className="text-xs text-gray-400 dark:text-dark-500 mt-1">
            #{pull.id} opened {new Date(pull.created_at).toLocaleDateString('en-PK')} by {pull.author_name}
          </p>
        </div>
      </div>
    </motion.div>
  );
}
