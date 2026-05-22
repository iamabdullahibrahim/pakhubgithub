import { useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { advancedSearch as searchApi } from '../api';

export default function AdvancedSearch() {
  const { owner, name } = useParams();
  const [type, setType] = useState('issues');
  const [state, setState] = useState('');
  const [author, setAuthor] = useState('');
  const [label, setLabel] = useState('');
  const [sort, setSort] = useState('created_at');
  const [order, setOrder] = useState('desc');
  const [results, setResults] = useState([]);
  const [resultType, setResultType] = useState('');
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);

  const search = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const params = { state: state || undefined, author: author || undefined, label: label || undefined, sort, order };
      const apiCall = type === 'pulls' ? searchApi.pulls : searchApi.issues;
      const res = await apiCall(owner, name, params);
      setResults(res.data.results || []);
      setResultType(res.data.type || type);
    } catch { setResults([]); }
    finally { setLoading(false); setSearched(true); }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold text-gray-900 dark:text-dark-100 mb-6">🔎 Advanced Search</h1>

      <form onSubmit={search} className="card p-6 space-y-4 mb-6">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div>
            <label className="block text-xs font-medium text-gray-600 dark:text-dark-300 mb-1">Type</label>
            <select value={type} onChange={e => setType(e.target.value)} className="input w-full text-sm">
              <option value="issues">Issues</option>
              <option value="pulls">Pull Requests</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-600 dark:text-dark-300 mb-1">State</label>
            <select value={state} onChange={e => setState(e.target.value)} className="input w-full text-sm">
              <option value="">All</option>
              <option value="open">Open</option>
              <option value="closed">Closed</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-600 dark:text-dark-300 mb-1">Author</label>
            <input value={author} onChange={e => setAuthor(e.target.value)} placeholder="username" className="input w-full text-sm" />
          </div>
          {type === 'issues' && (
            <div>
              <label className="block text-xs font-medium text-gray-600 dark:text-dark-300 mb-1">Label</label>
              <input value={label} onChange={e => setLabel(e.target.value)} placeholder="bug, enhancement..." className="input w-full text-sm" />
            </div>
          )}
        </div>
        <div className="flex items-center space-x-4">
          <div className="flex items-center space-x-2">
            <label className="text-xs text-gray-600 dark:text-dark-300">Sort:</label>
            <select value={sort} onChange={e => setSort(e.target.value)} className="input text-sm">
              <option value="created_at">Created</option>
              <option value="updated_at">Updated</option>
              <option value="title">Title</option>
            </select>
          </div>
          <div className="flex items-center space-x-2">
            <select value={order} onChange={e => setOrder(e.target.value)} className="input text-sm">
              <option value="desc">Desc</option>
              <option value="asc">Asc</option>
            </select>
          </div>
          <button type="submit" disabled={loading} className="btn-primary text-sm ml-auto">{loading ? 'Searching...' : 'Search'}</button>
        </div>
      </form>

      {searched && (
        <div>
          <p className="text-sm text-gray-500 mb-3">{results.length} result(s) found</p>
          <div className="space-y-2">
            {results.map(item => (
              <motion.div key={item.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                {resultType === 'issues' ? (
                  <Link to={`/${owner}/${name}/issues/${item.id}`} className="card p-3 block hover:shadow-md transition-all">
                    <div className="flex items-center space-x-2">
                      <span className={`w-2 h-2 rounded-full ${item.is_open ? 'bg-green-500' : 'bg-red-500'}`} />
                      <span className="font-medium text-gray-900 dark:text-dark-100 text-sm">{item.title}</span>
                    </div>
                    <span className="text-xs text-gray-400 ml-4">#{item.id} by {item.author_name}</span>
                  </Link>
                ) : (
                  <Link to={`/${owner}/${name}/pulls/${item.id}`} className="card p-3 block hover:shadow-md transition-all">
                    <div className="flex items-center space-x-2">
                      <span className={`w-2 h-2 rounded-full ${item.is_open ? 'bg-green-500' : item.is_merged ? 'bg-purple-500' : 'bg-red-500'}`} />
                      <span className="font-medium text-gray-900 dark:text-dark-100 text-sm">{item.title}</span>
                    </div>
                    <span className="text-xs text-gray-400 ml-4">#{item.id} by {item.author_name}</span>
                  </Link>
                )}
              </motion.div>
            ))}
            {results.length === 0 && <p className="text-center text-gray-400 py-8">No results found</p>}
          </div>
        </div>
      )}
    </div>
  );
}
