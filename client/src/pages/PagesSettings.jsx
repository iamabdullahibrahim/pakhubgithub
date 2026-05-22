import { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { pages as pagesApi } from '../api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../components/Toast';

export default function PagesSettings() {
  const { owner, name } = useParams();
  const { user } = useAuth();
  const { addToast } = useToast() || {};
  const [build, setBuild] = useState(null);
  const [loading, setLoading] = useState(true);
  const [branch, setBranch] = useState('main');
  const [sourceDir, setSourceDir] = useState('/');
  const [deploying, setDeploying] = useState(false);

  const load = async () => {
    try {
      const res = await pagesApi.get(owner, name);
      setBuild(res.data.build);
      setBranch(res.data.build?.branch || 'main');
      setSourceDir(res.data.build?.source_dir || '/');
    } catch {} finally { setLoading(false); }
  };

  useEffect(() => { load(); }, [owner, name]);

  const deploy = async (e) => {
    e.preventDefault();
    setDeploying(true);
    try {
      const res = await pagesApi.save(owner, name, { branch, source_dir: sourceDir });
      setBuild(res.data.build);
      addToast?.('Page build started!', 'success');
    } catch { addToast?.('Error deploying', 'error'); }
    finally { setDeploying(false); }
  };

  if (loading) return <div className="text-center py-20">Loading...</div>;

  return (
    <div className="max-w-3xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold text-gray-900 dark:text-dark-100 mb-2">🌐 GitHub Pages</h1>
      <p className="text-sm text-gray-500 mb-6">Publish your repository as a website.</p>

      {build?.published_url && (
        <div className="card p-4 mb-6 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800">
          <p className="text-sm font-medium text-green-700 dark:text-green-400">Published at:</p>
          <a href={build.published_url} target="_blank" rel="noreferrer" className="text-blue-600 dark:text-blue-400 text-sm hover:underline">{build.published_url}</a>
        </div>
      )}

      <form onSubmit={deploy} className="card p-6 space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-dark-200 mb-1">Branch</label>
          <input value={branch} onChange={e => setBranch(e.target.value)} className="input w-full" required />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-dark-200 mb-1">Source Directory</label>
          <input value={sourceDir} onChange={e => setSourceDir(e.target.value)} className="input w-full" placeholder="/" />
        </div>
        <button type="submit" disabled={deploying} className="btn-primary">{deploying ? 'Deploying...' : 'Deploy'}</button>
        {build?.build_status && (
          <div className="text-xs text-gray-400 mt-2">Status: {build.build_status}{build.updated_at ? ` (last updated ${new Date(build.updated_at).toLocaleString()})` : ''}</div>
        )}
      </form>
    </div>
  );
}
