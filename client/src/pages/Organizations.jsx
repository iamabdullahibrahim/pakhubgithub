import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { organizations as orgApi } from '../api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../components/Toast';

export default function Organizations() {
  const { user } = useAuth();
  const { addToast } = useToast() || {};
  const [orgs, setOrgs] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [loading, setLoading] = useState(true);

  const load = async () => {
    try {
      const res = await orgApi.list();
      setOrgs(res.data.organizations || []);
    } catch {} finally { setLoading(false); }
  };

  useEffect(() => { load(); }, []);

  const create = async (e) => {
    e.preventDefault();
    try {
      await orgApi.create({ name, description });
      addToast?.('Organization created!', 'success');
      setShowForm(false);
      setName('');
      setDescription('');
      load();
    } catch (err) { addToast?.(err.response?.data?.error || 'Error', 'error'); }
  };

  if (loading) return <div className="text-center py-20">Loading...</div>;

  return (
    <div className="max-w-5xl mx-auto px-4 py-8">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-dark-100">Organizations</h1>
        {user && <button onClick={() => setShowForm(!showForm)} className="btn-primary text-sm">New Organization</button>}
      </div>

      {showForm && (
        <motion.form initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} onSubmit={create} className="card p-4 mb-6 space-y-3">
          <input value={name} onChange={e => setName(e.target.value)} placeholder="Organization name" className="input w-full" required />
          <textarea value={description} onChange={e => setDescription(e.target.value)} placeholder="Description" className="input w-full" rows={2} />
          <div className="flex space-x-2">
            <button type="submit" className="btn-primary text-sm">Create</button>
            <button type="button" onClick={() => setShowForm(false)} className="btn-secondary text-sm">Cancel</button>
          </div>
        </motion.form>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {orgs.map(org => (
          <motion.div key={org.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
            <Link to={`/organizations/${org.name}`} className="card p-4 block hover:shadow-md transition-all">
              <h3 className="font-semibold text-gray-900 dark:text-dark-100">{org.display_name || org.name}</h3>
              <p className="text-sm text-gray-500 dark:text-dark-400 mt-1">{org.description || 'No description'}</p>
              <span className="text-xs text-gray-400 mt-2 block">{org.member_count || 0} members</span>
            </Link>
          </motion.div>
        ))}
        {orgs.length === 0 && <p className="text-gray-500 col-span-full text-center py-8">No organizations yet</p>}
      </div>
    </div>
  );
}
