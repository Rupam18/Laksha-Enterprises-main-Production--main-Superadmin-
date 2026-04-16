import React from 'react';
import { FiTrendingUp, FiTrendingDown, FiMinus } from 'react-icons/fi';

const FinancialCard = ({ title, value, icon: Icon, gradient, trend, trendValue, prefix = '', suffix = '' }) => {
  const TrendIcon = trend === 'up' ? FiTrendingUp : trend === 'down' ? FiTrendingDown : FiMinus;
  const trendColor = trend === 'up' ? 'text-emerald-500' : trend === 'down' ? 'text-rose-500' : 'text-gray-400';

  return (
    <div className="relative overflow-hidden group bg-white rounded-2xl p-6 shadow-md hover:shadow-xl transition-all duration-300 hover:-translate-y-1 border border-gray-100">
      {/* Background glow */}
      <div className={`absolute top-0 right-0 w-36 h-36 -mr-10 -mt-10 bg-gradient-to-br ${gradient} opacity-10 rounded-full blur-2xl group-hover:opacity-20 transition-opacity`} />

      <div className="flex items-start justify-between relative z-10">
        <div className="flex-1 min-w-0">
          <p className="text-sm font-medium text-gray-500 mb-1 truncate">{title}</p>
          <h3 className="text-2xl font-black text-gray-900 tracking-tight truncate">
            {prefix}{typeof value === 'number' ? value.toLocaleString('en-IN') : value}{suffix}
          </h3>
          {trend && trendValue !== undefined && (
            <div className={`flex items-center mt-2 text-xs font-semibold ${trendColor}`}>
              <TrendIcon className="mr-1 flex-shrink-0" size={13} />
              <span>{trendValue}%</span>
              <span className="text-gray-400 ml-1 font-normal">vs last period</span>
            </div>
          )}
        </div>
        <div className={`p-3 rounded-xl bg-gradient-to-br ${gradient} text-white shadow-lg flex-shrink-0 ml-3`}>
          <Icon size={22} />
        </div>
      </div>
    </div>
  );
};

export default FinancialCard;
