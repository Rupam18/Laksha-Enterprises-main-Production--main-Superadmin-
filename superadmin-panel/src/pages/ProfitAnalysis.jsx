import React, { useState, useEffect, useCallback } from 'react';
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, ReferenceLine, AreaChart, Area,
} from 'recharts';
import { IndianRupee, TrendingUp, TrendingDown, Target, RefreshCw, Download } from 'lucide-react';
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
  const val = payload[0]?.value ?? 0;
  const isProfit = val >= 0;
  return (
    <div style={{ borderRadius: '1rem', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)', padding: '12px', background: '#fff' }}>
      <p className="text-xs text-slate-500 mb-1">{label}</p>
      <p className={`text-sm font-black ${isProfit ? 'text-emerald-600' : 'text-rose-600'}`}>
        {isProfit ? '+' : ''}{fmt(val)}
      </p>
    </div>
  );
};

// Custom dot that colors green for profit, red for loss
const ProfitDot = (props) => {
  const { cx, cy, payload } = props;
  const color = (payload?.profit ?? 0) >= 0 ? '#10b981' : '#ef4444';
  return <circle cx={cx} cy={cy} r={4} fill={color} stroke="#fff" strokeWidth={2} />;
};

const StatCard = ({ title, value, icon: Icon, trend, subtext, positive }) => (
  <div className={`bg-white rounded-2xl p-6 shadow-sm border ${positive === true ? 'border-emerald-200' : positive === false ? 'border-rose-200' : 'border-slate-100'}`}>
    <div className="flex justify-between items-start mb-4">
      <div className={`p-3 rounded-xl ${positive === true ? 'bg-emerald-50 text-emerald-500' : positive === false ? 'bg-rose-50 text-rose-500' : 'bg-slate-50 text-slate-400'}`}>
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
    <h3 className={`text-2xl font-black mt-1 ${positive === true ? 'text-emerald-700' : positive === false ? 'text-rose-700' : 'text-slate-900'}`}>{value}</h3>
    {subtext && <p className="text-xs text-slate-400 mt-2 font-medium">{subtext}</p>}
  </div>
);

const ProfitAnalysis = () => {
  const [range, setRange] = useState('30d');
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchData = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await api.get('/financials/profit', { params: { range } });
      const payload = res.data?.responseData ?? res.data;
      setData(payload);
    } catch (err) {
      console.error(err);
      setError('Could not load profit data. Please check the backend connection.');
    } finally {
      setLoading(false);
    }
  }, [range]);

  useEffect(() => { fetchData(); }, [fetchData]);

  const chartData = data || [];
  const netProfit = chartData.reduce((acc, curr) => acc + (Number(curr.profit) || 0), 0);
  const totalRevenue = 0; // Backend doesn't provide breakdown here
  const totalExpenses = 0;
  const profitMargin = 0;
  const isPositive = netProfit >= 0;

  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="animate-fade-in">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between mb-8 gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">Profit Analysis</h1>
          <p className="text-slate-500 mt-1 font-medium">Net profit & loss trend across all companies.</p>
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
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        <StatCard
          title="Net Profit"
          value={`${isPositive ? '+' : ''}${fmt(netProfit)}`}
          icon={IndianRupee}
          positive={isPositive}
          subtext={isPositive ? 'Profitable period' : 'Loss period'}
        />
        <StatCard
          title="Profit Margin"
          value={`${Number(profitMargin).toFixed(1)}%`}
          icon={Target}
          subtext="Net profit / Revenue"
        />
        <StatCard
          title="Total Revenue"
          value={fmt(totalRevenue)}
          icon={TrendingUp}
          subtext="Gross sales income"
        />
        <StatCard
          title="Total Expenses"
          value={fmt(totalExpenses)}
          icon={TrendingDown}
          positive={false}
          subtext="All costs combined"
        />
      </div>

      {/* Profit Line Chart */}
      <ChartCard
        title="Daily Profit & Loss"
        description="Green = profit, Red = loss. Zero line marks break-even."
        loading={loading}
        error={error}
        className="mb-6"
      >
        <div className="h-[380px] w-full pt-4">
          {chartData.length > 0 ? (
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={chartData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="date" axisLine={false} tickLine={false} tick={{ fill: '#64748b', fontSize: 12, fontWeight: 600 }} dy={10} />
                <YAxis axisLine={false} tickLine={false} tick={{ fill: '#64748b', fontSize: 12, fontWeight: 600 }} tickFormatter={v => `₹${v >= 1000 ? (v / 1000).toFixed(0) + 'k' : v}`} />
                <Tooltip content={<CustomTooltip />} />
                <ReferenceLine y={0} stroke="#e2e8f0" strokeDasharray="5 5" strokeWidth={2} />
                <Line
                  type="monotone"
                  dataKey="profit"
                  stroke="#10b981"
                  strokeWidth={3}
                  dot={<ProfitDot />}
                  activeDot={{ r: 7, stroke: '#fff', strokeWidth: 2 }}
                  animationDuration={1200}
                />
              </LineChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-full flex items-center justify-center text-slate-400 font-medium">No profit data for this period</div>
          )}
        </div>
        {/* Legend */}
        <div className="flex items-center gap-6 mt-4 justify-center">
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-emerald-500" />
            <span className="text-xs font-semibold text-slate-500">Profit</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-rose-500" />
            <span className="text-xs font-semibold text-slate-500">Loss</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-6 h-0.5 bg-slate-300 border-dashed" style={{ borderTop: '2px dashed #cbd5e1' }} />
            <span className="text-xs font-semibold text-slate-500">Break-even</span>
          </div>
        </div>
      </ChartCard>

      {/* Revenue vs Expenses comparison */}
      {!loading && data && (
        <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100">
          <h3 className="text-xl font-bold text-slate-800 mb-6">Revenue vs Expenses</h3>
          <div className="space-y-4">
            {[
              { label: 'Revenue', value: totalRevenue, color: '#f59e0b' },
              { label: 'Expenses', value: totalExpenses, color: '#ef4444' },
              { label: 'Net Profit', value: Math.abs(netProfit), color: isPositive ? '#10b981' : '#ef4444' },
            ].map(({ label, value, color }) => {
              const max = Math.max(totalRevenue, totalExpenses, 1);
              const pct = Math.min(100, Math.round((value / max) * 100));
              return (
                <div key={label} className="flex items-center gap-4">
                  <span className="text-sm font-bold text-slate-500 w-24 flex-shrink-0">{label}</span>
                  <div className="flex-1 h-3 bg-slate-100 rounded-full overflow-hidden">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${pct}%` }}
                      transition={{ duration: 0.8 }}
                      className="h-full rounded-full"
                      style={{ background: color }}
                    />
                  </div>
                  <span className="text-sm font-black text-slate-900 w-32 text-right flex-shrink-0">{fmt(value)}</span>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </motion.div>
  );
};

export default ProfitAnalysis;
