import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { files as filesApi } from '../api';

const fileIcons = {
  js: '📜', jsx: '⚛️', ts: '📘', tsx: '⚛️',
  py: '🐍', java: '☕', go: '🔵', rs: '🦀',
  html: '🌐', css: '🎨', json: '📋', md: '📝',
  txt: '📄', xml: '📰', yml: '⚙️', yaml: '⚙️',
  sh: '💻', bat: '💻', ps1: '💻', sql: '🗄️',
  c: '⚙️', cpp: '⚙️', h: '⚙️', php: '🐘',
  rb: '💎', swift: '🍎', kt: '📱', dart: '🎯',
  lock: '🔒', gitignore: '🙈', env: '🔑',
};

function getIcon(fileName) {
  if (!fileName.includes('.')) return '📁';
  const ext = fileName.split('.').pop().toLowerCase();
  return fileIcons[ext] || '📄';
}

export default function FileExplorer({ repoOwner, repoName, files, onRefresh, isOwner }) {
  const [newFileName, setNewFileName] = useState('');
  const [showNewFile, setShowNewFile] = useState(false);
  const [error, setError] = useState('');

  const handleCreateFile = async () => {
    if (!newFileName.trim()) return;
    try {
      await filesApi.save(repoOwner, repoName, { path: newFileName.trim(), content: '', message: `Create ${newFileName.trim()}` });
      setNewFileName('');
      setShowNewFile(false);
      onRefresh();
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to create file');
    }
  };

  const handleDelete = async (path) => {
    if (!confirm(`Delete "${path}"?`)) return;
    try {
      await filesApi.delete(repoOwner, repoName, path);
      onRefresh();
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to delete');
    }
  };

  return (
    <div className="card overflow-hidden">
      <div className="px-4 py-3 flex items-center justify-between border-b border-gray-200 dark:border-dark-700 bg-gray-50 dark:bg-dark-800">
        <span className="text-sm font-medium text-gray-700 dark:text-dark-200">📂 Files</span>
        {isOwner && (
          <button onClick={() => setShowNewFile(!showNewFile)} className="btn-ghost text-xs !px-3 !py-1">
            {showNewFile ? 'Cancel' : '+ New File'}
          </button>
        )}
      </div>

      <AnimatePresence>
        {showNewFile && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="px-4 py-3 bg-gray-50 dark:bg-dark-800/50 border-b border-gray-200 dark:border-dark-700"
          >
            <div className="flex items-center space-x-2">
              <input
                type="text"
                placeholder="path/to/file.js"
                value={newFileName}
                onChange={(e) => setNewFileName(e.target.value)}
                className="input-field text-sm flex-1"
                onKeyDown={(e) => e.key === 'Enter' && handleCreateFile()}
                autoFocus
              />
              <button onClick={handleCreateFile} className="btn-primary text-xs !py-2">Create</button>
            </div>
            {error && <p className="text-red-500 text-xs mt-1">{error}</p>}
          </motion.div>
        )}
      </AnimatePresence>

      <div className="divide-y divide-gray-100 dark:divide-dark-700/50">
        {files.length === 0 ? (
          <div className="px-4 py-12 text-center text-gray-400 dark:text-dark-500 text-sm">
            <span className="text-4xl block mb-2">📁</span>
            No files yet. Create your first file!
          </div>
        ) : (
          files.map((file) => (
            <div key={file.path} className="flex items-center justify-between px-4 py-2.5 hover:bg-gray-50 dark:hover:bg-dark-800/50 transition-colors group">
              <a
                href={file.is_dir ? undefined : `/${repoOwner}/${repoName}/blob/${file.path}`}
                className="flex items-center space-x-2 text-sm text-gray-700 dark:text-dark-200 hover:text-blue-600 dark:hover:text-blue-400"
              >
                <span className="text-base">{getIcon(file.path)}</span>
                <span className="font-medium truncate">{file.path.split('/').pop()}</span>
              </a>
              <div className="flex items-center space-x-3 text-xs text-gray-400 dark:text-dark-500">
                {!file.is_dir && <span>{file.size} B</span>}
                {isOwner && !file.is_dir && (
                  <button onClick={() => handleDelete(file.path)} className="opacity-0 group-hover:opacity-100 text-red-400 hover:text-red-600 transition-all">
                    🗑️
                  </button>
                )}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
