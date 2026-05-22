import { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { topics as topicApi } from '../api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../components/Toast';

export default function Topics() {
  const { owner, name } = useParams();
  const { user } = useAuth();
  const { addToast } = useToast() || {};
  const [topics, setTopics] = useState([]);
  const [loading, setLoading] = useState(true);
  const [input, setInput] = useState('');

  const load = async () => {
    try {
      const res = await topicApi.get(owner, name);
      setTopics(res.data.topics || []);
    } catch {} finally { setLoading(false); }
  };

  useEffect(() => { load(); }, [owner, name]);

  const addTopic = () => {
    const t = input.trim().toLowerCase();
    if (!t || topics.includes(t)) return;
    const updated = [...topics, t];
    setTopics(updated);
    setInput('');
    save(updated);
  };

  const removeTopic = (topic) => {
    const updated = topics.filter(t => t !== topic);
    setTopics(updated);
    save(updated);
  };

  const save = async (updated) => {
    try { await topicApi.update(owner, name, updated); }
    catch { addToast?.('Error saving topics', 'error'); }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter') { e.preventDefault(); addTopic(); }
  };

  if (loading) return <div className="text-center py-20">Loading...</div>;

  return (
    <div className="max-w-3xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold text-gray-900 dark:text-dark-100 mb-6">🏷️ Topics</h1>

      <div className="card p-6">
        <div className="flex flex-wrap gap-2 mb-4">
          {topics.map(t => (
            <span key={t} className="inline-flex items-center space-x-1 px-3 py-1 rounded-full bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 text-sm">
              <span>{t}</span>
              {user && <button onClick={() => removeTopic(t)} className="text-blue-400 hover:text-blue-600">&times;</button>}
            </span>
          ))}
          {topics.length === 0 && <span className="text-sm text-gray-400">No topics yet. Add topics to help people discover your repo.</span>}
        </div>

        {user && (
          <div className="flex space-x-2">
            <input value={input} onChange={e => setInput(e.target.value)} onKeyDown={handleKeyDown} placeholder="Add a topic (e.g., react, api, cli)" className="input flex-1" />
            <button onClick={addTopic} className="btn-primary text-sm">Add</button>
          </div>
        )}
      </div>
    </div>
  );
}
