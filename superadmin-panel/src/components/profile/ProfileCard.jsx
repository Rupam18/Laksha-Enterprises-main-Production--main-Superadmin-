import React from 'react';
import { Shield, Mail, Phone, Calendar, Clock } from 'lucide-react';

const ProfileCard = ({ profile }) => {
  if (!profile) return null;

  const getInitials = (name) => {
    return name
      .split(' ')
      .map((n) => n[0])
      .join('')
      .toUpperCase();
  };

  return (
    <div className="bg-white rounded-3xl shadow-sm border border-slate-100 overflow-hidden group animate-fade-in text-slate-800">
      {/* Banner / Pattern */}
      <div className="h-32 bg-gradient-to-r from-amber-500 to-amber-600 relative overflow-hidden">
        <div className="absolute inset-0 opacity-10 bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-white via-transparent to-transparent"></div>
        <div className="absolute -right-10 -bottom-10 w-40 h-40 bg-white/10 rounded-full blur-3xl"></div>
      </div>

      <div className="px-8 pb-8">
        <div className="relative -mt-16 mb-6 flex items-end justify-between">
          <div className="relative group/avatar">
            <div className="w-32 h-32 rounded-[2.5rem] bg-white p-2 shadow-xl ring-4 ring-white/50">
              <div className="w-full h-full rounded-[2rem] bg-amber-500 flex items-center justify-center text-4xl font-black text-white shadow-inner">
                {getInitials(profile.fullName)}
              </div>
            </div>
            <div className="absolute bottom-2 right-2 w-8 h-8 bg-emerald-500 border-4 border-white rounded-full shadow-lg"></div>
          </div>
          
          <div className="pb-4">
            <span className="inline-flex items-center gap-2 px-4 py-1.5 bg-amber-100 text-amber-700 rounded-full text-[10px] font-black uppercase tracking-widest border border-amber-200">
              <Shield className="w-3 h-3" />
              {profile.role?.replace('_', ' ') || 'Super Admin'}
            </span>
          </div>
        </div>

        <div className="space-y-1">
          <h2 className="text-3xl font-black text-slate-800 tracking-tight">{profile.fullName}</h2>
          <p className="text-slate-500 font-medium">System Proprietor & Platform Controller</p>
        </div>

        <div className="mt-8 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 pt-8 border-t border-slate-100">
          <InfoItem 
            icon={<Mail className="w-4 h-4" />} 
            label="Email Address" 
            value={profile.email} 
          />
          <InfoItem 
            icon={<Phone className="w-4 h-4" />} 
            label="Phone Number" 
            value={profile.phone || 'Not provided'} 
          />
          <InfoItem 
            icon={<Clock className="w-4 h-4" />} 
            label="Last Login" 
            value={profile.lastLogin ? new Date(profile.lastLogin).toLocaleString() : 'First session'} 
          />
          <InfoItem 
            icon={<Calendar className="w-4 h-4" />} 
            label="Account Created" 
            value={new Date(profile.createdAt).toLocaleDateString()} 
          />
        </div>
      </div>
    </div>
  );
};

const InfoItem = ({ icon, label, value }) => (
  <div className="flex items-start gap-3">
    <div className="w-10 h-10 rounded-xl bg-slate-50 flex items-center justify-center text-slate-400">
      {icon}
    </div>
    <div>
      <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{label}</p>
      <p className="text-sm font-bold text-slate-700 mt-0.5">{value}</p>
    </div>
  </div>
);

export default ProfileCard;
