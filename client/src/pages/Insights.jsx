import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { insights as insightsApi } from '../api';

export default function Insights() {
  const { owner, name } = useParams();
  const [contributors, setContributors] = useState([]);
  const [commitActivity, setCommitActivity] = useState([]);
  const [codeFreq, setCodeFreq] = useState([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState('contributors');

  useEffect(() => {
    (async () => {
      try {
        const [cRes, aRes, fRes] = await Promise.all([
          insightsApi.contributors(owner, name),
          insightsApi.commitActivity(owner, name),
          insightsApi.codeFrequency(owner, name),
        ]);
        setContributors(cRes.data.contributors || []);
        setCommitActivity(aRes.data.commit_activity || []);
        setCodeFreq(fRes.data.code_frequency || []);
      } catch {} finally { setLoading(false); }
    })();
  }, [owner, name]);

  if (loading) return <div className="text-center py-20">Loading...</div>;

  return (
    <div className="max-w-5xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold text-gray-900 dark:text-dark-100 mb-6">📊 Insights</h1>

      <div className="flex space-x-1 mb-6 border-b border-gray-200 dark:border-dark-700">
        {['contributors', 'commit-activity', 'code-frequency'].map(t => (
          <button key={t} onClick={() => setTab(t)}
            className={`px-4 py-2 text-sm font-medium border-b-2 transition-all ${tab === t ? 'border-green-600 text-green-700' : 'border-transparent text-gray-500 hover:text-gray-700'}`}>{t.charAt(0).toUpperCase() + t.slice(1).replace('-', ' ')}</button>
        ))}
      </div>

      {tab === 'contributors' && (
        <div className="space-y-3">
          {contributors.map(c => (
            <motion.div key={c.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="card p-4 flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <div className="w-8 h-8 rounded-full bg-gray-300 dark:bg-dark-600 flex items-center justify-center text-sm font-medium">{c.username?.[0]?.toUpperCase()}</div>
                <div>
                  <Link to={`/${c.username}`} className="font-medium text-gray-900 dark:text-dark-100 hover:text-blue-600">{c.username}</Link>
                  <div className="text-xs text-gray-400">{c.commits} commits</div>
                </div>
              </div>
              <div className="text-xs text-gray-400">
                <span className="text-green-600">+{c.additions}</span> / <span className="text-red-600">-{c.deletions}</span>
              </div>
            </motion.div>
          ))}
        </div>
      )}

      {tab === 'commit-activity' && (
        <div className="card p-6">
          <h3 className="text-sm font-medium text-gray-500 mb-4">Weekly commit activity (last 52 weeks)</h3>
          <div className="flex items-end space-x-1 h-32">
            {commitActivity.slice(-52).map((w, i) => (
              <div key={i} className="flex-1 flex flex-col items-center justify-end">
                <div className="w-full bg-green-200 dark:bg-green-900/40 rounded-t" style={{ height: `${Math.min(100, (w.total / 30) * 100)}%` }} title={`${w.total} commits`} />
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === 'code-frequency' && (
        <div className="card p-6">
          <h3 className="text-sm font-medium text-gray-500 mb-4">Code frequency (additions/deletions per 2 weeks)</h3>
          {codeFreq.map((w, i) => (
            <div key={i} className="flex items-center space-x-2 text-xs mb-1">
              <span className="w-20 text-gray-400">{w.week}</span>
              <div className="flex-1 flex">
                <div className="h-3 bg-green-400 dark:bg-green-600 rounded-l" style={{ width: `${Math.min(100, (w.additions / 500) * 50)}%` }} />
                <div className="h-3 bg-red-400 dark:bg-red-600 rounded-r" style={{ width: `${Math.min(100, (w.deletions / 500) * 50)}%` }} />
              </div>
              <span className="text-green-600 w-12 text-right">+{w.additions}</span>
              <span className="text-red-600 w-12 text-right">-{w.deletions}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
