import React from 'react';
import { Building2, Mail, Phone, IndianRupee, Paintbrush, Globe } from 'lucide-react';

const GeneralSettingsForm = ({ settings, onChange }) => {
  const handleChange = (field, value) => {
    onChange({ ...settings, [field]: value });
  };

  return (
    <div className="bg-white rounded-3xl shadow-sm border border-slate-100 p-8 text-slate-800">
      <div className="mb-8">
        <h3 className="text-xl font-black text-slate-800 tracking-tight flex items-center gap-3">
          <Building2 className="w-6 h-6 text-amber-500" />
          General & Branding
        </h3>
        <p className="text-slate-500 text-sm mt-1 font-medium">Configure your platform identity and financial foundation.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {/* Basic Info */}
        <div className="space-y-6">
          <FormGroup label="Platform Name" icon={<Globe className="w-5 h-5" />}>
            <input
              type="text"
              value={settings?.platformName || ''}
              onChange={(e) => handleChange('platformName', e.target.value)}
              className="form-input-premium"
              placeholder="e.g. PoultryPro360"
            />
          </FormGroup>

          <FormGroup label="Support Email" icon={<Mail className="w-5 h-5" />}>
            <input
              type="email"
              value={settings?.supportEmail || ''}
              onChange={(e) => handleChange('supportEmail', e.target.value)}
              className="form-input-premium"
              placeholder="support@example.com"
            />
          </FormGroup>

          <FormGroup label="Support Phone" icon={<Phone className="w-5 h-5" />}>
            <input
              type="tel"
              value={settings?.supportPhone || ''}
              onChange={(e) => handleChange('supportPhone', e.target.value)}
              className="form-input-premium"
              placeholder="+91 99999 99999"
            />
          </FormGroup>
        </div>

        {/* Branding & Finance */}
        <div className="space-y-6">
          <FormGroup label="Primary Theme Color" icon={<Paintbrush className="w-5 h-5" />}>
            <div className="flex gap-4">
              <input
                type="color"
                value={settings?.primaryColor || '#F59E0B'}
                onChange={(e) => handleChange('primaryColor', e.target.value)}
                className="h-12 w-20 p-1 bg-slate-50 border border-slate-100 rounded-xl cursor-pointer"
              />
              <input
                type="text"
                value={settings?.primaryColor || '#F59E0B'}
                onChange={(e) => handleChange('primaryColor', e.target.value)}
                className="flex-1 form-input-premium font-mono"
              />
            </div>
          </FormGroup>

          <FormGroup label="Currency Symbol" icon={<IndianRupee className="w-5 h-5" />}>
            <select
              value={settings?.currency || 'INR'}
              onChange={(e) => handleChange('currency', e.target.value)}
              className="form-input-premium appearance-none"
            >
              <option value="INR">INR (₹)</option>
              <option value="USD">USD ($)</option>
              <option value="EUR">EUR (€)</option>
              <option value="GBP">GBP (£)</option>
            </select>
          </FormGroup>

          <FormGroup label="Tax Percentage (GST)" icon={<div className="font-bold text-xs">%</div>}>
            <input
              type="number"
              value={settings?.taxPercentage || 0}
              onChange={(e) => handleChange('taxPercentage', parseFloat(e.target.value))}
              className="form-input-premium"
              min="0"
              max="100"
              step="0.01"
            />
          </FormGroup>
        </div>
      </div>
    </div>
  );
};

const FormGroup = ({ label, icon, children }) => (
  <div className="space-y-2">
    <label className="text-xs font-black text-slate-500 uppercase tracking-widest pl-1">{label}</label>
    <div className="relative group">
      <div className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-amber-500 transition-colors">
        {icon}
      </div>
      {children}
    </div>
  </div>
);

export default GeneralSettingsForm;
