import React, { useState, useEffect, useCallback } from 'react';
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
} from 'recharts';
import { ShoppingCart, Award, TrendingUp, TrendingDown, RefreshCw, Download, Calendar } from 'lucide-react';
import { motion } from 'framer-motion';
import api from '../services/api';
import ChartCard from '../components/ChartCard';

const fmt = (v) => `₹${Number(v || 0).toLocaleString('en-IN')}`;

const RANGES = [
  { label: '7 Days', value: '7d' },
  { label: '30 Days', value: '30d' },
  { label: '6 Months', value: '6m' },
  { label: '1 Year', value: '1y' },
];

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div style={{ borderRadius: '1rem', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)', padding: '12px', background: '#fff' }}>
      <p className="text-xs text-slate-500 mb-1">{label}</p>
      <p className="text-sm font-bold text-amber-600">{fmt(payload[0]?.value)}</p>
    </div>
  );
};

const StatCard = ({ title, value, icon: Icon, trend, subtext }) => (
  <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100">
    <div className="flex justify-between items-start mb-4">
      <div className="p-3 bg-slate-50 rounded-xl text-slate-400">
        <Icon className="w-6 h-6" />
      </div>
      {trend !== undefined && (
        <div className={`flex items-center space-x-1 px-2 py-1 rounded-lg text-xs font-bold ${trend >= 0 ? 'bg-emerald-50 text-emerald-600' : 'bg-rose-50 text-rose-600'}`}>
          {trend >= 0 ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
          <span>{Math.abs(trend).toFixed(1)}%</span>
        </div>
      )}
    </div>
    <p className="text-sm font-bold text-slate-500 uppercase tracking-widest">{title}</p>
    <h3 className="text-2xl font-black text-slate-900 mt-1">{value}</h3>
    {subtext && <p className="text-xs text-slate-400 mt-2 font-medium">{subtext}</p>}
  </div>
);

const SalesOverview = () => {
  const [range, setRange] = useState('30d');
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchData = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await api.get('/financials/sales', { params: { range } });
      const payload = res.data?.responseData ?? res.data;
      setData(payload);
    } catch (err) {
      console.error(err);
      setError('Could not load sales data. Please check the backend connection.');
    } finally {
      setLoading(false);
    }
  }, [range]);

  useEffect(() => { fetchData(); }, [fetchData]);

  const chartData = data || [];
  const totalSales = chartData.reduce((acc, curr) => acc + (Number(curr.total_sales) || 0), 0);
  const totalCount = chartData.length;
  const salesGrowth = undefined; // Calculate growth if needed
  const topCompanies = []; // Backend currently doesn't provide this in financial sales

  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="animate-fade-in">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between mb-8 gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">Sales Overview</h1>
          <p className="text-slate-500 mt-1 font-medium">Daily sales trend across all companies on the platform.</p>
        </div>
        <div className="flex items-center space-x-3">
          {/* Range Filter */}
          <div className="flex items-center bg-white border border-slate-200 rounded-xl px-1 py-1 shadow-sm gap-1">
            {RANGES.map(r => (
              <button
                key={r.value}
                onClick={() => setRange(r.value)}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${range === r.value ? 'bg-amber-500 text-white shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
              >
                {r.label}
              </button>
            ))}
          </div>
          <button onClick={fetchData} disabled={loading} className="p-2.5 bg-white border border-slate-200 rounded-xl shadow-sm text-slate-600 hover:text-amber-600 hover:border-amber-200 transition-all">
            <RefreshCw className={`w-5 h-5 ${loading ? 'animate-spin' : ''}`} />
          </button>
          <button className="flex items-center space-x-2 px-5 py-2.5 bg-slate-900 text-white rounded-xl font-bold text-sm shadow-xl shadow-slate-900/20 hover:bg-slate-800 transition-all">
            <Download className="w-4 h-4" />
            <span>Export</span>
          </button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <StatCard title="Total Sales Revenue" value={fmt(totalSales)} icon={ShoppingCart} trend={salesGrowth} subtext="Across all companies" />
        <StatCard title="Total Orders" value={totalCount.toLocaleString('en-IN')} icon={Award} subtext="Completed transactions" />
        <StatCard title="Avg. Order Value" value={totalCount > 0 ? fmt(Math.round(totalSales / totalCount)) : '₹0'} icon={TrendingUp} subtext="Revenue per order" />
      </div>

      {/* Area Chart */}
      <ChartCard
        title="Daily Sales Trend"
        description="Total sales amount per day (₹)"
        loading={loading}
        error={error}
        className="mb-8"
      >
        <div className="h-[380px] w-full pt-4">
          {chartData.length > 0 ? (
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                <defs>
                  <linearGradient id="salesGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#f59e0b" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#f59e0b" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="date" axisLine={false} tickLine={false} tick={{ fill: '#64748b', fontSize: 12, fontWeight: 600 }} dy={10} />
                <YAxis axisLine={false} tickLine={false} tick={{ fill: '#64748b', fontSize: 12, fontWeight: 600 }} tickFormatter={v => `₹${v >= 1000 ? (v / 1000).toFixed(0) + 'k' : v}`} />
                <Tooltip content={<CustomTooltip />} />
                <Area type="monotone" dataKey="total_sales" stroke="#f59e0b" strokeWidth={3} fillOpacity={1} fill="url(#salesGrad)" dot={false} activeDot={{ r: 6, fill: '#f59e0b', stroke: '#fff', strokeWidth: 2 }} animationDuration={1200} />
              </AreaChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-full flex items-center justify-center text-slate-400 font-medium">No sales data for this period</div>
          )}
        </div>
      </ChartCard>

      {/* Top Companies */}
      {topCompanies.length > 0 && (
        <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100">
          <div className="flex items-center gap-2 mb-6">
            <Award className="w-5 h-5 text-amber-500" />
            <h3 className="text-xl font-bold text-slate-800">Top 5 Companies by Sales</h3>
          </div>
          <div className="space-y-4">
            {topCompanies.slice(0, 5).map((c, i) => {
              const max = topCompanies[0]?.totalSales || 1;
              const pct = Math.round((c.totalSales / max) * 100);
              return (
                <div key={c.companyName || i} className="flex items-center gap-4">
                  <span className="text-sm font-black text-slate-300 w-5 text-center">{i + 1}</span>
                  <div className="flex-1 min-w-0">
                    <div className="flex justify-between items-center mb-1.5">
                      <span className="text-sm font-bold text-slate-700 truncate">{c.companyName}</span>
                      <span className="text-sm font-black text-slate-900 ml-3 flex-shrink-0">{fmt(c.totalSales)}</span>
                    </div>
                    <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${pct}%` }}
                        transition={{ duration: 0.8, delay: i * 0.1 }}
                        className="h-full bg-gradient-to-r from-amber-400 to-amber-500 rounded-full"
                      />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </motion.div>
  );
};

export default SalesOverview;
