import React from 'react';
import { Activity, LogIn, MousePointer2, Clock } from 'lucide-react';

const ActivitySummary = ({ summary }) => {
  if (!summary) return null;

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6 animate-fade-in">
      <StatCard 
        label="Total Logins" 
        value={summary.totalLogins} 
        icon={<LogIn className="w-6 h-6" />} 
        color="amber"
      />
      <StatCard 
        label="Actions Performed" 
        value={summary.actionsPerformed} 
        icon={<MousePointer2 className="w-6 h-6" />} 
        color="indigo"
      />
      <StatCard 
        label="Last Authentication" 
        value={summary.lastActive ? new Date(summary.lastActive).toLocaleDateString() : 'N/A'} 
        icon={<Clock className="w-6 h-6" />} 
        color="emerald"
        isSmallText={true}
      />
    </div>
  );
};

const StatCard = ({ label, value, icon, color, isSmallText }) => {
  const colors = {
    amber: 'bg-amber-50 text-amber-600',
    indigo: 'bg-indigo-50 text-indigo-600',
    emerald: 'bg-emerald-50 text-emerald-600'
  };

  return (
    <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm flex items-center gap-5 transition-all hover:scale-[1.02] hover:shadow-lg hover:shadow-slate-200/50">
      <div className={`w-14 h-14 rounded-2xl flex items-center justify-center ${colors[color]}`}>
        {icon}
      </div>
      <div>
        <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">{label}</p>
        <p className={`${isSmallText ? 'text-lg' : 'text-3xl'} font-black text-slate-800 tracking-tight mt-0.5`}>
          {value}
        </p>
      </div>
    </div>
  );
};

export default ActivitySummary;
