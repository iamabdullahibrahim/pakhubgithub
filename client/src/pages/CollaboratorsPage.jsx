import { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { collaborators as collabApi } from '../api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../components/Toast';

export default function CollaboratorsPage() {
  const { owner, name } = useParams();
  const { user } = useAuth();
  const { addToast } = useToast() || {};
  const [collaborators, setCollaborators] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showAdd, setShowAdd] = useState(false);
  const [username, setUsername] = useState('');
  const [permission, setPermission] = useState('read');

  const load = async () => {
    try {
      const res = await collabApi.list(owner, name);
      setCollaborators(res.data.collaborators || []);
    } catch {} finally { setLoading(false); }
  };

  useEffect(() => { load(); }, [owner, name]);

  const add = async (e) => {
    e.preventDefault();
    try {
      await collabApi.add(owner, name, { username, permission });
      addToast?.('Collaborator added', 'success');
      setUsername('');
      setShowAdd(false);
      load();
    } catch { addToast?.('Error', 'error'); }
  };

  const changePerm = async (userId, perm) => {
    try { await collabApi.update(owner, name, userId, { permission: perm }); load(); } catch {}
  };

  const remove = async (userId) => {
    if (!confirm('Remove collaborator?')) return;
    try { await collabApi.remove(owner, name, userId); load(); } catch {}
  };

  if (loading) return <div className="text-center py-20">Loading...</div>;

  const isOwner = user && collaborators.some(c => c.user_id === user.id);
  const permColors = { admin: 'bg-red-100 text-red-700', write: 'bg-yellow-100 text-yellow-700', read: 'bg-blue-100 text-blue-700' };

  return (
    <div className="max-w-3xl mx-auto px-4 py-8">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-dark-100">👥 Collaborators</h1>
        {user && <button onClick={() => setShowAdd(!showAdd)} className="btn-primary text-sm">Add</button>}
      </div>

      {showAdd && (
        <motion.form initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} onSubmit={add} className="card p-4 mb-6 space-y-3">
          <input value={username} onChange={e => setUsername(e.target.value)} placeholder="Username" className="input w-full" required />
          <select value={permission} onChange={e => setPermission(e.target.value)} className="input w-full">
            <option value="read">Read</option>
            <option value="write">Write</option>
            <option value="admin">Admin</option>
          </select>
          <button type="submit" className="btn-primary text-sm">Add Collaborator</button>
        </motion.form>
      )}

      <div className="space-y-3">
        {collaborators.map(c => (
          <motion.div key={c.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="card p-4 flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="w-8 h-8 rounded-full bg-gray-300 flex items-center justify-center text-sm font-medium">{c.username?.[0]?.toUpperCase()}</div>
              <span className="font-medium text-gray-900 dark:text-dark-100">{c.username}</span>
              <span className={`text-xs px-2 py-0.5 rounded-full ${permColors[c.permission] || 'bg-gray-100'}`}>{c.permission}</span>
            </div>
            {user && (
              <div className="flex items-center space-x-2">
                <select value={c.permission} onChange={e => changePerm(c.user_id, e.target.value)} className="input text-xs py-1">
                  <option value="read">Read</option>
                  <option value="write">Write</option>
                  <option value="admin">Admin</option>
                </select>
                <button onClick={() => remove(c.user_id)} className="text-xs text-red-500 hover:underline">Remove</button>
              </div>
            )}
          </motion.div>
        ))}
        {collaborators.length === 0 && <p className="text-center text-gray-400 py-8">No collaborators</p>}
      </div>
    </div>
  );
}
