import React, { useState, useEffect } from 'react';
import { 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer 
} from 'recharts';
import { IndianRupee, TrendingUp, TrendingDown, Target } from 'lucide-react';
import api from '../services/api';
import AnalyticsHeader from '../components/AnalyticsHeader';
import ChartCard from '../components/ChartCard';

const RevenueAnalytics = () => {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [summary, setSummary] = useState({
    total: 0,
    avg: 0,
    growth: 0
  });

  const fetchData = async () => {
    try {
      setLoading(true);
      setError('');
      const response = await api.get('/metrics/revenue-monthly');
      
      const payload = response.data.responseData || response.data;
      if (Array.isArray(payload)) {
        setData(payload);
        
        // Calculate Summary
        const total = payload.reduce((acc, curr) => acc + (curr.revenue || 0), 0);
        const avg = total / (payload.length || 1);
        
        // Simple growth calculation (last vs second last)
        let growth = 0;
        if (payload.length >= 2) {
          const last = payload[payload.length - 1].revenue || 0;
          const prev = payload[payload.length - 2].revenue || 0;
          growth = prev > 0 ? ((last - prev) / prev) * 100 : 0;
        }
        
        setSummary({ total, avg, growth });
      }
    } catch (err) {
      console.error('Failed to fetch revenue analytics:', err);
      setError('Database connection error. Could not retrieve financial records.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const StatCard = ({ title, value, icon: Icon, trend, subtext }) => (
    <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100">
      <div className="flex justify-between items-start mb-4">
        <div className="p-3 bg-slate-50 rounded-xl text-slate-400">
          <Icon className="w-6 h-6" />
        </div>
        {trend && (
          <div className={`flex items-center space-x-1 px-2 py-1 rounded-lg text-xs font-bold ${trend > 0 ? 'bg-emerald-50 text-emerald-600' : 'bg-rose-50 text-rose-600'}`}>
            {trend > 0 ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
            <span>{Math.abs(trend).toFixed(1)}%</span>
          </div>
        )}
      </div>
      <p className="text-sm font-bold text-slate-500 uppercase tracking-widest">{title}</p>
      <h3 className="text-2xl font-black text-slate-900 mt-1">{value}</h3>
      <p className="text-xs text-slate-400 mt-2 font-medium">{subtext}</p>
    </div>
  );

  return (
    <div className="animate-fade-in">
      <AnalyticsHeader 
        title="Revenue Analytics" 
        description="Detailed breakdown of platform subscription earnings and growth trends."
        onRefresh={fetchData}
        loading={loading}
      />

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <StatCard 
          title="Total Platform Revenue" 
          value={`₹${summary.total.toLocaleString('en-IN')}`}
          icon={IndianRupee}
          subtext="Cumulative gross revenue"
        />
        <StatCard 
          title="Avg. Monthly Revenue" 
          value={`₹${summary.avg.toLocaleString('en-IN')}`}
          icon={Target}
          subtext="Based on last 6 months"
        />
        <StatCard 
          title="Revenue Growth" 
          value={`${summary.growth > 0 ? '+' : ''}${summary.growth.toFixed(1)}%`}
          icon={TrendingUp}
          trend={summary.growth}
          subtext="Month-over-month change"
        />
      </div>

      <ChartCard 
        title="Revenue Growth Curve" 
        description="Historical view of monthly subscription revenue (₹)"
        loading={loading}
        error={error}
      >
        <div className="h-[400px] w-full pt-4">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={data} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
              <defs>
                <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#f59e0b" stopOpacity={0.3}/>
                  <stop offset="95%" stopColor="#f59e0b" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
              <XAxis 
                dataKey="month" 
                axisLine={false} 
                tickLine={false} 
                tick={{ fill: '#64748b', fontSize: 12, fontWeight: 600 }} 
                dy={10} 
              />
              <YAxis 
                axisLine={false} 
                tickLine={false} 
                tick={{ fill: '#64748b', fontSize: 12, fontWeight: 600 }} 
                tickFormatter={(val) => `₹${val >= 1000 ? (val/1000).toFixed(0) + 'k' : val}`}
              />
              <Tooltip 
                contentStyle={{ borderRadius: '1rem', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)', padding: '12px' }}
                itemStyle={{ color: '#f59e0b', fontWeight: 'bold' }}
                formatter={(value) => [`₹${value.toLocaleString('en-IN')}`, 'Revenue']}
              />
              <Area 
                type="monotone" 
                dataKey="revenue" 
                stroke="#f59e0b" 
                strokeWidth={4}
                fillOpacity={1} 
                fill="url(#colorRevenue)" 
                animationDuration={1500}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </ChartCard>
    </div>
  );
};

export default RevenueAnalytics;
