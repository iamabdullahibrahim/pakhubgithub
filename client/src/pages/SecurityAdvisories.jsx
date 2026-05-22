import { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { securityAdvisories as saApi } from '../api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../components/Toast';

export default function SecurityAdvisories() {
  const { owner, name } = useParams();
  const { user } = useAuth();
  const { addToast } = useToast() || {};
  const [advisories, setAdvisories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ title: '', description: '', severity: 'moderate', package_name: '', vulnerable_version_range: '', patched_version: '', cve_id: '' });

  const load = async () => {
    try {
      const res = await saApi.list(owner, name);
      setAdvisories(res.data.advisories || []);
    } catch {} finally { setLoading(false); }
  };

  useEffect(() => { load(); }, [owner, name]);

  const create = async (e) => {
    e.preventDefault();
    try {
      await saApi.create(owner, name, form);
      addToast?.('Advisory created', 'success');
      setShowForm(false);
      setForm({ title: '', description: '', severity: 'moderate', package_name: '', vulnerable_version_range: '', patched_version: '', cve_id: '' });
      load();
    } catch { addToast?.('Error', 'error'); }
  };

  const publish = async (id) => {
    try { await saApi.update(owner, name, id, { state: 'published' }); addToast?.('Published', 'success'); load(); } catch {}
  };

  if (loading) return <div className="text-center py-20">Loading...</div>;

  const severityColors = { critical: 'bg-red-100 text-red-700', high: 'bg-orange-100 text-orange-700', moderate: 'bg-yellow-100 text-yellow-700', low: 'bg-blue-100 text-blue-700' };

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-dark-100">🛡️ Security Advisories</h1>
        {user && <button onClick={() => setShowForm(!showForm)} className="btn-primary text-sm">New Advisory</button>}
      </div>

      {showForm && (
        <motion.form initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} onSubmit={create} className="card p-4 mb-6 space-y-3">
          <input value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} placeholder="Advisory title" className="input w-full" required />
          <textarea value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} placeholder="Description" className="input w-full" rows={3} />
          <select value={form.severity} onChange={e => setForm({ ...form, severity: e.target.value })} className="input w-full">
            <option value="critical">Critical</option>
            <option value="high">High</option>
            <option value="moderate">Moderate</option>
            <option value="low">Low</option>
          </select>
          <div className="grid grid-cols-2 gap-2">
            <input value={form.package_name} onChange={e => setForm({ ...form, package_name: e.target.value })} placeholder="Package name (optional)" className="input" />
            <input value={form.cve_id} onChange={e => setForm({ ...form, cve_id: e.target.value })} placeholder="CVE ID (optional)" className="input" />
          </div>
          <div className="grid grid-cols-2 gap-2">
            <input value={form.vulnerable_version_range} onChange={e => setForm({ ...form, vulnerable_version_range: e.target.value })} placeholder="Vulnerable range (optional)" className="input" />
            <input value={form.patched_version} onChange={e => setForm({ ...form, patched_version: e.target.value })} placeholder="Patched version (optional)" className="input" />
          </div>
          <button type="submit" className="btn-primary text-sm">Create Advisory</button>
        </motion.form>
      )}

      <div className="space-y-3">
        {advisories.map(a => (
          <motion.div key={a.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="card p-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <h3 className="font-medium text-gray-900 dark:text-dark-100">{a.title}</h3>
                <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${severityColors[a.severity] || 'bg-gray-100 text-gray-700'}`}>{a.severity}</span>
                <span className={`text-xs px-2 py-0.5 rounded-full ${a.state === 'published' ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'}`}>{a.state}</span>
              </div>
              {a.state === 'draft' && user && <button onClick={() => publish(a.id)} className="text-xs text-blue-500 hover:underline">Publish</button>}
            </div>
            {a.description && <p className="text-sm text-gray-500 mt-1">{a.description}</p>}
            <div className="text-xs text-gray-400 mt-2">
              {a.cve_id && <span className="mr-3">CVE: {a.cve_id}</span>}
              {a.patched_version && <span>Patched: {a.patched_version}</span>}
            </div>
          </motion.div>
        ))}
        {advisories.length === 0 && <p className="text-center text-gray-400 py-8">No security advisories</p>}
      </div>
    </div>
  );
}
