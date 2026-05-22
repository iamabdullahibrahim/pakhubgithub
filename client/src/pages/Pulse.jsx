import { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { pulse as pulseApi } from '../api';
import ActivityFeed from '../components/ActivityFeed';

export default function Pulse() {
  const { owner, name } = useParams();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    pulseApi.get(owner, name)
      .then((res) => setData(res.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [owner, name]);

  return (
    <div className="max-w-5xl mx-auto px-4 py-6">
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
        <div className="flex items-center space-x-3 mb-6">
          <span className="text-lg">🇵🇰</span>
          <div>
            <h1 className="text-xl font-bold text-gray-900 dark:text-dark-100">Insights</h1>
            <p className="text-xs text-gray-500 dark:text-dark-400">{owner}/{name} · Last 7 days</p>
          </div>
        </div>

        {loading ? (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
            {[...Array(8)].map((_, i) => <div key={i} className="h-20 bg-gray-100 dark:bg-dark-800 rounded-xl animate-pulse" />)}
          </div>
        ) : data ? (
          <>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
              {[
                { label: 'Commits', value: data.weekCommits, icon: '📝', color: 'from-green-500 to-emerald-500' },
                { label: 'Issues Opened', value: data.issuesOpened, icon: '🐛', color: 'from-yellow-500 to-orange-500' },
                { label: 'Issues Closed', value: data.issuesClosed, icon: '✅', color: 'from-blue-500 to-cyan-500' },
                { label: 'PRs Opened', value: data.prsOpened, icon: '🔄', color: 'from-purple-500 to-pink-500' },
                { label: 'PRs Merged', value: data.prsMerged, icon: '🎉', color: 'from-indigo-500 to-purple-500' },
                { label: '⭐ Stars', value: data.stars, icon: '⭐', color: 'from-yellow-500 to-red-500' },
                { label: 'Watchers', value: data.forks, icon: '👁️', color: 'from-teal-500 to-green-500' },
                { label: 'Active Contributors', value: data.contributors?.length || 0, icon: '👥', color: 'from-pink-500 to-rose-500' },
              ].map((stat, i) => (
                <motion.div key={stat.label} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}
                  className="card p-4">
                  <div className="flex items-center space-x-3">
                    <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${stat.color} flex items-center justify-center text-white text-lg`}>{stat.icon}</div>
                    <div>
                      <p className="text-xl font-bold text-gray-900 dark:text-dark-100">{stat.value}</p>
                      <p className="text-xs text-gray-500 dark:text-dark-400">{stat.label}</p>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="card p-4">
                <h3 className="text-sm font-semibold text-gray-800 dark:text-dark-200 mb-3">Top Contributors</h3>
                <div className="space-y-2">
                  {data.contributors.map((c, i) => (
                    <div key={c.username} className="flex items-center justify-between">
                      <div className="flex items-center space-x-2">
                        <span className="w-5 h-5 rounded-full bg-gradient-to-br from-green-500 to-emerald-500 flex items-center justify-center text-white text-[8px] font-bold">{c.username[0]?.toUpperCase()}</span>
                        <span className="text-xs text-gray-700 dark:text-dark-300">{c.username}</span>
                      </div>
                      <span className="text-xs text-gray-400 dark:text-dark-500">{c.commit_count} commits</span>
                    </div>
                  ))}
                  {data.contributors.length === 0 && <p className="text-xs text-gray-400">No contributors this week</p>}
                </div>
              </div>

              <div className="card p-4">
                <h3 className="text-sm font-semibold text-gray-800 dark:text-dark-200 mb-3">Recent Activity</h3>
                <ActivityFeed repoName={`${owner}/${name}`} limit={5} />
              </div>
            </div>
          </>
        ) : null}
      </motion.div>
    </div>
  );
}
