import { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { branchProtection as bpApi } from '../api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../components/Toast';

export default function BranchProtection() {
  const { owner, name } = useParams();
  const { user } = useAuth();
  const { addToast } = useToast() || {};
  const [branch, setBranch] = useState('main');
  const [protection, setProtection] = useState(null);
  const [loading, setLoading] = useState(true);
  const [requiredReviews, setRequiredReviews] = useState(0);
  const [dismissStale, setDismissStale] = useState(false);
  const [requireCodeOwner, setRequireCodeOwner] = useState(false);
  const [enforceAdmins, setEnforceAdmins] = useState(false);

  const load = async () => {
    setLoading(true);
    try {
      const res = await bpApi.get(owner, name, branch);
      const p = res.data.protection;
      setProtection(p);
      if (p) {
        setRequiredReviews(p.required_reviews || 0);
        setDismissStale(!!p.dismiss_stale_reviews);
        setRequireCodeOwner(!!p.require_code_owner_review);
        setEnforceAdmins(!!p.enforce_admins);
      } else {
        setRequiredReviews(0);
        setDismissStale(false);
        setRequireCodeOwner(false);
        setEnforceAdmins(false);
      }
    } catch {} finally { setLoading(false); }
  };

  useEffect(() => { load(); }, [owner, name, branch]);

  const save = async (e) => {
    e.preventDefault();
    try {
      await bpApi.update(owner, name, branch, { required_reviews: requiredReviews, dismiss_stale_reviews: dismissStale, require_code_owner_review: requireCodeOwner, enforce_admins: enforceAdmins });
      addToast?.('Branch protection updated', 'success');
      load();
    } catch { addToast?.('Error saving', 'error'); }
  };

  const removeProtection = async () => {
    if (!confirm('Remove protection for this branch?')) return;
    try { await bpApi.remove(owner, name, branch); addToast?.('Protection removed', 'info'); load(); }
    catch {}
  };

  return (
    <div className="max-w-3xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold text-gray-900 dark:text-dark-100 mb-6">🛡️ Branch Protection</h1>

      <div className="mb-4">
        <label className="block text-sm font-medium text-gray-700 dark:text-dark-200 mb-1">Branch</label>
        <input value={branch} onChange={e => setBranch(e.target.value)} className="input" list="branches" />
      </div>

      <form onSubmit={save} className="card p-6 space-y-4">
        <div className="flex items-center justify-between">
          <label className="text-sm text-gray-700 dark:text-dark-200">Required reviews</label>
          <input type="number" min="0" max="10" value={requiredReviews} onChange={e => setRequiredReviews(parseInt(e.target.value) || 0)} className="input w-20 text-center" />
        </div>
        {[['Dismiss stale reviews', dismissStale, setDismissStale], ['Require code owner review', requireCodeOwner, setRequireCodeOwner], ['Enforce for admins', enforceAdmins, setEnforceAdmins]].map(([label, val, set]) => (
          <div key={label} className="flex items-center justify-between">
            <label className="text-sm text-gray-700 dark:text-dark-200">{label}</label>
            <input type="checkbox" checked={val} onChange={e => set(e.target.checked)} className="toggle" />
          </div>
        ))}
        <div className="flex space-x-2 pt-2">
          <button type="submit" className="btn-primary text-sm">Save</button>
          {protection && <button type="button" onClick={removeProtection} className="btn-secondary text-sm text-red-500">Remove Protection</button>}
        </div>
      </form>
    </div>
  );
}
