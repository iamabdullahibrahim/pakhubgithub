import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';

const labelColors = {
  bug: 'bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-400 border-red-200 dark:border-red-800',
  enhancement: 'bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400 border-blue-200 dark:border-blue-800',
  question: 'bg-yellow-100 dark:bg-yellow-900/30 text-yellow-700 dark:text-yellow-400 border-yellow-200 dark:border-yellow-800',
  documentation: 'bg-purple-100 dark:bg-purple-900/30 text-purple-700 dark:text-purple-400 border-purple-200 dark:border-purple-800',
  'good first issue': 'bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400 border-green-200 dark:border-green-800',
  'help wanted': 'bg-orange-100 dark:bg-orange-900/30 text-orange-700 dark:text-orange-400 border-orange-200 dark:border-orange-800',
};

export default function IssueCard({ issue, repoOwner, repoName }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 5 }}
      animate={{ opacity: 1, y: 0 }}
      className="border-b border-gray-100 dark:border-dark-700/50 py-3 px-2 hover:bg-gray-50 dark:hover:bg-dark-800/50 transition-colors"
    >
      <div className="flex items-start space-x-3">
        <span className={`mt-0.5 ${issue.is_open ? 'text-green-500' : 'text-red-500'}`}>
          {issue.is_open ? '🟢' : '🔴'}
        </span>
        <div className="flex-1 min-w-0">
          <Link to={`/${repoOwner}/${repoName}/issues/${issue.id}`} className="text-blue-600 dark:text-blue-400 font-medium hover:underline text-sm">
            {issue.title}
          </Link>
          <div className="flex flex-wrap items-center gap-1.5 mt-1">
            {issue.labels && issue.labels.split(',').filter(Boolean).map((label) => (
              <span key={label} className={`badge text-xs border ${labelColors[label.trim()] || 'bg-gray-100 dark:bg-dark-700 text-gray-600 dark:text-dark-300 border-gray-200 dark:border-dark-600'}`}>
                {label.trim()}
              </span>
            ))}
          </div>
          <p className="text-xs text-gray-400 dark:text-dark-500 mt-1">
            #{issue.id} opened {new Date(issue.created_at).toLocaleDateString('en-PK')} by {issue.author_name}
          </p>
        </div>
      </div>
    </motion.div>
  );
}
