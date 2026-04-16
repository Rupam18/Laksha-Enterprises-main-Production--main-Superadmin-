import React, { useEffect, useState } from 'react';
import { Building2, Users, IndianRupee, Activity, TrendingUp, AlertCircle } from 'lucide-react';
import { 
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  BarChart, Bar, Legend
} from 'recharts';
import api from '../services/api';

const MOCK_REVENUE_DATA = [
  { name: 'Jan', revenue: 45000 },
  { name: 'Feb', revenue: 52000 },
  { name: 'Mar', revenue: 48000 },
  { name: 'Apr', revenue: 61000 },
  { name: 'May', revenue: 59000 },
  { name: 'Jun', revenue: 75000 },
  { name: 'Jul', revenue: 82000 },
];

const MOCK_GROWTH_DATA = [
  { name: 'Week 1', companies: 12 },
  { name: 'Week 2', companies: 15 },
  { name: 'Week 3', companies: 18 },
  { name: 'Week 4', companies: 24 },
];

const StatCard = ({ title, value, subtext, icon: Icon, trend, loading }) => (
  <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100 hover:shadow-md hover:border-amber-200 transition-all duration-300 group">
    <div className="flex justify-between items-start">
      <div>
        <p className="text-sm font-semibold text-slate-500 uppercase tracking-wider">{title}</p>
        {loading ? (
          <div className="h-9 w-24 bg-slate-100 animate-pulse rounded-lg mt-2"></div>
        ) : (
          <h3 className="text-3xl font-bold text-slate-800 mt-2 group-hover:text-amber-600 transition-colors">{value}</h3>
        )}
      </div>
      <div className="w-12 h-12 rounded-xl bg-slate-50 flex items-center justify-center group-hover:bg-amber-50 transition-colors">
        <Icon className="w-6 h-6 text-slate-400 group-hover:text-amber-500 transition-colors" />
      </div>
    </div>
    <div className="mt-4 flex items-center text-sm">
      <TrendingUp className="w-4 h-4 text-emerald-500 mr-1" />
      <span className="text-emerald-500 font-medium mr-2">{trend}</span>
      <span className="text-slate-400">{subtext}</span>
    </div>
  </div>
);

const Dashboard = () => {
  const [metrics, setMetrics] = useState({
    totalCompanies: 0,
    totalUsers: 0,
    activeCompanies: 0,
    totalRevenue: 0
  });
  const [revenueData, setRevenueData] = useState([]);
  const [growthData, setGrowthData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchAllData = async () => {
      try {
        setLoading(true);
        setError('');
        
        // Fetch in parallel
        const [metricsRes, revenueRes, growthRes] = await Promise.all([
          api.get('/metrics'),
          api.get('/metrics/revenue-monthly'),
          api.get('/metrics/company-growth')
        ]);

        // Process Global Metrics
        if (metricsRes.data) {
          // If using the ApiResponse wrapper
          const data = metricsRes.data.responseData || metricsRes.data;
          setMetrics(data);
        }

        // Process Revenue Data
        const revenuePayload = revenueRes.data.responseData || revenueRes.data;
        if (revenuePayload && Array.isArray(revenuePayload)) {
          const formattedRevenue = revenuePayload.map(item => {
            const date = new Date(item.month);
            return {
              name: date.toLocaleString('default', { month: 'short' }),
              revenue: item.revenue || 0
            };
          });
          setRevenueData(formattedRevenue);
        }

        // Process Growth Data
        const growthPayload = growthRes.data.responseData || growthRes.data;
        if (growthPayload && Array.isArray(growthPayload)) {
          const formattedGrowth = growthPayload.map((item, idx) => {
            return {
              name: `Week ${idx + 1}`,
              companies: item.count || 0
            };
          });
          setGrowthData(formattedGrowth);
        }

      } catch (err) {
        console.error('Dashboard data fetch failed:', err);
        setError('Failed to load real-time analytics. Showing simulated data.');
        setRevenueData(MOCK_REVENUE_DATA);
        setGrowthData(MOCK_GROWTH_DATA);
      } finally {
        setLoading(false);
      }
    };

    fetchAllData();
  }, []);

  return (
    <div className="space-y-6 animate-fade-in">

      {error ? (
        <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 flex items-center gap-3 text-amber-800">
          <AlertCircle className="w-5 h-5 flex-shrink-0" />
          <span className="text-sm font-medium">{error}</span>
        </div>
      ) : null}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard 
          title="Total Companies" 
          value={metrics.totalCompanies || '0'} 
          subtext="vs last month" 
          trend="+12%" 
          icon={Building2} 
          loading={loading}
        />
        <StatCard 
          title="Active Companies" 
          value={metrics.activeCompanies || '0'} 
          subtext="currently active" 
          trend="+5%" 
          icon={Activity} 
          loading={loading}
        />
        <StatCard 
          title="Total Users" 
          value={metrics.totalUsers || '0'} 
          subtext="vs last month" 
          trend="+18%" 
          icon={Users} 
          loading={loading}
        />
        <StatCard 
          title="Total Revenue" 
          value={`₹${(metrics.totalRevenue || 0).toLocaleString('en-IN')}`} 
          subtext="vs last month" 
          trend="+22%" 
          icon={IndianRupee} 
          loading={loading}
        />
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Revenue Analytics - Span 2 cols */}
        <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100 lg:col-span-2">
          <div className="flex justify-between items-center mb-6">
            <div>
              <h3 className="text-lg font-bold text-slate-800">Revenue Overview</h3>
              <p className="text-sm text-slate-500">Monthly subscription revenue</p>
            </div>
          </div>
          
          <div className="h-80 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={revenueData.length > 0 ? revenueData : MOCK_REVENUE_DATA} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#f59e0b" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#f59e0b" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis 
                  dataKey="name" 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{ fill: '#64748b', fontSize: 12 }} 
                  dy={10} 
                />
                <YAxis 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{ fill: '#64748b', fontSize: 12 }} 
                  tickFormatter={(val) => `₹${val >= 1000 ? (val/1000).toFixed(1) + 'k' : val}`}
                />
                <Tooltip 
                  contentStyle={{ borderRadius: '0.75rem', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                  formatter={(value) => [`₹${value.toLocaleString('en-IN')}`, 'Revenue']}
                />
                <Area 
                  type="monotone" 
                  dataKey="revenue" 
                  stroke="#f59e0b" 
                  strokeWidth={3}
                  fillOpacity={1} 
                  fill="url(#colorRevenue)" 
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Company Target Growth - Span 1 col */}
        <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100">
          <div className="mb-6">
            <h3 className="text-lg font-bold text-slate-800">Growth Target</h3>
            <p className="text-sm text-slate-500">New company signups</p>
          </div>
          
          <div className="h-80 w-full flex flex-col">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={growthData.length > 0 ? growthData : MOCK_GROWTH_DATA} margin={{ top: 10, right: 0, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: '#64748b', fontSize: 12 }} dy={10} />
                <YAxis axisLine={false} tickLine={false} tick={{ fill: '#64748b', fontSize: 12 }} />
                <Tooltip 
                  cursor={{ fill: '#f8fafc' }}
                  contentStyle={{ borderRadius: '0.75rem', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                />
                <Bar dataKey="companies" fill="#0f172a" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

      </div>
    </div>
  );
};

export default Dashboard;
