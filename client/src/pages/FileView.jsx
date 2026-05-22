import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { files as filesApi } from '../api';
import { useAuth } from '../context/AuthContext';
import PakistanFlag from '../components/PakistanFlag';

const isMarkdown = (path) => /\.md$/i.test(path);
const isImage = (path) => /\.(png|jpg|jpeg|gif|svg|webp)$/i.test(path);

export default function FileView() {
  const { owner, name } = useParams();
  const { user } = useAuth();
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [content, setContent] = useState('');
  const [saving, setSaving] = useState(false);

  const filePath = window.location.pathname.replace(`/${owner}/${name}/blob/`, '');

  useEffect(() => {
    if (!filePath) return;
    setLoading(true);
    filesApi.get(owner, name, filePath)
      .then((res) => { setFile(res.data.file); setContent(res.data.file.content || ''); })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [owner, name, filePath]);

  const handleSave = async () => {
    setSaving(true);
    try { await filesApi.save(owner, name, { path: filePath, content, message: `Update ${filePath}` }); setEditing(false); } catch {}
    setSaving(false);
  };

  if (loading) return <div className="text-center py-20 text-gray-400 dark:text-dark-500"><div className="animate-spin w-8 h-8 border-2 border-green-500 border-t-transparent rounded-full mx-auto mb-4" /><p>Loading file...</p></div>;
  if (!file) return <div className="text-center py-20 text-red-500">File not found</div>;

  const isOwner = user && user.id === file.repo_id;
  const fileName = filePath.split('/').pop();

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-6">
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
        <div className="flex items-center space-x-2 text-sm text-gray-500 dark:text-dark-400 mb-4">
          <motion.div animate={{ y: [0, -2, 0] }} transition={{ duration: 2.5, repeat: Infinity }}>
            <PakistanFlag size={18} animated />
          </motion.div>
          <Link to={`/${owner}`} className="hover:text-blue-600 dark:hover:text-blue-400">{owner}</Link>
          <span>/</span>
          <Link to={`/${owner}/${name}`} className="hover:text-blue-600 dark:hover:text-blue-400">{name}</Link>
          <span>/</span>
          <span className="text-gray-800 dark:text-dark-100 font-medium">{filePath}</span>
          {isOwner && !editing && (
            <button onClick={() => setEditing(true)} className="ml-auto btn-ghost text-xs !px-3 !py-1">✏️ Edit</button>
          )}
        </div>

        <div className="card overflow-hidden">
          <div className="px-4 py-3 flex items-center justify-between border-b border-gray-200 dark:border-dark-700 bg-gray-50 dark:bg-dark-800">
            <span className="text-sm font-medium text-gray-700 dark:text-dark-200">📄 {fileName}</span>
            <span className="text-xs text-gray-400 dark:text-dark-500">{file.size} B</span>
          </div>

          {editing ? (
            <div>
              <textarea value={content} onChange={(e) => setContent(e.target.value)} className="w-full p-4 font-mono text-sm bg-white dark:bg-dark-800 text-gray-900 dark:text-dark-100 border-0 focus:outline-none resize-y min-h-[400px]" />
              <div className="flex space-x-2 p-3 bg-gray-50 dark:bg-dark-800 border-t border-gray-200 dark:border-dark-700">
                <button onClick={handleSave} disabled={saving} className="btn-primary text-sm !py-2">{saving ? 'Saving...' : '💾 Save'}</button>
                <button onClick={() => { setEditing(false); setContent(file.content); }} className="btn-secondary text-sm !py-2">Cancel</button>
              </div>
            </div>
          ) : isMarkdown(filePath) ? (
            <div className="p-6 markdown-body">
              <ReactMarkdown remarkPlugins={[remarkGfm]}>{content}</ReactMarkdown>
            </div>
          ) : isImage(filePath) ? (
            <div className="p-6 text-center">
              <img src={`data:image/png;base64,${content}`} alt={fileName} className="max-w-full max-h-[600px] mx-auto rounded-lg shadow-md" />
            </div>
          ) : (
            <pre className="p-4 overflow-x-auto text-sm font-mono bg-white dark:bg-dark-800 text-gray-800 dark:text-dark-100 whitespace-pre-wrap">{content || '(empty file)'}</pre>
          )}
        </div>
      </motion.div>
    </div>
  );
}
