import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { 
  FiUsers, 
  FiActivity, 
  FiDollarSign, 
  FiHome,
  FiTrendingUp,
  FiTrendingDown,
  FiBox
} from 'react-icons/fi';

const SuperAdminDashboard = () => {
  const [metrics, setMetrics] = useState({
    totalCompanies: 0,
    totalUsers: 0,
    totalRevenue: 0,
    activeCompanies: 0
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchMetrics = async () => {
      try {
        const response = await axios.get('/api/superadmin/metrics');
        setMetrics(response.data);
      } catch (error) {
        console.error('Error fetching metrics:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchMetrics();
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
      </div>
    );
  }

  const StatCard = ({ title, value, icon: Icon, color, trend, trendValue }) => (
    <div className="relative overflow-hidden group bg-white/80 backdrop-blur-lg border border-white/20 rounded-3xl p-6 shadow-xl hover:shadow-2xl transition-all duration-300 transform hover:-translate-y-1">
      <div className={`absolute top-0 right-0 w-32 h-32 -mr-8 -mt-8 bg-gradient-to-br ${color} opacity-10 rounded-full blur-2xl group-hover:opacity-20 transition-opacity`}></div>
      <div className="flex items-start justify-between">
        <div>
          <p className="text-secondary-500 font-medium text-sm mb-1">{title}</p>
          <h3 className="text-3xl font-bold text-secondary-900 tracking-tight">
            {typeof value === 'number' && title.includes('Revenue') ? `₹${value.toLocaleString()}` : value}
          </h3>
          {trend && (
            <div className={`flex items-center mt-2 text-sm ${trend === 'up' ? 'text-emerald-500' : 'text-rose-500'}`}>
              {trend === 'up' ? <FiTrendingUp className="mr-1" /> : <FiTrendingDown className="mr-1" />}
              <span className="font-semibold">{trendValue}%</span>
              <span className="text-secondary-400 ml-1 font-normal">vs last month</span>
            </div>
          )}
        </div>
        <div className={`p-4 rounded-2xl bg-gradient-to-br ${color} text-white shadow-lg`}>
          <Icon size={24} />
        </div>
      </div>
    </div>
  );

  return (
    <div className="p-8 space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-4xl font-black text-secondary-900 tracking-tight">
            Platform <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-600 to-purple-600">Overview</span>
          </h1>
          <p className="text-secondary-500 mt-2 font-medium">Monitoring poultry network global performance and growth metrics.</p>
        </div>
        <div className="flex gap-3">
          <button className="px-6 py-3 bg-white border border-secondary-200 text-secondary-700 rounded-2xl font-bold hover:bg-secondary-50 transition-colors shadow-sm">
            Download Report
          </button>
          <button className="px-6 py-3 bg-indigo-600 text-white rounded-2xl font-bold hover:bg-indigo-700 transition-all shadow-lg shadow-indigo-200">
            Customize Dashboard
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard 
          title="Total Companies" 
          value={metrics.totalCompanies} 
          icon={FiHome} 
          color="from-blue-500 to-indigo-600"
          trend="up"
          trendValue="12.5"
        />
        <StatCard 
          title="Total Users" 
          value={metrics.totalUsers} 
          icon={FiUsers} 
          color="from-purple-500 to-indigo-600"
          trend="up"
          trendValue="8.2"
        />
        <StatCard 
          title="Total Revenue" 
          value={metrics.totalRevenue} 
          icon={FiDollarSign} 
          color="from-emerald-500 to-teal-600"
          trend="up"
          trendValue="24.1"
        />
        <StatCard 
          title="Active Companies" 
          value={metrics.activeCompanies} 
          icon={FiActivity} 
          color="from-rose-500 to-orange-600"
          trend="down"
          trendValue="2.4"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 bg-white/80 backdrop-blur-lg border border-white/20 rounded-[2.5rem] p-8 shadow-xl">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h2 className="text-2xl font-bold text-secondary-900">Revenue Analysis</h2>
              <p className="text-secondary-500 text-sm mt-1">Monthly performance breakdown</p>
            </div>
            <select className="bg-secondary-50 border-none rounded-xl px-4 py-2 text-sm font-semibold text-secondary-600 focus:ring-2 ring-indigo-500">
              <Parameter value="last-6-months">Last 6 Months</Parameter>
              <Parameter value="last-year">Last Year</Parameter>
            </select>
          </div>
          <div className="h-[300px] flex items-end justify-between gap-2 px-4">
            {/* Visual placeholder for chart */}
            {[45, 60, 40, 80, 55, 90, 70].map((height, i) => (
              <div key={i} className="flex-1 flex flex-col items-center group cursor-pointer">
                <div className="w-full relative">
                   <div 
                    style={{ height: `${height}%` }} 
                    className="w-full bg-gradient-to-t from-indigo-600/80 to-indigo-500 rounded-2xl transition-all duration-500 group-hover:scale-x-105 group-hover:brightness-110 shadow-lg shadow-indigo-100"
                  ></div>
                  <div className="absolute -top-10 left-1/2 -translate-x-1/2 bg-secondary-900 text-white text-xs px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity">
                    ₹{(height * 10000).toLocaleString()}
                  </div>
                </div>
                <span className="text-xs font-bold text-secondary-400 mt-4 uppercase tracking-wider">{['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul'][i]}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-gradient-to-br from-indigo-900 to-indigo-800 rounded-[2.5rem] p-8 shadow-xl text-white relative overflow-hidden">
          <div className="absolute bottom-0 right-0 w-64 h-64 bg-white/5 rounded-full -mr-32 -mb-32 blur-3xl"></div>
          <div className="relative z-10 h-full flex flex-col">
            <h2 className="text-2xl font-bold mb-2">Subscription Mix</h2>
            <p className="text-indigo-200 text-sm mb-8">Distribution by user plans</p>
            <div className="space-y-6 flex-grow">
              {[
                { label: 'Enterprise', percentage: 45, color: 'bg-emerald-400' },
                { label: 'Professional', percentage: 30, color: 'bg-blue-400' },
                { label: 'Starter', percentage: 15, color: 'bg-indigo-400' },
                { label: 'Free Trial', percentage: 10, color: 'bg-white/40' },
              ].map((plan, i) => (
                <div key={i} className="space-y-2">
                  <div className="flex justify-between text-sm font-bold">
                    <span>{plan.label}</span>
                    <span>{plan.percentage}%</span>
                  </div>
                  <div className="h-2 w-full bg-white/10 rounded-full overflow-hidden">
                    <div className={`h-full ${plan.color} rounded-full transition-all duration-1000`} style={{ width: `${plan.percentage}%` }}></div>
                  </div>
                </div>
              ))}
            </div>
            <button className="mt-8 w-full py-4 bg-white text-indigo-900 rounded-2xl font-black hover:bg-indigo-50 transition-all scale-100 hover:scale-[1.02] shadow-xl">
              GO TO BILLING
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

const Parameter = ({ children }) => <option>{children}</option>;

export default SuperAdminDashboard;
