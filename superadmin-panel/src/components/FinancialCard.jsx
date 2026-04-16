import React from 'react';
import { TrendingUp, TrendingDown } from 'lucide-react';

const FinancialCard = ({ title, value, icon: Icon, trend, subtext, positive }) => {
  const isTrendPositive = trend >= 0;
  
  return (
    <div className={`bg-white rounded-2xl p-6 shadow-sm border ${positive === true ? 'border-emerald-100' : positive === false ? 'border-rose-100' : 'border-slate-100'} hover:shadow-md transition-shadow duration-300`}>
      <div className="flex justify-between items-start mb-4">
        <div className={`p-3 rounded-xl ${positive === true ? 'bg-emerald-50 text-emerald-500' : positive === false ? 'bg-rose-50 text-rose-500' : 'bg-amber-50 text-amber-500'}`}>
          <Icon className="w-6 h-6" />
        </div>
        {trend !== undefined && (
          <div className={`flex items-center space-x-1 px-2 py-1 rounded-lg text-xs font-bold ${isTrendPositive ? 'bg-emerald-50 text-emerald-600' : 'bg-rose-50 text-rose-600'}`}>
            {isTrendPositive ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
            <span>{Math.abs(trend).toFixed(1)}%</span>
          </div>
        )}
      </div>
      <div>
        <p className="text-sm font-bold text-slate-500 uppercase tracking-widest">{title}</p>
        <h3 className={`text-2xl font-black mt-1 ${positive === true ? 'text-emerald-700' : positive === false ? 'text-rose-700' : 'text-slate-900'}`}>
          {value}
        </h3>
        {subtext && <p className="text-xs text-slate-400 mt-2 font-medium">{subtext}</p>}
      </div>
    </div>
  );
};

export default FinancialCard;
