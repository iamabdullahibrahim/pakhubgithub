import { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { licenses as licApi } from '../api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../components/Toast';

export default function LicensePage() {
  const { owner, name } = useParams();
  const { user } = useAuth();
  const { addToast } = useToast() || {};
  const [license, setLicenseData] = useState(null);
  const [available, setAvailable] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState('MIT');

  const load = async () => {
    try {
      const res = await licApi.get(owner, name);
      setLicense(res.data.license);
      if (res.data.available) setAvailable(res.data.available);
    } catch {} finally { setLoading(false); }
  };

  useEffect(() => { load(); }, [owner, name]);

  const applyLicense = async () => {
    try {
      await licApi.set(owner, name, { spdx_id: selected });
      addToast?.('License set!', 'success');
      load();
    } catch { addToast?.('Error', 'error'); }
  };

  const licNames = {
    'MIT': 'MIT License', 'Apache-2.0': 'Apache License 2.0', 'GPL-3.0': 'GNU GPL v3',
    'BSD-2-Clause': 'BSD 2-Clause', 'BSD-3-Clause': 'BSD 3-Clause', 'MPL-2.0': 'Mozilla Public License 2.0',
    'LGPL-3.0': 'LGPL v3', 'Unlicense': 'The Unlicense'
  };

  if (loading) return <div className="text-center py-20">Loading...</div>;

  return (
    <div className="max-w-3xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold text-gray-900 dark:text-dark-100 mb-6">⚖️ License</h1>

      {licenseData ? (
        <div className="card p-6">
          <div className="flex items-center space-x-2 mb-4">
            <span className="font-semibold text-lg">{licenseData.name}</span>
            <span className="text-xs bg-blue-100 text-blue-700 px-2 py-0.5 rounded-full">{licenseData.spdx_id}</span>
          </div>
          <pre className="text-xs bg-gray-50 dark:bg-dark-800 p-4 rounded-lg overflow-x-auto max-h-60">{licenseData.content}</pre>
        </div>
      ) : (
        <div className="card p-6">
          <p className="text-sm text-gray-500 mb-4">No license set. Choose a license for your repository.</p>
          <div className="grid grid-cols-2 gap-2 mb-4">
            {(available.length ? available : Object.keys(licNames)).map(k => (
              <button key={k} onClick={() => setSelected(k)}
                className={`text-left px-3 py-2 rounded-lg text-sm border transition-all ${selected === k ? 'border-green-500 bg-green-50 dark:bg-green-900/20' : 'border-gray-200 dark:border-dark-600 hover:border-gray-300'}`}>
                <span className="font-medium">{k}</span>
                <span className="text-xs text-gray-400 ml-2">{licNames[k]}</span>
              </button>
            ))}
          </div>
          {user && <button onClick={applyLicense} className="btn-primary text-sm">Add License</button>}
        </div>
      )}
    </div>
  );
}
