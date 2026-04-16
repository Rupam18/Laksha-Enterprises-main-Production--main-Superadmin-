import React, { useState, useEffect, useCallback } from 'react';
import {
  PieChart, Pie, Cell, Tooltip, Legend, ResponsiveContainer,
  BarChart, Bar, XAxis, YAxis, CartesianGrid,
} from 'recharts';
import { Wallet, AlertCircle, TrendingDown, RefreshCw, Download } from 'lucide-react';
import { motion } from 'framer-motion';
import api from '../services/api';
import ChartCard from '../components/ChartCard';

const fmt = (v) => `₹${Number(v || 0).toLocaleString('en-IN')}`;

const COLORS = ['#f59e0b', '#601e00', '#fbbf24', '#92400e', '#fcd34d', '#78350f', '#d97706', '#451a03'];

const RANGES = [
  { label: '7 Days', value: '7d' },
  { label: '30 Days', value: '30d' },
  { label: '6 Months', value: '6m' },
  { label: '1 Year', value: '1y' },
];

const CustomPieTooltip = ({ active, payload }) => {
  if (!active || !payload?.length) return null;
  return (
    <div style={{ borderRadius: '1rem', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)', padding: '12px', background: '#fff' }}>
      <p className="text-xs font-bold text-slate-700">{payload[0]?.name}</p>
      <p className="text-sm font-black text-amber-600">{fmt(payload[0]?.value)}</p>
    </div>
  );
};

const CustomBarTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div style={{ borderRadius: '1rem', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)', padding: '12px', background: '#fff' }}>
      <p className="text-xs text-slate-500 mb-1">{label}</p>
      <p className="text-sm font-bold text-amber-600">{fmt(payload[0]?.value)}</p>
    </div>
  );
};

const StatCard = ({ title, value, icon: Icon, subtext, highlight }) => (
  <div className={`bg-white rounded-2xl p-6 shadow-sm border ${highlight ? 'border-rose-200 bg-rose-50' : 'border-slate-100'}`}>
    <div className="flex justify-between items-start mb-4">
      <div className={`p-3 rounded-xl ${highlight ? 'bg-rose-100 text-rose-500' : 'bg-slate-50 text-slate-400'}`}>
        <Icon className="w-6 h-6" />
      </div>
    </div>
    <p className="text-sm font-bold text-slate-500 uppercase tracking-widest">{title}</p>
    <h3 className={`text-2xl font-black mt-1 ${highlight ? 'text-rose-700' : 'text-slate-900'}`}>{value}</h3>
    {subtext && <p className="text-xs text-slate-400 mt-2 font-medium">{subtext}</p>}
  </div>
);

const ExpensesTracking = () => {
  const [range, setRange] = useState('30d');
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchData = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await api.get('/financials/expenses', { params: { range } });
      const payload = res.data?.responseData ?? res.data;
      setData(payload);
    } catch (err) {
      console.error(err);
      setError('Could not load expense data. Please check the backend connection.');
    } finally {
      setLoading(false);
    }
  }, [range]);

  useEffect(() => { fetchData(); }, [fetchData]);

  const categories = data || [];
  const totalExpenses = categories.reduce((acc, curr) => acc + (Number(curr.total) || 0), 0);
  const highestCategory = categories.length > 0
    ? categories.reduce((a, b) => (a.total > b.total ? a : b))
    : null;

  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="animate-fade-in">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between mb-8 gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">Expenses Tracking</h1>
          <p className="text-slate-500 mt-1 font-medium">Category-wise expense breakdown across all companies.</p>
        </div>
        <div className="flex items-center space-x-3">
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
        <StatCard title="Total Expenses" value={fmt(totalExpenses)} icon={Wallet} highlight subtext="All categories combined" />
        <StatCard title="Highest Category" value={highestCategory?.category || '—'} icon={AlertCircle} subtext={highestCategory ? fmt(highestCategory.total) : 'No data'} />
        <StatCard title="Categories Tracked" value={categories.length} icon={TrendingDown} subtext="Distinct expense types" />
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        {/* Pie Chart */}
        <ChartCard title="Category Distribution" description="Expense share by category" loading={loading} error={error}>
          <div className="h-[320px] w-full pt-2">
            {categories.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={categories} dataKey="total" nameKey="category" cx="50%" cy="50%" outerRadius={110} innerRadius={55} paddingAngle={3} animationDuration={1200}>
                    {categories.map((_, i) => (
                      <Cell key={i} fill={COLORS[i % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip content={<CustomPieTooltip />} />
                  <Legend formatter={(v) => <span className="text-xs font-semibold text-slate-600">{v}</span>} iconType="circle" iconSize={8} />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center text-slate-400 font-medium">No expense data for this period</div>
            )}
          </div>
        </ChartCard>

        {/* Bar Chart */}
        <ChartCard title="Category Comparison" description="Side-by-side expense amounts (₹)" loading={loading} error={error}>
          <div className="h-[320px] w-full pt-2">
            {categories.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={categories} margin={{ top: 5, right: 10, left: 0, bottom: 40 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                  <XAxis dataKey="category" axisLine={false} tickLine={false} tick={{ fill: '#64748b', fontSize: 11, fontWeight: 600 }} angle={-30} textAnchor="end" interval={0} dy={10} />
                  <YAxis axisLine={false} tickLine={false} tick={{ fill: '#64748b', fontSize: 11, fontWeight: 600 }} tickFormatter={v => `₹${v >= 1000 ? (v / 1000).toFixed(0) + 'k' : v}`} />
                  <Tooltip content={<CustomBarTooltip />} />
                  <Bar dataKey="total" radius={[6, 6, 0, 0]} animationDuration={1200}>
                    {categories.map((_, i) => (
                      <Cell key={i} fill={COLORS[i % COLORS.length]} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center text-slate-400 font-medium">No expense data for this period</div>
            )}
          </div>
        </ChartCard>
      </div>

      {/* Category Table */}
      {categories.length > 0 && !loading && (
        <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100">
          <h3 className="text-xl font-bold text-slate-800 mb-5">Expense Breakdown</h3>
          <div className="space-y-3">
            {[...categories].sort((a, b) => b.total - a.total).map((c, i) => {
              const max = categories[0]?.total || 1;
              const pct = Math.round((c.total / (totalExpenses || 1)) * 100);
              return (
                <div key={c.category || i} className="flex items-center gap-4">
                  <div className="w-3 h-3 rounded-full flex-shrink-0" style={{ background: COLORS[i % COLORS.length] }} />
                  <div className="flex-1 min-w-0">
                    <div className="flex justify-between items-center mb-1">
                      <span className="text-sm font-bold text-slate-700 truncate">{c.category}</span>
                      <div className="flex items-center gap-3 ml-3 flex-shrink-0">
                        <span className="text-xs font-bold text-slate-400">{pct}%</span>
                        <span className="text-sm font-black text-slate-900">{fmt(c.total)}</span>
                      </div>
                    </div>
                    <div className="h-1.5 bg-slate-100 rounded-full overflow-hidden">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${pct}%` }}
                        transition={{ duration: 0.7, delay: i * 0.05 }}
                        className="h-full rounded-full"
                        style={{ background: COLORS[i % COLORS.length] }}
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

export default ExpensesTracking;
