import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import { Settings, Save, RotateCcw, Loader2, Sparkles } from 'lucide-react';
import GeneralSettingsForm from '../../components/settings/GeneralSettingsForm';
import SecuritySettings from '../../components/settings/SecuritySettings';
import FeatureFlags from '../../components/settings/FeatureFlags';

const PlatformSettings = () => {
  const [settings, setSettings] = useState({
    platformName: '',
    supportEmail: '',
    supportPhone: '',
    logoUrl: '',
    primaryColor: '#F59E0B',
    currency: 'INR',
    taxPercentage: 0,
    passwordMinLength: 8,
    sessionTimeout: 60,
    enableAnalytics: true,
    enableSubscriptions: true,
    enableLogs: true,
    enableMultiTenant: true
  });
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [message, setMessage] = useState(null);

  useEffect(() => {
    fetchSettings();
  }, []);

  const fetchSettings = async () => {
    setIsLoading(true);
    try {
      const response = await api.get('/settings/general');
      setSettings(response.data);
    } catch (error) {
      console.error('Error fetching platform settings:', error);
      setMessage({ type: 'error', text: 'Failed to load platform configuration.' });
    } finally {
      setIsLoading(false);
    }
  };

  const handleSave = async () => {
    setIsSaving(true);
    setMessage(null);
    try {
      await api.put('/settings/general', settings);
      setMessage({ type: 'success', text: 'Platform configuration updated successfully!' });
      
      // Auto-hide success message
      setTimeout(() => setMessage(null), 3000);
    } catch (error) {
      console.error('Error updating settings:', error);
      setMessage({ type: 'error', text: 'Failed to save settings. Please try again.' });
    } finally {
      setIsSaving(false);
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="w-16 h-16 border-4 border-amber-500 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto space-y-8 pb-32 relative">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <div className="flex items-center gap-2 mb-2">
             <div className="px-3 py-1 bg-amber-500 text-white rounded-lg text-[10px] font-black uppercase tracking-widest shadow-lg shadow-amber-500/20">
                System Logic
             </div>
             <div className="w-1 h-1 rounded-full bg-slate-300"></div>
             <div className="text-[10px] font-black text-slate-400 uppercase tracking-widest">v1.2.0 Stable</div>
          </div>
          <h1 className="text-3xl font-black text-slate-800 tracking-tight flex items-center gap-3">
            <Settings className="w-8 h-8 text-slate-700" />
            Platform Engine & Config
          </h1>
          <p className="text-slate-500 mt-1 font-medium">Control the global behavior, branding, and security of PoultryPro360.</p>
        </div>

        <div className="flex items-center gap-3">
          <button 
            onClick={fetchSettings}
            className="p-3 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-2xl transition-all"
            title="Reset to database state"
          >
            <RotateCcw className="w-5 h-5" />
          </button>
          
          <button
            onClick={handleSave}
            disabled={isSaving}
            className="flex items-center gap-3 px-8 py-4 bg-slate-900 text-white rounded-2xl text-sm font-black hover:bg-slate-800 active:scale-95 transition-all disabled:opacity-50 shadow-2xl shadow-slate-900/20 group"
          >
            {isSaving ? (
              <Loader2 className="w-5 h-5 animate-spin" />
            ) : (
              <Save className="w-5 h-5 group-hover:scale-110 transition-transform" />
            )}
            Compile & Save Config
          </button>
        </div>
      </div>

      {/* Floating Status Message */}
      {message && (
        <div className={`fixed bottom-10 right-10 z-[100] p-5 rounded-3xl flex items-center gap-4 shadow-2xl animate-in slide-in-from-right duration-300 border ${
          message.type === 'success' 
            ? 'bg-emerald-900 text-emerald-100 border-emerald-800' 
            : 'bg-rose-900 text-rose-100 border-rose-800'
        }`}>
          <div className={`w-8 h-8 rounded-xl flex items-center justify-center ${message.type === 'success' ? 'bg-emerald-500/20' : 'bg-rose-500/20'}`}>
             <Sparkles className="w-4 h-4" />
          </div>
          <span className="font-bold text-sm">{message.text}</span>
          <button onClick={() => setMessage(null)} className="ml-4 opacity-50 hover:opacity-100 font-black">✕</button>
        </div>
      )}

      {/* Settings Forms */}
      <div className="grid grid-cols-1 gap-8">
        <GeneralSettingsForm settings={settings} onChange={setSettings} />
        <SecuritySettings settings={settings} onChange={setSettings} />
        <FeatureFlags settings={settings} onChange={setSettings} />
      </div>

      {/* Bottom Save Reminder */}
      <div className="bg-slate-50 border border-slate-100 p-8 rounded-[2.5rem] flex flex-col md:flex-row items-center justify-between gap-6 pointer-events-none opacity-50 select-none">
         <div className="flex items-center gap-4 text-slate-400">
            <div className="w-12 h-12 rounded-2xl bg-white flex items-center justify-center border border-slate-100">
               <RotateCcw className="w-6 h-6" />
            </div>
            <div>
               <p className="text-xs font-black uppercase tracking-widest leading-none">Configuration Engine</p>
               <p className="text-[10px] font-bold mt-1">Ready for compilation and deployment.</p>
            </div>
         </div>
      </div>
    </div>
  );
};

export default PlatformSettings;
