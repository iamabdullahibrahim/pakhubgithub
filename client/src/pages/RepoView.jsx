import { useState, useEffect } from 'react';
import { useParams, Link, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { repos as reposApi, files as filesApi } from '../api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../components/Toast';
import { useConfetti } from '../components/ConfettiEffect';
import ClickRipple from '../components/ClickRipple';
import ForkButton from '../components/ForkButton';
import WatchButton from '../components/WatchButton';
import FileExplorer from '../components/FileExplorer';
import IssueCard from '../components/IssueCard';
import PullRequestCard from '../components/PullRequestCard';
import { SkeletonRepoView } from '../components/Skeleton';

export default function RepoView() {
  const { owner, name } = useParams();
  const location = useLocation();
  const { user } = useAuth();
  const { addToast } = useToast() || {};
  const { fire } = useConfetti();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [isStarred, setIsStarred] = useState(false);
  const [readme, setReadme] = useState('');
  const pathParts = location.pathname.split('/').filter(Boolean);
  const activeTab = pathParts[2] || 'code';

  const loadRepo = async () => {
    try {
      const res = await reposApi.get(owner, name);
      setData(res.data);
      setIsStarred(res.data.isStarred);
      try {
        const readmeRes = await filesApi.get(owner, name, 'README.md');
        setReadme(readmeRes.data.file.content || '');
      } catch {
        try { const readmeRes = await filesApi.get(owner, name, 'readme.md'); setReadme(readmeRes.data.file.content || ''); } catch { setReadme(''); }
      }
    } catch (err) {
      setError(err.response?.data?.error || 'Repository not found');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { loadRepo(); }, [owner, name]);

  const handleStar = async () => {
    if (!user) { addToast?.('Login to star', 'warning'); return; }
    try {
      if (isStarred) { await reposApi.unstar(owner, name); setIsStarred(false); addToast?.('Unstarred', 'info'); }
      else { await reposApi.star(owner, name); setIsStarred(true); addToast?.('Starred!', 'star'); fire({ particleCount: 30, spread: 50, origin: { y: 0.5 } }); }
    } catch {}
  };

  const handleDelete = async () => {
    if (!confirm('Delete this repository? This cannot be undone!')) return;
    try { await reposApi.delete(owner, name); window.location.href = '/dashboard'; } catch {}
  };

  if (loading) return <SkeletonRepoView />;
  if (error) return <div className="text-center py-20 text-red-500">{error}</div>;
  if (!data) return null;

  const { repo, files, issues, pulls } = data;
  const isOwner = user && user.id === repo.owner_id;

  const navTabs = [
    { id: 'code', label: 'Code', icon: '📄', path: `/${owner}/${name}` },
    { id: 'issues', label: `Issues (${issues?.length || 0})`, icon: '🐛', path: `/${owner}/${name}/issues` },
    { id: 'pulls', label: `PRs (${pulls?.length || 0})`, icon: '🔄', path: `/${owner}/${name}/pulls` },
    { id: 'actions', label: 'Actions', icon: '⚡', path: `/${owner}/${name}/actions` },
    { id: 'projects', label: 'Projects', icon: '📋', path: `/${owner}/${name}/projects` },
    { id: 'wiki', label: 'Wiki', icon: '📖', path: `/${owner}/${name}/wiki` },
    { id: 'security', label: 'Security', icon: '🛡️', path: `/${owner}/${name}/security-advisories` },
    { id: 'insights', label: 'Insights', icon: '📊', path: `/${owner}/${name}/insights` },
    { id: 'discussions', label: 'Discussions', icon: '💬', path: `/${owner}/${name}/discussions` },
    { id: 'pages', label: 'Pages', icon: '🌐', path: `/${owner}/${name}/pages` },
    { id: 'releases', label: 'Releases', icon: '🏷️', path: `/${owner}/${name}/releases` },
    { id: 'tags', label: 'Tags', icon: '🔖', path: `/${owner}/${name}/tags` },
    { id: 'branches', label: 'Branches', icon: '🌿', path: `/${owner}/${name}/branches` },
    { id: 'collaborators', label: 'Collaborators', icon: '👥', path: `/${owner}/${name}/collaborators` },
    { id: 'environments', label: 'Environments', icon: '🌍', path: `/${owner}/${name}/environments` },
    { id: 'runners', label: 'Runners', icon: '🏃', path: `/${owner}/${name}/actions/runners` },
    { id: 'dependencies', label: 'Dependencies', icon: '📦', path: `/${owner}/${name}/dependencies` },
    { id: 'code-search', label: 'Code Search', icon: '🔍', path: `/${owner}/${name}/code-search` },
    { id: 'rulesets', label: 'Rules', icon: '📜', path: `/${owner}/${name}/rulesets` },
    { id: 'codeowners', label: 'CODEOWNERS', icon: '👥', path: `/${owner}/${name}/codeowners` },
    { id: 'license', label: 'License', icon: '⚖️', path: `/${owner}/${name}/license` },
    { id: 'community', label: 'Community', icon: '🤝', path: `/${owner}/${name}/community` },
    { id: 'topics', label: 'Topics', icon: '🏷️', path: `/${owner}/${name}/topics` },
    { id: 'labels', label: 'Labels', icon: '🏷️', path: `/${owner}/${name}/labels` },
    { id: 'milestones', label: 'Milestones', icon: '🎯', path: `/${owner}/${name}/milestones` },
    { id: 'deploy-keys', label: 'Deploy Keys', icon: '🔑', path: `/${owner}/${name}/deploy-keys` },
    { id: 'branch-protection', label: 'Branch Protection', icon: '🛡️', path: `/${owner}/${name}/branch-protection` },
    { id: 'secrets', label: 'Secrets', icon: '🤫', path: `/${owner}/${name}/actions/secrets` },
    { id: 'advanced-search', label: 'Advanced Search', icon: '🔎', path: `/${owner}/${name}/advanced-search` },
    { id: 'diff', label: 'Compare', icon: '🔀', path: `/${owner}/${name}/diff` },
    { id: 'history', label: 'History', icon: '📜', path: `/${owner}/${name}/history` },
    { id: 'templates', label: 'Templates', icon: '📋', path: `/${owner}/${name}/templates` },
    { id: 'webhooks', label: 'Webhooks', icon: '🔗', path: `/${owner}/${name}/webhooks` },
  ];

  const tabs = [
    { id: 'code', label: 'Code' },
    { id: 'issues', label: `Issues (${issues?.length || 0})` },
    { id: 'pulls', label: `PRs (${pulls?.length || 0})` },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6">
      <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}>
        <div className="flex items-center space-x-2 text-sm text-gray-500 dark:text-dark-400 mb-2">
          <span className="text-base">🇵🇰</span>
          <Link to={`/${owner}`} className="hover:text-blue-600 dark:hover:text-blue-400 font-medium">{owner}</Link>
          <span>/</span>
          <span className="font-semibold text-gray-800 dark:text-dark-100">{name}</span>
          {repo.is_private
            ? <span className="badge bg-yellow-100 dark:bg-yellow-900/30 text-yellow-700 dark:text-yellow-400 border border-yellow-200 dark:border-yellow-800">Private</span>
            : <span className="badge bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400 border border-green-200 dark:border-green-800">Public</span>
          }
        </div>

        <div className="flex items-center space-x-4 text-xs text-gray-500 dark:text-dark-400 mb-4">
          <Link to={`/${owner}/${name}/edit`} className="hover:text-blue-600 flex items-center space-x-1"><span>✏️</span><span>Edit</span></Link>
          {isOwner && (
            <Link to={`/${owner}/${name}/webhooks`} className="hover:text-blue-600 flex items-center space-x-1"><span>🔗</span><span>Webhooks</span></Link>
          )}
        </div>

        <div className="border-b border-gray-200 dark:border-dark-700 mb-6 overflow-x-auto">
          <nav className="flex space-x-1 -mb-px min-w-max">
            {navTabs.map((tab) => (
              <Link key={tab.id} to={tab.path}
                className={`flex items-center space-x-1.5 px-3 py-2.5 text-xs font-medium border-b-2 transition-all whitespace-nowrap ${
                  activeTab === tab.id
                    ? 'border-green-600 text-green-700 dark:text-green-400 dark:border-green-500'
                    : 'border-transparent text-gray-500 dark:text-dark-400 hover:text-gray-700 dark:hover:text-dark-200 hover:border-gray-300 dark:hover:border-dark-500'
                }`}>
                <span>{tab.icon}</span>
                <span>{tab.label}</span>
              </Link>
            ))}
          </nav>
        </div>
      </motion.div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-4">
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
            <FileExplorer repoOwner={owner} repoName={name} files={files} onRefresh={loadRepo} isOwner={isOwner} />
          </motion.div>

          <div className="card overflow-hidden">
            <div className="px-4 py-3 border-b border-gray-200 dark:border-dark-700 bg-gray-50 dark:bg-dark-800 flex space-x-1">
              {tabs.map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-all ${
                    activeTab === tab.id
                      ? 'bg-white dark:bg-dark-700 text-green-700 dark:text-green-400 shadow-sm'
                      : 'text-gray-500 dark:text-dark-400 hover:text-gray-700 dark:hover:text-dark-200'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {activeTab === 'code' && readme && (
              <div className="p-6 markdown-body">
                <ReactMarkdown remarkPlugins={[remarkGfm]}>{readme}</ReactMarkdown>
              </div>
            )}
            {activeTab === 'code' && !readme && (
              <div className="p-8 text-center text-gray-400 dark:text-dark-500">
                <span className="text-4xl block mb-2">📝</span>
                <p className="text-sm">No README.md found. Create one to describe your project!</p>
              </div>
            )}

            {activeTab === 'issues' && (
              <div>
                {issues.length > 0 ? issues.map((issue) => (
                  <IssueCard key={issue.id} issue={issue} repoOwner={owner} repoName={name} />
                )) : (
                  <div className="p-8 text-center text-gray-400 dark:text-dark-500">
                    <span className="text-4xl block mb-2">✅</span>
                    <p className="text-sm">No open issues</p>
                  </div>
                )}
                {user && <div className="p-3 border-t border-gray-100 dark:border-dark-700"><Link to={`/${owner}/${name}/issues/new`} className="text-xs text-blue-600 dark:text-blue-400 hover:underline">+ New Issue</Link></div>}
              </div>
            )}

            {activeTab === 'pulls' && (
              <div>
                {pulls.length > 0 ? pulls.map((pull) => (
                  <PullRequestCard key={pull.id} pull={pull} repoOwner={owner} repoName={name} />
                )) : (
                  <div className="p-8 text-center text-gray-400 dark:text-dark-500">
                    <span className="text-4xl block mb-2">🔄</span>
                    <p className="text-sm">No open pull requests</p>
                  </div>
                )}
                {user && <div className="p-3 border-t border-gray-100 dark:border-dark-700"><Link to={`/${owner}/${name}/pulls/new`} className="text-xs text-blue-600 dark:text-blue-400 hover:underline">+ New PR</Link></div>}
              </div>
            )}
          </div>
        </div>

        <div className="space-y-4">
          <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="card p-5">
            <h2 className="font-semibold text-gray-900 dark:text-dark-100 mb-1">{repo.name}</h2>
            <p className="text-sm text-gray-500 dark:text-dark-400 mb-3">{repo.description || 'No description'}</p>
            {repo.language && (
              <div className="flex items-center space-x-2 text-sm text-gray-600 dark:text-dark-300 mb-2">
                <span className="w-3 h-3 rounded-full" style={{ backgroundColor: { JavaScript: '#f1e05a', TypeScript: '#3178c6', Python: '#3572A5', Go: '#00ADD8', Rust: '#dea584', HTML: '#e34c26', CSS: '#563d7c' }[repo.language] || '#6b7280' }} />
                <span>{repo.language}</span>
              </div>
            )}
            <div className="flex items-center space-x-4 text-sm text-gray-600 dark:text-dark-300 mb-4">
              <span>⭐ {repo.stars || 0}</span>
              <span>⑂ {repo.forks || 0}</span>
            </div>
            <div className="space-y-2">
              <div className="flex space-x-2">
                {user && (
                  <>
                    <ClickRipple className="flex-1">
                      <motion.button onClick={handleStar} whileHover={{ scale: 1.01 }} whileTap={{ scale: 0.99 }}
                        className={`w-full py-2 rounded-xl text-sm font-medium border transition-all ${
                          isStarred
                            ? 'bg-green-50 dark:bg-green-900/20 text-green-700 dark:text-green-400 border-green-300 dark:border-green-700'
                            : 'bg-gray-50 dark:bg-dark-800 text-gray-700 dark:text-dark-200 border-gray-200 dark:border-dark-600 hover:bg-gray-100 dark:hover:bg-dark-700'
                        }`}
                      >
                        {isStarred ? 'Starred' : 'Star'}
                      </motion.button>
                    </ClickRipple>
                    <ForkButton repoId={repo.id} username={owner} currentUser={user} forksCount={repo.forks} />
                  </>
                )}
              </div>
              {user && (
                <WatchButton repoId={repo.id} currentUser={user} />
              )}
              {isOwner && (
                <ClickRipple>
                  <button onClick={handleDelete} className="w-full py-2 rounded-xl text-sm font-medium border border-red-200 dark:border-red-800 text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 transition-all">
                    Delete Repo
                  </button>
                </ClickRipple>
              )}
            </div>
          </motion.div>

          <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.1 }} className="card p-5">
            <h3 className="font-semibold text-gray-900 dark:text-dark-100 text-sm mb-2">About</h3>
            <p className="text-xs text-gray-400 dark:text-dark-500 space-y-1">
              <span className="block">Created {new Date(repo.created_at).toLocaleDateString('en-PK')}</span>
              <span className="block">Updated {new Date(repo.updated_at).toLocaleDateString('en-PK')}</span>
            </p>
          </motion.div>

          <div className="flex space-x-2">
            <Link to={`/${owner}/${name}/issues`} className="flex-1 card p-3 text-center hover:shadow-md transition-all group">
              <span className="text-lg block group-hover:scale-110 transition-transform">🐛</span>
              <span className="text-xs text-gray-500 dark:text-dark-400">{issues?.length || 0} Issues</span>
            </Link>
            <Link to={`/${owner}/${name}/pulls`} className="flex-1 card p-3 text-center hover:shadow-md transition-all group">
              <span className="text-lg block group-hover:scale-110 transition-transform">🔄</span>
              <span className="text-xs text-gray-500 dark:text-dark-400">{pulls?.length || 0} PRs</span>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
