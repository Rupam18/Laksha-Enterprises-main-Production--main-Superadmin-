import React, { useState, useEffect } from 'react';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend
} from 'recharts';
import { Users, UserPlus, Building2, TrendingUp } from 'lucide-react';
import api from '../services/api';
import AnalyticsHeader from '../components/AnalyticsHeader';
import ChartCard from '../components/ChartCard';

const GrowthAnalytics = () => {
  const [growthData, setGrowthData] = useState([]);
  const [distributionData, setDistributionData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchData = async () => {
    try {
      setLoading(true);
      setError('');
      
      const [growthRes, distRes] = await Promise.all([
        api.get('/metrics/company-growth'),
        api.get('/metrics/status-distribution')
      ]);

      const growthPayload = growthRes.data.responseData || growthRes.data;
      if (Array.isArray(growthPayload)) {
        setGrowthData(growthPayload.map((item, idx) => ({
          name: `Week ${idx + 1}`,
          signups: item.count || 0
        })));
      }

      const distPayload = distRes.data.responseData || distRes.data;
      if (distPayload) {
        const formattedDist = Object.keys(distPayload).map(key => ({
          name: key,
          value: distPayload[key]
        }));
        setDistributionData(formattedDist);
      }

    } catch (err) {
      console.error('Failed to fetch growth analytics:', err);
      setError('Connection failure. Statistics engine is currently unreachable.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const PIE_COLORS = ['#f59e0b', '#0f172a'];

  const StatItem = ({ label, value, icon: Icon, color }) => (
    <div className="flex items-center space-x-4 p-4 bg-slate-50 rounded-xl">
      <div className={`p-2 rounded-lg ${color}`}>
        <Icon className="w-5 h-5" />
      </div>
      <div>
        <p className="text-xs font-bold text-slate-500 uppercase tracking-widest">{label}</p>
        <p className="text-xl font-black text-slate-800">{value}</p>
      </div>
    </div>
  );

  return (
    <div className="animate-fade-in">
      <AnalyticsHeader 
        title="Growth Analytics" 
        description="Monitoring company expansion, signup velocity, and business health."
        onRefresh={fetchData}
        loading={loading}
      />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Weekly Signups - Span 2 */}
        <ChartCard 
          title="New Company Signups" 
          description="Number of new companies joining the platform per week"
          className="lg:col-span-2"
          loading={loading}
          error={error}
        >
          <div className="h-[400px] w-full pt-4">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={growthData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis 
                  dataKey="name" 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{ fill: '#64748b', fontSize: 12, fontWeight: 600 }} 
                  dy={10} 
                />
                <YAxis 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{ fill: '#64748b', fontSize: 12, fontWeight: 600 }} 
                />
                <Tooltip 
                  cursor={{ fill: '#f8fafc' }}
                  contentStyle={{ borderRadius: '1rem', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                />
                <Bar 
                  dataKey="signups" 
                  fill="#0f172a" 
                  radius={[6, 6, 0, 0]} 
                  barSize={40}
                  animationDuration={1500}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </ChartCard>

        {/* Status Distribution - Span 1 */}
        <ChartCard 
          title="Business Health" 
          description="Active vs Inactive companies ratio"
          loading={loading}
          error={error}
        >
          <div className="h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={distributionData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={80}
                  paddingAngle={5}
                  dataKey="value"
                  animationDuration={1500}
                >
                  {distributionData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={PIE_COLORS[index % PIE_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </div>
          
          <div className="space-y-3 mt-4">
            {distributionData.map((item, idx) => (
              <StatItem 
                key={item.name}
                label={`${item.name} Companies`}
                value={item.value}
                icon={item.name === 'Active' ? Building2 : Users}
                color={item.name === 'Active' ? 'bg-amber-100 text-amber-600' : 'bg-slate-200 text-slate-600'}
              />
            ))}
          </div>
        </ChartCard>

      </div>
    </div>
  );
};

export default GrowthAnalytics;
