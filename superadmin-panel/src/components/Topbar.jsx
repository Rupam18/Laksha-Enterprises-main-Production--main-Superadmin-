import React from 'react';
import { useLocation, Link } from 'react-router-dom';
import { 
  Search, 
  Bell, 
  Menu, 
  ChevronRight, 
  User as UserIcon 
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const Topbar = ({ onToggleSidebar, isSidebarCollapsed }) => {
  const { user } = useAuth();
  const location = useLocation();
  
  // Breadcrumb logic
  const pathnames = location.pathname.split('/').filter((x) => x);

  return (
    <header className="h-16 bg-white border-b border-slate-200 flex items-center justify-between px-6 sticky top-0 z-40 transition-all duration-300">
      <div className="flex items-center space-x-4">
        <button 
          onClick={onToggleSidebar}
          className="p-2 rounded-lg hover:bg-slate-100 transition-colors"
        >
          <Menu className="w-5 h-5 text-slate-600" />
        </button>

        {/* Breadcrumbs */}
        <nav className="hidden md:flex items-center space-x-2 text-sm">
          <Link to="/dashboard" className="text-slate-400 hover:text-amber-600 transition-colors font-medium">Dashboard</Link>
          {pathnames.map((value, index) => {
            const last = index === pathnames.length - 1;
            const to = `/${pathnames.slice(0, index + 1).join('/')}`;
            const label = value.charAt(0).toUpperCase() + value.slice(1);

            if (value === 'dashboard') return null;

            return (
              <div key={to} className="flex items-center space-x-2">
                <ChevronRight className="w-4 h-4 text-slate-300" />
                {last ? (
                  <span className="text-slate-900 font-bold">{label}</span>
                ) : (
                  <Link to={to} className="text-slate-400 hover:text-amber-600 transition-colors font-medium">
                    {label}
                  </Link>
                )}
              </div>
            );
          })}
        </nav>
      </div>

      <div className="flex items-center space-x-4">
        {/* Search Bar */}
        <div className="hidden lg:flex items-center relative group">
          <Search className="absolute left-3 w-4 h-4 text-slate-400 group-focus-within:text-amber-500 transition-colors" />
          <input 
            type="text" 
            placeholder="Search dashboard..." 
            className="pl-10 pr-4 py-2 bg-slate-100 border-none rounded-xl text-sm outline-none focus:ring-2 focus:ring-amber-500/20 w-64 transition-all focus:w-80"
          />
        </div>

        {/* Notifications */}
        <button className="relative p-2 rounded-xl text-slate-400 hover:bg-slate-100 hover:text-amber-600 transition-all">
          <Bell className="w-5 h-5" />
          <span className="absolute top-2 right-2 w-2 h-2 bg-rose-500 rounded-full border-2 border-white"></span>
        </button>

        <div className="h-8 w-[1px] bg-slate-200 mx-2"></div>

        {/* User Profile */}
        <button className="flex items-center space-x-3 p-1 rounded-xl hover:bg-slate-100 transition-all group">
          <div className="w-9 h-9 rounded-xl bg-amber-500 flex items-center justify-center text-white shadow-lg shadow-amber-500/20 group-hover:scale-105 transition-transform font-bold overflow-hidden">
             {(user?.name || user?.email || 'S')[0].toUpperCase()}
          </div>
          <div className="hidden sm:block text-left">
            <p className="text-xs font-bold text-slate-900 leading-tight">{user?.name || 'Super Admin'}</p>
            <p className="text-[10px] text-slate-500 font-medium">Owner Account</p>
          </div>
        </button>
      </div>
    </header>
  );
};

export default Topbar;
