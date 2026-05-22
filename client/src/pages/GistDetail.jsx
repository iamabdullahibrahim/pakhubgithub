import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { gists as gistsApi } from '../api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../components/Toast';

export default function GistDetail() {
  const { id } = useParams();
  const { user } = useAuth();
  const { addToast } = useToast() || {};
  const [gist, setGist] = useState(null);
  const [files, setFiles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [starred, setStarred] = useState(false);

  useEffect(() => {
    gistsApi.get(id)
      .then((res) => { setGist(res.data.gist); setFiles(res.data.files); })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [id]);

  const handleStar = async () => {
    try { const res = await gistsApi.star(id); setStarred(res.data.starred); addToast?.(res.data.starred ? 'Starred!' : 'Unstarred', 'success'); } catch {}
  };

  if (loading) return <div className="max-w-4xl mx-auto px-4 py-6"><div className="h-8 bg-gray-100 dark:bg-dark-800 rounded w-64 animate-pulse mb-6" /><div className="h-96 bg-gray-100 dark:bg-dark-800 rounded-xl animate-pulse" /></div>;
  if (!gist) return <div className="text-center py-20 text-gray-400">Gist not found</div>;

  return (
    <div className="max-w-4xl mx-auto px-4 py-6">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
        <Link to="/gists" className="text-sm text-blue-600 hover:underline">&larr; Back to Gists</Link>
        <div className="card p-6 mt-4">
          <div className="flex items-start justify-between mb-4">
            <div>
              <h1 className="text-xl font-bold text-gray-900 dark:text-dark-100">{gist.description || 'Untitled gist'}</h1>
              <p className="text-xs text-gray-500 dark:text-dark-400 mt-1">by {gist.username} · {new Date(gist.created_at).toLocaleDateString('en-PK')} · {gist.is_public ? 'Public' : 'Secret'}</p>
            </div>
            {user && <button onClick={handleStar} className="btn-ghost text-xs px-3 py-1.5">{starred ? '⭐ Starred' : '☆ Star'}</button>}
          </div>
          <div className="space-y-4">
            {files.map((file, i) => (
              <div key={file.id} className="border border-gray-200 dark:border-dark-700 rounded-xl overflow-hidden">
                <div className="flex items-center justify-between px-4 py-2 bg-gray-50 dark:bg-dark-800 border-b border-gray-200 dark:border-dark-700">
                  <span className="text-xs font-mono font-medium text-gray-700 dark:text-dark-300">{file.filename}</span>
                  {file.language && <span className="text-xs text-gray-400 dark:text-dark-500">{file.language}</span>}
                </div>
                <pre className="p-4 bg-gray-900 dark:bg-dark-950 text-green-400 text-xs font-mono overflow-x-auto whitespace-pre-wrap">{file.content}</pre>
              </div>
            ))}
          </div>
        </div>
      </motion.div>
    </div>
  );
}
