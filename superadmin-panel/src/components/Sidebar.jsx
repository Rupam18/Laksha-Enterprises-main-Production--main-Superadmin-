import React from 'react';
import { useNavigate } from 'react-router-dom';
import { LogOut, ChevronLeft, ChevronRight } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { NAVIGATION_CONFIG } from '../config/navigation';
import MenuItem from './MenuItem';

const Sidebar = ({ collapsed, setCollapsed }) => {
  const { logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div 
      className={`bg-slate-900 h-screen flex flex-col border-r border-slate-800 transition-all duration-300 relative z-50 ${
        collapsed ? 'w-20' : 'w-72'
      }`}
    >
      {/* Background Texture */}
      <div 
        className="absolute inset-0 bg-cover bg-center bg-no-repeat opacity-[0.03] mix-blend-overlay pointer-events-none"
        style={{ backgroundImage: `url(/images/login-side.jpg)` }} 
      />
      
      {/* Brand Header */}
      <div className={`p-6 border-b border-slate-800/50 flex items-center ${collapsed ? 'justify-center transition-all' : 'justify-between'}`}>
        {!collapsed && (
          <div className="flex flex-col">
            <h2 className="text-xl font-black text-amber-500 tracking-tight">PoultryPro360</h2>
            <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest mt-0.5">Super Admin Dashboard</p>
          </div>
        )}
        {collapsed && <div className="w-10 h-10 rounded-xl bg-amber-500 flex items-center justify-center text-white font-black text-xl shadow-lg shadow-amber-500/20">P</div>}
      </div>

      {/* Navigation Groups */}
      <div className="flex-1 overflow-y-auto overflow-x-hidden py-6 custom-scrollbar px-3">
        {NAVIGATION_CONFIG.map((group, groupIdx) => (
          <div key={group.title} className="mb-6">
            {!collapsed && (
              <p className="px-4 text-[11px] font-bold text-slate-600 uppercase tracking-[0.2em] mb-3">
                {group.title}
              </p>
            )}
            <div className="space-y-1">
              {group.items.map((item) => (
                <MenuItem key={item.label} item={item} collapsed={collapsed} />
              ))}
            </div>
          </div>
        ))}
      </div>

      {/* Footer / Logout */}
      <div className="p-4 border-t border-slate-800/50">
        <button
          onClick={handleLogout}
          className={`flex items-center space-x-3 w-full p-3 text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 rounded-xl transition-all group ${
            collapsed ? 'justify-center' : ''
          }`}
        >
          <LogOut className={`w-5 h-5 transition-transform group-hover:scale-110`} />
          {!collapsed && <span className="font-bold text-sm">Logout Session</span>}
        </button>
      </div>

      {/* Sidebar Toggle Button (Floating) */}
      <button 
        onClick={() => setCollapsed(!collapsed)}
        className="absolute bottom-10 -right-4 w-8 h-8 bg-amber-500 rounded-full flex items-center justify-center text-white shadow-xl hover:scale-110 active:scale-95 transition-all z-50 border-4 border-slate-900"
      >
        {collapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
      </button>
    </div>
  );
};

export default Sidebar;
