import React from 'react';
import { Calendar, Download, RefreshCw } from 'lucide-react';

const AnalyticsHeader = ({ title, description, onRefresh, loading }) => {
  return (
    <div className="flex flex-col md:flex-row md:items-center justify-between mb-8 gap-4">
      <div>
        <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">{title}</h1>
        <p className="text-slate-500 mt-1 font-medium">{description}</p>
      </div>
      
      <div className="flex items-center space-x-3">
        <div className="flex items-center bg-white border border-slate-200 rounded-xl px-4 py-2 shadow-sm">
          <Calendar className="w-4 h-4 text-slate-400 mr-2" />
          <select className="bg-transparent border-none text-sm font-bold text-slate-700 outline-none cursor-pointer">
            <option>Last 30 Days</option>
            <option>Last 3 Months</option>
            <option>Last 6 Months</option>
            <option>This Year</option>
          </select>
        </div>
        
        <button 
          onClick={onRefresh}
          disabled={loading}
          className={`p-2.5 bg-white border border-slate-200 rounded-xl shadow-sm text-slate-600 hover:text-amber-600 hover:border-amber-200 transition-all ${loading ? 'animate-spin-slow' : ''}`}
        >
          <RefreshCw className="w-5 h-5" />
        </button>
        
        <button className="flex items-center space-x-2 px-5 py-2.5 bg-slate-900 text-white rounded-xl font-bold text-sm shadow-xl shadow-slate-900/20 hover:bg-slate-800 transition-all group">
          <Download className="w-4 h-4 group-hover:translate-y-0.5 transition-transform" />
          <span>Export Report</span>
        </button>
      </div>
    </div>
  );
};

export default AnalyticsHeader;
