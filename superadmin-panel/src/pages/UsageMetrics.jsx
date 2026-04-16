import React, { useState, useEffect } from 'react';
import { 
  LineChart, 
  Line, 
  BarChart,
  Bar,
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  Cell
} from 'recharts';
import { Users, Activity, MousePointer2, UserCheck } from 'lucide-react';
import api from '../services/api';
import AnalyticsHeader from '../components/AnalyticsHeader';
import ChartCard from '../components/ChartCard';

const UsageMetrics = () => {
  const [dauData, setDauData] = useState([]);
  const [usageData, setUsageData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [metrics, setMetrics] = useState({
    dau: 0,
    mau: 0
  });

  const fetchData = async () => {
    try {
      setLoading(true);
      setError('');
      
      const [dauRes, usageRes] = await Promise.all([
        api.get('/metrics/daily-active-users'),
        api.get('/metrics/feature-usage')
      ]);

      const dauPayload = dauRes.data.responseData || dauRes.data;
      if (Array.isArray(dauPayload)) {
        setDauData(dauPayload.map(item => ({
          date: new Date(item.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
          users: item.users || 0
        })));
        
        // Latest DAU
        if (dauPayload.length > 0) {
          setMetrics(prev => ({ 
            ...prev, 
            dau: dauPayload[dauPayload.length - 1].users || 0,
            mau: dauPayload.reduce((acc, curr) => acc + (curr.users || 0), 0) // rough estimation for MAU in this context
          }));
        }
      }

      const usagePayload = usageRes.data.responseData || usageRes.data;
      if (Array.isArray(usagePayload)) {
        setUsageData(usagePayload.slice(0, 8)); // Top 8 features
      }

    } catch (err) {
      console.error('Failed to fetch usage metrics:', err);
      setError('System logs are temporarily unavailable. Usage telemetry offline.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const FEATURE_COLORS = ['#f59e0b', '#0f172a', '#64748b', '#94a3b8', '#cbd5e1', '#e2e8f0'];

  const StatBox = ({ label, value, icon: Icon, sub }) => (
    <div className="bg-white rounded-2xl p-6 border border-slate-100 shadow-sm flex items-center space-x-5">
      <div className="w-14 h-14 bg-amber-50 rounded-2xl flex items-center justify-center text-amber-600">
        <Icon className="w-8 h-8" />
      </div>
      <div>
        <p className="text-sm font-bold text-slate-500 uppercase tracking-widest leading-none">{label}</p>
        <h3 className="text-3xl font-black text-slate-800 mt-2">{value}</h3>
        <p className="text-xs text-emerald-600 font-bold flex items-center mt-1">
          <Activity className="w-3 h-3 mr-1" /> {sub}
        </p>
      </div>
    </div>
  );

  return (
    <div className="animate-fade-in">
      <AnalyticsHeader 
        title="Usage Metrics" 
        description="Tracking user engagement, active sessions, and feature adoption across the ecosystem."
        onRefresh={fetchData}
        loading={loading}
      />

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
        <StatBox 
          label="Daily Active Users" 
          value={metrics.dau} 
          icon={Users} 
          sub="Live unique logins today"
        />
        <StatBox 
          label="Estimated MAU" 
          value={metrics.mau} 
          icon={UserCheck} 
          sub="Monthly engagement total"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        
        {/* Engagement Trend */}
        <ChartCard 
          title="User Engagement Trend" 
          description="Unique daily active users (DAU) over the last 30 days"
          loading={loading}
          error={error}
        >
          <div className="h-[350px] w-full pt-4">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={dauData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="date" axisLine={false} tickLine={false} tick={{ fill: '#64748b', fontSize: 10 }} />
                <YAxis axisLine={false} tickLine={false} tick={{ fill: '#64748b', fontSize: 12 }} />
                <Tooltip contentStyle={{ borderRadius: '1rem', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }} />
                <Line 
                  type="stepAfter" 
                  dataKey="users" 
                  stroke="#f59e0b" 
                  strokeWidth={3} 
                  dot={{ fill: '#f59e0b', strokeWidth: 2, r: 4, stroke: '#fff' }}
                  activeDot={{ r: 6, strokeWidth: 0 }}
                  animationDuration={2000}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </ChartCard>

        {/* Feature Adoption */}
        <ChartCard 
          title="Feature Adoption" 
          description="Most frequently used modules across all companies"
          loading={loading}
          error={error}
        >
          <div className="h-[350px] w-full pt-4">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={usageData} layout="vertical" margin={{ left: 20 }}>
                <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#f1f5f9" />
                <XAxis type="number" hide />
                <YAxis 
                  dataKey="feature" 
                  type="category" 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{ fill: '#64748b', fontSize: 12, fontWeight: 'bold' }} 
                  width={100}
                />
                <Tooltip cursor={{ fill: '#f8fafc' }} />
                <Bar dataKey="count" radius={[0, 4, 4, 0]} animationDuration={2000}>
                  {usageData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={FEATURE_COLORS[index % FEATURE_COLORS.length]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </ChartCard>

      </div>
    </div>
  );
};

export default UsageMetrics;
