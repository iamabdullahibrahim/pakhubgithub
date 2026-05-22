import { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { reviews as reviewsApi } from '../api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../components/Toast';
import ClickRipple from '../components/ClickRipple';

export default function PullRequestReview({ pullId, files }) {
  const { owner, name } = useParams();
  const { user } = useAuth();
  const { addToast } = useToast() || {};
  const [comments, setComments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [body, setBody] = useState('');
  const [selectedFile, setSelectedFile] = useState('');
  const [selectedLine, setSelectedLine] = useState('');

  const loadComments = async () => {
    try { const res = await reviewsApi.list(owner, name, pullId); setComments(res.data.comments); } catch {} finally { setLoading(false); }
  };
  useEffect(() => { loadComments(); }, [owner, name, pullId]);

  const handleSubmit = async () => {
    if (!body.trim()) return;
    try {
      await reviewsApi.create(owner, name, pullId, { body, file_path: selectedFile || null, line: selectedLine ? parseInt(selectedLine) : null });
      setBody('');
      addToast?.('Review comment added', 'success');
      loadComments();
    } catch { addToast?.('Error posting comment', 'error'); }
  };

  return (
    <div className="space-y-4">
      <div className="card p-4">
        <h3 className="text-sm font-semibold text-gray-800 dark:text-dark-200 mb-3">Review Comments</h3>

        {loading ? (
          <div className="space-y-2">{[...Array(3)].map((_, i) => <div key={i} className="h-12 bg-gray-100 dark:bg-dark-800 rounded-lg animate-pulse" />)}</div>
        ) : comments.length === 0 ? (
          <p className="text-xs text-gray-400 dark:text-dark-500 text-center py-4">No review comments yet</p>
        ) : (
          <div className="space-y-3">
            {comments.map((c) => (
              <motion.div key={c.id} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }}
                className="p-3 bg-gray-50 dark:bg-dark-800/50 rounded-xl border border-gray-100 dark:border-dark-700">
                <div className="flex items-start justify-between mb-1">
                  <span className="text-xs font-medium text-gray-700 dark:text-dark-300">{c.author_name}</span>
                  <span className="text-[10px] text-gray-400 dark:text-dark-500">{new Date(c.created_at).toLocaleDateString('en-PK')}</span>
                </div>
                {c.file_path && (
                  <div className="flex items-center space-x-2 mb-1">
                    <span className="text-[10px] font-mono bg-gray-200 dark:bg-dark-700 px-1.5 py-0.5 rounded text-gray-600 dark:text-dark-400">{c.file_path}</span>
                    {c.line && <span className="text-[10px] text-gray-400">L{c.line}</span>}
                  </div>
                )}
                <p className="text-xs text-gray-600 dark:text-dark-400 whitespace-pre-wrap">{c.body}</p>
              </motion.div>
            ))}
          </div>
        )}

        {user && (
          <div className="mt-4 space-y-2">
            <div className="grid grid-cols-2 gap-2">
              <select value={selectedFile} onChange={(e) => setSelectedFile(e.target.value)}
                className="input-field text-xs py-1.5">
                <option value="">No file reference</option>
                {(files || []).map((f) => <option key={f} value={f}>{f}</option>)}
              </select>
              <input type="number" value={selectedLine} onChange={(e) => setSelectedLine(e.target.value)}
                placeholder="Line number" className="input-field text-xs py-1.5" />
            </div>
            <textarea value={body} onChange={(e) => setBody(e.target.value)}
              placeholder="Leave a review comment..."
              className="w-full p-3 border border-gray-200 dark:border-dark-700 rounded-xl text-xs resize-none focus:outline-none focus:ring-2 focus:ring-green-500/40"
              rows={3} />
            <ClickRipple className="w-full">
              <button onClick={handleSubmit} className="btn-primary w-full text-xs py-2">Submit Review</button>
            </ClickRipple>
          </div>
        )}
      </div>
    </div>
  );
}
