import { useState, useEffect } from 'react';
import { useParams, Link, useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { wiki as wikiApi } from '../api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../components/Toast';
import ClickRipple from '../components/ClickRipple';

export default function Wiki() {
  const { owner, name } = useParams();
  const { user } = useAuth();
  const { addToast } = useToast() || {};
  const [searchParams] = useSearchParams();
  const slug = searchParams.get('slug') || 'home';
  const [page, setPage] = useState(null);
  const [pages, setPages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');

  const load = async () => {
    try {
      const res = await wikiApi.get(owner, name, slug);
      setPages(res.data.pages || []);
      if (res.data.page) { setPage(res.data.page); setTitle(res.data.page.title); setContent(res.data.page.content || ''); }
      else { setPage(null); setTitle('Home'); setContent(''); }
    } catch {} finally { setLoading(false); }
  };
  useEffect(() => { load(); }, [owner, name, slug]);

  const handleSave = async () => {
    try {
      await wikiApi.save(owner, name, { title, content });
      addToast?.('Wiki page saved!', 'success');
      setEditing(false);
      load();
    } catch { addToast?.('Error saving', 'error'); }
  };

  const handleDelete = async () => {
    if (!confirm('Delete this page?')) return;
    try { await wikiApi.delete(owner, name, slug); addToast?.('Deleted', 'info'); window.location.href = `/${owner}/${name}/wiki`; } catch {}
  };

  return (
    <div className="max-w-5xl mx-auto px-4 py-6">
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center space-x-3">
            <span className="text-lg">🇵🇰</span>
            <div>
              <h1 className="text-xl font-bold text-gray-900 dark:text-dark-100">Wiki</h1>
              <p className="text-xs text-gray-500 dark:text-dark-400">{owner}/{name}</p>
            </div>
          </div>
          <div className="flex space-x-2">
            {user && (
              <>
                <ClickRipple><button onClick={() => setEditing(!editing)} className="btn-ghost text-sm px-3 py-1.5">{editing ? 'View' : 'Edit'}</button></ClickRipple>
                {editing && <ClickRipple><button onClick={handleSave} className="btn-primary text-sm px-4 py-1.5">Save</button></ClickRipple>}
                {page && <ClickRipple><button onClick={handleDelete} className="text-xs text-red-500 px-3 py-1.5">Delete</button></ClickRipple>}
              </>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          <div className="lg:col-span-1">
            <div className="card p-3">
              <h3 className="text-xs font-semibold text-gray-500 dark:text-dark-400 uppercase tracking-wider mb-2">Pages</h3>
              <div className="space-y-1">
                {pages.map((p) => (
                  <Link key={p.id} to={`/${owner}/${name}/wiki?slug=${p.slug}`}
                    className={`block px-3 py-1.5 rounded-lg text-xs transition-all ${slug === p.slug ? 'bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400 font-medium' : 'text-gray-600 dark:text-dark-300 hover:bg-gray-50 dark:hover:bg-dark-700'}`}>
                    {p.title}
                  </Link>
                ))}
                {user && (
                  <button onClick={() => { const t = prompt('Page title:'); if (t) { setTitle(t); setContent(''); setEditing(true); } }}
                    className="w-full text-left px-3 py-1.5 rounded-lg text-xs text-green-600 hover:bg-green-50 dark:hover:bg-green-900/20 mt-2">
                    + New Page
                  </button>
                )}
              </div>
            </div>
          </div>

          <div className="lg:col-span-3">
            {loading ? (
              <div className="card p-6 space-y-3">
                <div className="h-8 bg-gray-100 dark:bg-dark-800 rounded w-1/2 animate-pulse" />
                <div className="h-64 bg-gray-100 dark:bg-dark-800 rounded animate-pulse" />
              </div>
            ) : editing ? (
              <div className="card p-4 space-y-3">
                <input type="text" value={title} onChange={(e) => setTitle(e.target.value)}
                  className="input-field text-lg font-bold" placeholder="Page title" />
                <textarea value={content} onChange={(e) => setContent(e.target.value)}
                  className="w-full h-96 p-3 border border-gray-200 dark:border-dark-700 rounded-xl text-sm font-mono resize-none focus:outline-none focus:ring-2 focus:ring-green-500/40"
                  placeholder="Wiki content (Markdown supported)" />
                <p className="text-xs text-gray-400 dark:text-dark-500">Supports Markdown formatting</p>
              </div>
            ) : !page ? (
              <div className="card p-12 text-center text-gray-400 dark:text-dark-500">
                <span className="text-4xl block mb-2">📖</span>
                <p>This page doesn't exist yet.</p>
                {user && <ClickRipple className="mt-4 inline-block"><button onClick={() => setEditing(true)} className="btn-primary text-sm">Create Page</button></ClickRipple>}
              </div>
            ) : (
              <div className="card p-6">
                <h1 className="text-2xl font-bold text-gray-900 dark:text-dark-100 mb-4">{page.title}</h1>
                <div className="markdown-body">
                  <ReactMarkdown remarkPlugins={[remarkGfm]}>{page.content || ''}</ReactMarkdown>
                </div>
                <p className="text-xs text-gray-400 dark:text-dark-500 mt-4">
                  Last edited by {page.author_name} on {new Date(page.updated_at).toLocaleDateString('en-PK')}
                </p>
              </div>
            )}
          </div>
        </div>
      </motion.div>
    </div>
  );
}
