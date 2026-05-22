import { useState, useEffect } from 'react';
import { useParams, useNavigate, useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { files as filesApi, history as historyApi } from '../api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../components/Toast';
import ClickRipple from '../components/ClickRipple';

export default function CodeEditor() {
  const { owner, name } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { addToast } = useToast() || {};
  const [searchParams] = useSearchParams();
  const filePath = searchParams.get('path') || '';
  const [content, setContent] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');
  const [isNew, setIsNew] = useState(!filePath);

  useEffect(() => {
    if (filePath && !isNew) {
      filesApi.get(owner, name, filePath)
        .then((res) => { setContent(res.data.file.content || ''); setLoading(false); })
        .catch(() => { setContent(''); setLoading(false); setIsNew(true); });
    } else {
      setLoading(false);
    }
  }, [owner, name, filePath]);

  const handleSave = async () => {
    if (!user) { addToast?.('Login to edit', 'warning'); return; }
    if (!filePath && !isNew) { addToast?.('No file path', 'error'); return; }
    setSaving(true);
    try {
      const path = isNew ? prompt('Enter file path (e.g. src/index.js):') : filePath;
      if (!path) { setSaving(false); return; }
      await filesApi.save(owner, name, { path, content, message: message || `Updated ${path}` });
      addToast?.('File saved!', 'success');
      navigate(`/${owner}/${name}?path=${encodeURIComponent(path)}`);
    } catch {
      addToast?.('Failed to save', 'error');
    } finally { setSaving(false); }
  };

  const handleDelete = async () => {
    if (!confirm('Delete this file?')) return;
    try {
      await filesApi.delete(owner, name, filePath);
      addToast?.('File deleted', 'info');
      navigate(`/${owner}/${name}`);
    } catch { addToast?.('Failed to delete', 'error'); }
  };

  const ext = filePath.split('.').pop();
  const langMap = { js: 'javascript', ts: 'typescript', py: 'python', jsx: 'javascript', tsx: 'typescript', html: 'html', css: 'css', json: 'json', md: 'markdown' };

  return (
    <div className="max-w-6xl mx-auto px-4 py-6">
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center space-x-3">
            <span className="text-lg">🇵🇰</span>
            <div>
              <h1 className="text-xl font-bold text-gray-900 dark:text-dark-100">
                {isNew ? 'New File' : `Editing ${filePath}`}
              </h1>
              <p className="text-xs text-gray-500 dark:text-dark-400">
                {owner}/{name}
              </p>
            </div>
          </div>
          <div className="flex space-x-2">
            {!isNew && (
              <ClickRipple>
                <button onClick={handleDelete} className="px-4 py-2 rounded-xl text-sm font-medium border border-red-200 dark:border-red-800 text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 transition-all">Delete</button>
              </ClickRipple>
            )}
            <ClickRipple>
              <button onClick={handleSave} disabled={saving}
                className="btn-primary text-sm px-6 py-2 disabled:opacity-50">
                {saving ? 'Saving...' : 'Save Changes'}
              </button>
            </ClickRipple>
          </div>
        </div>

        <div className="mb-3">
          <input type="text" value={message} onChange={(e) => setMessage(e.target.value)}
            placeholder="Commit message (optional)"
            className="input-field w-full text-sm" />
        </div>

        {loading ? (
          <div className="h-96 bg-gray-100 dark:bg-dark-800 rounded-xl animate-pulse" />
        ) : (
          <div className="border border-gray-200 dark:border-dark-700 rounded-xl overflow-hidden">
            <div className="flex items-center justify-between px-4 py-2 bg-gray-50 dark:bg-dark-800 border-b border-gray-200 dark:border-dark-700">
              <span className="text-xs text-gray-500 dark:text-dark-400 font-mono">
                {filePath || 'untitled'} · {langMap[ext] || 'text'}
              </span>
              <span className="text-xs text-gray-400 dark:text-dark-500">
                {(content || '').split('\n').length} lines
              </span>
            </div>
            <textarea
              value={content}
              onChange={(e) => setContent(e.target.value)}
              className="w-full h-[500px] p-4 bg-gray-900 dark:bg-dark-950 text-green-400 font-mono text-sm leading-relaxed resize-none focus:outline-none border-0"
              placeholder="Start typing your code..."
              spellCheck={false}
            />
          </div>
        )}
      </motion.div>
    </div>
  );
}
