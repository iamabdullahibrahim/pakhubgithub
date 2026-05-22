import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { organizations as orgApi } from '../api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../components/Toast';

export default function OrganizationView() {
  const { name } = useParams();
  const { user } = useAuth();
  const { addToast } = useToast() || {};
  const [org, setOrg] = useState(null);
  const [members, setMembers] = useState([]);
  const [repos, setRepos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showAdd, setShowAdd] = useState(false);
  const [username, setUsername] = useState('');
  const [role, setRole] = useState('member');

  const load = async () => {
    try {
      const res = await orgApi.get(name);
      setOrg(res.data.organization);
      setMembers(res.data.members || []);
      setRepos(res.data.repos || []);
    } catch {} finally { setLoading(false); }
  };

  useEffect(() => { load(); }, [name]);

  const addMember = async (e) => {
    e.preventDefault();
    try {
      await orgApi.addMember(name, { username, role });
      addToast?.('Member added', 'success');
      setUsername('');
      load();
    } catch (err) { addToast?.(err.response?.data?.error || 'Error', 'error'); }
  };

  const removeMember = async (userId) => {
    if (!confirm('Remove this member?')) return;
    try { await orgApi.removeMember(name, userId); load(); } catch {}
  };

  if (loading) return <div className="text-center py-20">Loading...</div>;
  if (!org) return <div className="text-center py-20 text-red-500">Organization not found</div>;

  const isAdmin = user && members.some(m => m.user_id === user.id && (m.role === 'admin' || m.role === 'owner'));

  return (
    <div className="max-w-5xl mx-auto px-4 py-8">
      <div className="flex items-center space-x-3 mb-6">
        <span className="text-4xl">🏢</span>
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-dark-100">{org.display_name || org.name}</h1>
          <p className="text-sm text-gray-500">{org.description}</p>
        </div>
      </div>

      {isAdmin && (
        <button onClick={() => setShowAdd(!showAdd)} className="btn-primary text-sm mb-4">Add Member</button>
      )}

      {showAdd && (
        <motion.form initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} onSubmit={addMember} className="card p-4 mb-6 space-y-3">
          <input value={username} onChange={e => setUsername(e.target.value)} placeholder="Username" className="input w-full" required />
          <select value={role} onChange={e => setRole(e.target.value)} className="input w-full">
            <option value="member">Member</option>
            <option value="admin">Admin</option>
          </select>
          <button type="submit" className="btn-primary text-sm">Add</button>
        </motion.form>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="card p-4">
          <h2 className="font-semibold mb-3">Members ({members.length})</h2>
          <div className="space-y-2">
            {members.map(m => (
              <div key={m.id} className="flex items-center justify-between">
                <Link to={`/${m.username}`} className="flex items-center space-x-2 text-sm hover:text-blue-600">
                  <span>{m.username}</span>
                  <span className="text-xs text-gray-400">({m.role})</span>
                </Link>
                {isAdmin && m.role !== 'owner' && m.role !== 'admin' && (
                  <button onClick={() => removeMember(m.id)} className="text-xs text-red-500 hover:underline">Remove</button>
                )}
              </div>
            ))}
          </div>
        </div>

        <div className="card p-4">
          <h2 className="font-semibold mb-3">Repositories ({repos.length})</h2>
          <div className="space-y-2">
            {repos.map(r => (
              <Link key={r.id} to={`/${r.owner_name || org.name}/${r.name}`} className="block text-sm hover:text-blue-600">
                <span className="font-medium">{r.owner_name || org.name}/{r.name}</span>
                <span className="text-gray-400 ml-2">⭐ {r.stars || 0}</span>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
