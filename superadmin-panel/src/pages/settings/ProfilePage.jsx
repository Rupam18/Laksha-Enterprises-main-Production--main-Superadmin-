import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import { User, Settings, Shield, Bell, Globe, LogOut } from 'lucide-react';
import ProfileCard from '../../components/profile/ProfileCard';
import EditProfileForm from '../../components/profile/EditProfileForm';
import ChangePasswordForm from '../../components/profile/ChangePasswordForm';
import ActivitySummary from '../../components/profile/ActivitySummary';

const ProfilePage = () => {
  const [profile, setProfile] = useState(null);
  const [activeSummary, setActiveSummary] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [message, setMessage] = useState(null);

  useEffect(() => {
    fetchProfileData();
  }, []);

  const fetchProfileData = async () => {
    setIsLoading(true);
    try {
      const [profileRes, summaryRes] = await Promise.all([
        api.get('/profile'),
        api.get('/profile/activity-summary')
      ]);
      
      setProfile(profileRes.data);
      setActiveSummary(summaryRes.data);
    } catch (error) {
      console.error('Error fetching profile data:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleUpdateProfile = async (data) => {
    try {
      await api.put('/profile', data);
      setMessage({ type: 'success', text: 'Profile updated successfully!' });
      fetchProfileData();
    } catch (error) {
      setMessage({ type: 'error', text: 'Failed to update profile.' });
    }
  };

  const handleChangePassword = async (data) => {
    try {
      await api.put('/profile/password', data);
      setMessage({ type: 'success', text: 'Password changed successfully!' });
    } catch (error) {
      setMessage({ type: 'error', text: 'Failed to change password.' });
    }
  };

  if (isLoading && !profile) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="w-16 h-16 border-4 border-amber-500 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto space-y-8 pb-12">
      {/* Header section */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-black text-slate-800 tracking-tight">Super Admin Profile</h1>
          <p className="text-slate-500 mt-1 font-medium">Control center for your identity and account security.</p>
        </div>
      </div>

      {message && (
        <div className={`p-4 rounded-2xl flex items-center justify-between animate-in slide-in-from-top duration-300 ${
          message.type === 'success' ? 'bg-emerald-50 text-emerald-600 border border-emerald-100' : 'bg-rose-50 text-rose-600 border border-rose-100'
        }`}>
          <span className="font-bold text-sm tracking-wide">{message.text}</span>
          <button onClick={() => setMessage(null)} className="text-xs font-black uppercase opacity-50 hover:opacity-100">Dismiss</button>
        </div>
      )}

      {/* Main Profile Dashboard */}
      <ProfileCard profile={profile} />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-8">
          <ActivitySummary summary={activeSummary} />
          <EditProfileForm initialData={profile} onUpdate={handleUpdateProfile} />
          <ChangePasswordForm onUpdate={handleChangePassword} />
        </div>

        <div className="space-y-8">
          {/* Quick Settings Sidebar Card */}
          <div className="bg-white rounded-3xl shadow-sm border border-slate-100 p-8 text-slate-800">
            <h3 className="text-lg font-black text-slate-800 tracking-tight mb-6">Account Preferences</h3>
            <div className="space-y-2">
              <PreferenceToggle icon={<Bell className="w-4 h-4" />} label="Desktop Notifications" defaultChecked />
              <PreferenceToggle icon={<Shield className="w-4 h-4" />} label="Two-Factor Auth" />
              <PreferenceToggle icon={<Globe className="w-4 h-4" />} label="Marketing Emails" />
            </div>
            <div className="mt-8 pt-8 border-t border-slate-100">
              <button className="flex items-center gap-3 w-full px-4 py-3 bg-rose-50 text-rose-600 rounded-2xl text-xs font-black hover:bg-rose-100 transition-all border border-rose-100">
                <LogOut className="w-4 h-4" />
                Sign Out from All Devices
              </button>
            </div>
          </div>

          {/* Platform Access Card */}
          <div className="bg-slate-900 rounded-3xl p-8 text-white relative overflow-hidden shadow-xl shadow-slate-900/20">
            <div className="absolute -right-8 -top-8 w-24 h-24 bg-white/5 rounded-full blur-2xl"></div>
            <h3 className="text-lg font-black tracking-tight mb-2">Platform Access</h3>
            <p className="text-slate-400 text-xs leading-relaxed font-medium">
              You are signed in as a System Proprietor. This grant provides ultimate control over all companies, financial entities, and user management across the PoultryPro360 ecosystem.
            </p>
            <div className="mt-6 flex items-center gap-2">
               <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></div>
               <span className="text-[10px] font-black uppercase tracking-widest text-emerald-500">System Status: Optimal</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

const PreferenceToggle = ({ icon, label, defaultChecked }) => (
  <label className="flex items-center justify-between p-3 hover:bg-slate-50 rounded-2xl transition-all cursor-pointer group">
    <div className="flex items-center gap-3">
      <div className="text-slate-400 group-hover:text-amber-500 transition-colors">
        {icon}
      </div>
      <span className="text-xs font-bold text-slate-600">{label}</span>
    </div>
    <div className="relative">
      <input type="checkbox" className="sr-only peer" defaultChecked={defaultChecked} />
      <div className="w-10 h-6 bg-slate-200 rounded-full peer peer-checked:bg-amber-500 transition-colors after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:after:translate-x-full"></div>
    </div>
  </label>
);

export default ProfilePage;
