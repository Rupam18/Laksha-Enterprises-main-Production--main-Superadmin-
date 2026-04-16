import React from 'react';
import { ShieldCheck, Lock, Clock, ShieldAlert } from 'lucide-react';

const SecuritySettings = ({ settings, onChange }) => {
  const handleChange = (field, value) => {
    onChange({ ...settings, [field]: value });
  };

  return (
    <div className="bg-white rounded-3xl shadow-sm border border-slate-100 p-8 text-slate-800">
      <div className="mb-8">
        <h3 className="text-xl font-black text-slate-800 tracking-tight flex items-center gap-3">
          <ShieldCheck className="w-6 h-6 text-emerald-500" />
          Security Policies
        </h3>
        <p className="text-slate-500 text-sm mt-1 font-medium">Define authentication rules and session management for all platform users.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {/* Password Rules */}
        <div className="space-y-6 p-6 bg-slate-50/50 rounded-2xl border border-slate-100/50">
          <div className="flex items-center gap-2 mb-4">
             <Lock className="w-4 h-4 text-emerald-600" />
             <span className="text-sm font-black text-slate-700 uppercase tracking-tighter">Password Requirements</span>
          </div>

          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-sm font-bold text-slate-600">Minimum Password Length</span>
              <input
                type="number"
                value={settings?.passwordMinLength || 8}
                onChange={(e) => handleChange('passwordMinLength', parseInt(e.target.value))}
                className="w-20 form-input-premium text-center pr-4"
                min="6"
                max="32"
              />
            </div>

            <ToggleItem 
              label="Require Custom Characters" 
              description="Forces use of symbols and numbers"
              checked={true} // Fixed for now based on enterprise best practices
              disabled={true}
            />
          </div>
        </div>

        {/* Session Rules */}
        <div className="space-y-6 p-6 bg-slate-50/50 rounded-2xl border border-slate-100/50">
          <div className="flex items-center gap-2 mb-4">
             <Clock className="w-4 h-4 text-emerald-600" />
             <span className="text-sm font-black text-slate-700 uppercase tracking-tighter">Session Management</span>
          </div>

          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex flex-col">
                <span className="text-sm font-bold text-slate-600">Session Timeout</span>
                <span className="text-[10px] text-slate-400 font-medium">In minutes (Default is 60)</span>
              </div>
              <input
                type="number"
                value={settings?.sessionTimeout || 60}
                onChange={(e) => handleChange('sessionTimeout', parseInt(e.target.value))}
                className="w-24 form-input-premium text-center pr-4"
                min="5"
                max="1440"
              />
            </div>

            <div className="mt-6 flex items-start gap-3 p-3 bg-amber-50 rounded-xl border border-amber-100">
               <ShieldAlert className="w-5 h-5 text-amber-500 shrink-0" />
               <p className="text-[10px] text-amber-700 font-bold leading-relaxed tracking-tight">
                  Security policies affect all admins and staff. Changes to session timeouts will take effect upon the next login.
               </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

const ToggleItem = ({ label, description, checked, onChange, disabled }) => (
  <div className="flex items-center justify-between">
    <div className="flex flex-col">
      <span className="text-sm font-bold text-slate-600">{label}</span>
      <span className="text-[10px] text-slate-400 font-medium">{description}</span>
    </div>
    <div className="relative">
      <input 
        type="checkbox" 
        className="sr-only peer" 
        checked={checked} 
        onChange={(e) => onChange && onChange(e.target.checked)}
        disabled={disabled} 
      />
      <div className={`w-10 h-6 bg-slate-200 rounded-full peer peer-checked:bg-emerald-500 transition-colors after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:after:translate-x-full ${disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}`}></div>
    </div>
  </div>
);

export default SecuritySettings;
