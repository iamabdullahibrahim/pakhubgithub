import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { discussions as discussionsApi } from '../api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../components/Toast';
import ClickRipple from '../components/ClickRipple';

export default function DiscussionDetail() {
  const { owner, name, id } = useParams();
  const { user } = useAuth();
  const { addToast } = useToast() || {};
  const [discussion, setDiscussion] = useState(null);
  const [comments, setComments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [commentBody, setCommentBody] = useState('');

  const load = async () => {
    try { const res = await discussionsApi.get(owner, name, id); setDiscussion(res.data.discussion); setComments(res.data.comments); } catch {} finally { setLoading(false); }
  };
  useEffect(() => { load(); }, [owner, name, id]);

  const handleComment = async () => {
    if (!commentBody.trim()) return;
    try { await discussionsApi.addComment(owner, name, id, { body: commentBody }); setCommentBody(''); addToast?.('Comment added!', 'success'); load(); } catch {}
  };

  if (loading) return <div className="max-w-4xl mx-auto px-4 py-6"><div className="h-8 bg-gray-100 dark:bg-dark-800 rounded w-3/4 animate-pulse mb-4" /><div className="h-32 bg-gray-100 dark:bg-dark-800 rounded animate-pulse" /></div>;
  if (!discussion) return <div className="text-center py-20 text-gray-400">Discussion not found</div>;

  return (
    <div className="max-w-4xl mx-auto px-4 py-6">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
        <Link to={`/${owner}/${name}/discussions`} className="text-sm text-blue-600 hover:underline">&larr; Back</Link>
        <div className="card p-6 mt-4">
          <div className="flex items-center space-x-2 mb-1">
            {discussion.is_pinned ? <span className="text-xs">📌</span> : null}
            <span className="badge bg-gray-100 dark:bg-dark-700 text-[10px] capitalize">{discussion.category}</span>
          </div>
          <h1 className="text-xl font-bold text-gray-900 dark:text-dark-100 mb-1">{discussion.title}</h1>
          <p className="text-xs text-gray-500 dark:text-dark-400 mb-4">{discussion.author_name} · {new Date(discussion.created_at).toLocaleDateString('en-PK')}</p>
          {discussion.body && (
            <div className="p-4 bg-gray-50 dark:bg-dark-800/50 rounded-xl border border-gray-200 dark:border-dark-700 whitespace-pre-wrap text-sm text-gray-700 dark:text-dark-200 mb-6">
              {discussion.body}
            </div>
          )}

          <h3 className="text-sm font-semibold text-gray-700 dark:text-dark-300 mb-3">{comments.length} Comments</h3>
          <div className="space-y-3 mb-4">
            {comments.map((c) => (
              <motion.div key={c.id} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }}
                className="p-3 bg-gray-50 dark:bg-dark-800/50 rounded-xl border border-gray-100 dark:border-dark-700">
                <div className="flex items-center justify-between mb-1">
                  <span className="text-xs font-medium text-gray-700 dark:text-dark-300">{c.author_name}</span>
                  <span className="text-[10px] text-gray-400">{new Date(c.created_at).toLocaleDateString('en-PK')}</span>
                </div>
                <p className="text-xs text-gray-600 dark:text-dark-400 whitespace-pre-wrap">{c.body}</p>
              </motion.div>
            ))}
          </div>

          {user && (
            <div className="space-y-2">
              <textarea value={commentBody} onChange={(e) => setCommentBody(e.target.value)}
                placeholder="Write a comment..." className="w-full p-3 border border-gray-200 dark:border-dark-700 rounded-xl text-sm resize-none focus:outline-none focus:ring-2 focus:ring-green-500/40" rows={3} />
              <ClickRipple className="w-full"><button onClick={handleComment} className="btn-primary w-full text-sm py-2">Comment</button></ClickRipple>
            </div>
          )}
        </div>
      </motion.div>
    </div>
  );
}
