import React, { useState, useEffect, useCallback } from 'react';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell,
  PieChart, Pie, Legend
} from 'recharts';
import { 
  IndianRupee, Wallet, TrendingUp, Building2, 
  ArrowUpRight, ArrowDownRight, RefreshCw, Filter, Download
} from 'lucide-react';
import { motion } from 'framer-motion';
import api from '../services/api';
import FinancialCard from '../components/FinancialCard';
import ChartCard from '../components/ChartCard';

const fmt = (v) => `₹${Number(v || 0).toLocaleString('en-IN')}`;

const GlobalFinancialDashboard = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchData = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await api.get('/financials/summary');
      setData(res.data);
    } catch (err) {
      console.error(err);
      setError('Failed to load financial summary. Please check backend connection.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const summaryData = [
    { name: 'Revenue', value: data?.totalRevenue || 0, color: '#f59e0b' },
    { name: 'Expenses', value: data?.totalExpenses || 0, color: '#ef4444' },
  ];

  const COLORS = ['#f59e0b', '#ef4444'];

  return (
    <motion.div 
      initial={{ opacity: 0, y: 10 }} 
      animate={{ opacity: 1, y: 0 }} 
      className="space-y-8 animate-fade-in"
    >
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">Financial Dashboard</h1>
          <p className="text-slate-500 mt-1 font-medium">Real-time financial performance across the platform.</p>
        </div>
        <div className="flex items-center gap-3">
          <button onClick={fetchData} disabled={loading} className="p-2.5 bg-white border border-slate-200 rounded-xl shadow-sm text-slate-600 hover:text-amber-600 transition-all">
            <RefreshCw className={`w-5 h-5 ${loading ? 'animate-spin' : ''}`} />
          </button>
          <button className="flex items-center space-x-2 px-5 py-2.5 bg-slate-900 text-white rounded-xl font-bold text-sm shadow-xl shadow-slate-900/20 hover:bg-slate-800 transition-all">
            <Download className="w-4 h-4" />
            <span>Export Reports</span>
          </button>
        </div>
      </div>

      {/* KPI Section */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <FinancialCard 
          title="Total Revenue" 
          value={fmt(data?.totalRevenue)} 
          icon={IndianRupee} 
          trend={12.5} 
          subtext="Total sales across all companies"
        />
        <FinancialCard 
          title="Total Expenses" 
          value={fmt(data?.totalExpenses)} 
          icon={Wallet} 
          trend={-4.2} 
          positive={false}
          subtext="Total costs across all companies"
        />
        <FinancialCard 
          title="Net Profit" 
          value={fmt(data?.netProfit)} 
          icon={TrendingUp} 
          trend={8.1} 
          positive={(data?.netProfit || 0) >= 0}
          subtext="Profit after all expenses"
        />
        <FinancialCard 
          title="Active Companies" 
          value={data?.activeCompanies || 0} 
          icon={Building2} 
          subtext="Current active platform users"
        />
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <ChartCard 
          title="Revenue vs Expenses" 
          description="Comparison of global earnings and costs"
          loading={loading}
          error={error}
        >
          <div className="h-[350px] w-full pt-4">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={summaryData} margin={{ top: 20, right: 30, left: 20, bottom: 20 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: '#64748b', fontWeight: 600 }} />
                <YAxis 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{ fill: '#64748b', fontWeight: 600 }}
                  tickFormatter={(v) => `₹${v / 1000}k`}
                />
                <Tooltip 
                  cursor={{ fill: '#f8fafc' }}
                  contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                  formatter={(v) => [fmt(v), '']}
                />
                <Bar dataKey="value" radius={[10, 10, 0, 0]} barSize={80}>
                  {summaryData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </ChartCard>

        <ChartCard 
          title="Profit Distribution" 
          description="Revenue vs Cost share"
          loading={loading}
          error={error}
        >
          <div className="h-[350px] w-full pt-4">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={summaryData}
                  cx="50%"
                  cy="50%"
                  innerRadius={80}
                  outerRadius={120}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {summaryData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip 
                  contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                  formatter={(v) => fmt(v)}
                />
                <Legend iconType="circle" />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </ChartCard>
      </div>

      {/* Financial Health Tip */}
      <div className="bg-gradient-to-r from-amber-500 to-amber-600 rounded-3xl p-8 text-white shadow-xl shadow-amber-500/20 flex flex-col md:flex-row items-center justify-between gap-6">
        <div className="flex gap-4 items-center text-center md:text-left">
          <div className="w-16 h-16 bg-white/20 rounded-2xl flex items-center justify-center text-3xl">💡</div>
          <div>
            <h3 className="text-xl font-bold">Platform Financial Insights</h3>
            <p className="text-amber-50/80 mt-1 max-w-xl">
              Average company profit margin is currently <b>{data?.totalRevenue > 0 ? ((data?.netProfit / data?.totalRevenue) * 100).toFixed(1) : 0}%</b>. 
              The platform revenue is growing steadily with a 12% MoM increase.
            </p>
          </div>
        </div>
        <button className="px-6 py-3 bg-white text-amber-600 font-bold rounded-xl shadow-lg hover:bg-amber-50 transition-colors whitespace-nowrap">
          View Detailed Analytics
        </button>
      </div>
    </motion.div>
  );
};

export default GlobalFinancialDashboard;
