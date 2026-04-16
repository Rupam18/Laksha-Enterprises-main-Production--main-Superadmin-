import React from 'react';
import { ToggleRight, Layout, LineChart, Shield, CreditCard, Users, Database } from 'lucide-react';

const FeatureFlags = ({ settings, onChange }) => {
  const handleChange = (field, value) => {
    onChange({ ...settings, [field]: value });
  };

  const featureList = [
    { key: 'enableAnalytics', label: 'Financial Analytics', icon: <LineChart className="w-5 h-5" />, description: 'Expose global revenue and growth charts' },
    { key: 'enableSubscriptions', label: 'Subscription Billing', icon: <CreditCard className="w-5 h-5" />, description: 'Manage plans and automated charging' },
    { key: 'enableLogs', label: 'Deep Logging', icon: <Database className="w-5 h-5" />, description: 'Capture activity, audit, and API trails' },
    { key: 'enableMultiTenant', label: 'Multi-Tenancy', icon: <Users className="w-5 h-5" />, description: 'Allow multiple company instances' }
  ];

  return (
    <div className="bg-white rounded-3xl shadow-sm border border-slate-100 p-8 text-slate-800">
      <div className="mb-8">
        <h3 className="text-xl font-black text-slate-800 tracking-tight flex items-center gap-3">
          <ToggleRight className="w-6 h-6 text-indigo-500" />
          Feature Flags & Modules
        </h3>
        <p className="text-slate-500 text-sm mt-1 font-medium">Dynamically enable or disable core platform capabilities across the entire UI.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {featureList.map((feature) => (
          <div 
            key={feature.key}
            className={`p-6 rounded-2xl border transition-all duration-300 flex items-start justify-between gap-4 ${
              settings?.[feature.key] 
                ? 'bg-indigo-50/30 border-indigo-100 shadow-sm shadow-indigo-100/20' 
                : 'bg-white border-slate-100 opacity-60'
            }`}
          >
            <div className="flex items-start gap-4">
              <div className={`p-3 rounded-xl transition-colors ${
                settings?.[feature.key] ? 'bg-indigo-500 text-white shadow-lg shadow-indigo-500/20' : 'bg-slate-100 text-slate-400'
              }`}>
                {feature.icon}
              </div>
              <div>
                <h4 className="font-black text-slate-800 tracking-tight text-sm">{feature.label}</h4>
                <p className="text-[10px] text-slate-500 mt-1 font-bold uppercase tracking-wider">{feature.description}</p>
              </div>
            </div>

            <div className="pt-1">
              <label className="relative inline-flex items-center cursor-pointer">
                <input 
                  type="checkbox" 
                  className="sr-only peer" 
                  checked={settings?.[feature.key] || false}
                  onChange={(e) => handleChange(feature.key, e.target.checked)}
                />
                <div className="w-11 h-6 bg-slate-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-indigo-600"></div>
              </label>
            </div>
          </div>
        ))}
      </div>

      <div className="mt-8 p-4 bg-slate-900 rounded-2xl flex items-center gap-4 border border-slate-800 shadow-xl">
        <div className="w-10 h-10 rounded-xl bg-indigo-500/10 flex items-center justify-center text-indigo-400 border border-indigo-500/20">
          <Shield className="w-5 h-5" />
        </div>
        <div className="flex-1">
          <p className="text-[10px] font-black text-indigo-400 uppercase tracking-widest">Global Module Controller</p>
          <p className="text-xs text-slate-400 font-medium">Toggling these will impact visibility for all authenticated users immediately.</p>
        </div>
      </div>
    </div>
  );
};

export default FeatureFlags;
