import React, { useState, useEffect, useCallback } from 'react';
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, ReferenceLine,
} from 'recharts';
import financialService from '../../../services/financialService';
import DateFilter from './DateFilter';
import { SkeletonChart } from './SkeletonCard';

const fmt = (v) => `₹${Number(v || 0).toLocaleString('en-IN')}`;

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  const val = payload[0]?.value;
  const isProfit = val >= 0;
  return (
    <div className="bg-white border border-gray-100 rounded-xl shadow-lg px-4 py-3">
      <p className="text-xs text-gray-500 mb-1">{label}</p>
      <p className={`text-sm font-bold ${isProfit ? 'text-emerald-600' : 'text-rose-600'}`}>
        {isProfit ? '+' : ''}{fmt(val)}
      </p>
    </div>
  );
};

const ProfitAnalysis = () => {
  const [range, setRange] = useState('30d');
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await financialService.getProfit({ range });
      setData(res?.responseData ?? res);
    } catch (e) {
      setError(e?.message || 'Failed to load profit data');
    } finally {
      setLoading(false);
    }
  }, [range]);

  useEffect(() => { fetchData(); }, [fetchData]);

  if (loading) return <SkeletonChart height={320} />;

  if (error) return (
    <div className="bg-white rounded-2xl p-8 shadow-md border border-red-100 text-center">
      <p className="text-red-500 font-medium">{error}</p>
      <button onClick={fetchData} className="mt-3 px-4 py-2 bg-[#fdbd0a] text-[#601e00] rounded-lg text-sm font-semibold hover:bg-yellow-400 transition-colors">
        Retry
      </button>
    </div>
  );

  const chartData = data?.dailyProfit || [];
  const netProfit = data?.netProfit ?? 0;
  const profitMargin = data?.profitMargin ?? 0;
  const isPositive = netProfit >= 0;

  // Color each dot based on profit/loss
  const CustomDot = (props) => {
    const { cx, cy, payload } = props;
    const color = payload.profit >= 0 ? '#10b981' : '#ef4444';
    return <circle cx={cx} cy={cy} r={3} fill={color} stroke="#fff" strokeWidth={1.5} />;
  };

  return (
    <div className="space-y-5">
      <div className="bg-white rounded-2xl p-6 shadow-md border border-gray-100">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
          <div>
            <h2 className="text-lg font-black text-gray-900">Profit Analysis</h2>
            <p className="text-sm text-gray-500 mt-0.5">Daily profit & loss trend</p>
          </div>
          <DateFilter value={range} onChange={setRange} />
        </div>

        {/* KPIs */}
        <div className="grid grid-cols-2 gap-4 mb-6">
          <div className={`rounded-xl p-4 border ${isPositive ? 'bg-emerald-50 border-emerald-100' : 'bg-rose-50 border-rose-100'}`}>
            <p className={`text-xs font-semibold mb-1 ${isPositive ? 'text-emerald-700' : 'text-rose-700'}`}>Net Profit</p>
            <p className={`text-xl font-black ${isPositive ? 'text-emerald-700' : 'text-rose-700'}`}>
              {isPositive ? '+' : ''}{fmt(netProfit)}
            </p>
          </div>
          <div className="bg-purple-50 rounded-xl p-4 border border-purple-100">
            <p className="text-xs font-semibold text-purple-700 mb-1">Profit Margin</p>
            <p className="text-xl font-black text-purple-700">
              {Number(profitMargin).toFixed(1)}%
            </p>
          </div>
        </div>

        {/* Chart */}
        {chartData.length > 0 ? (
          <ResponsiveContainer width="100%" height={280}>
            <LineChart data={chartData} margin={{ top: 5, right: 10, left: 10, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis dataKey="date" tick={{ fontSize: 11, fill: '#9ca3af' }} tickLine={false} axisLine={false} />
              <YAxis tickFormatter={v => `₹${(v / 1000).toFixed(0)}k`} tick={{ fontSize: 11, fill: '#9ca3af' }} tickLine={false} axisLine={false} />
              <Tooltip content={<CustomTooltip />} />
              <ReferenceLine y={0} stroke="#e5e7eb" strokeDasharray="4 4" />
              <Line
                type="monotone"
                dataKey="profit"
                stroke="#10b981"
                strokeWidth={2.5}
                dot={<CustomDot />}
                activeDot={{ r: 6, stroke: '#fff', strokeWidth: 2 }}
              />
            </LineChart>
          </ResponsiveContainer>
        ) : (
          <div className="h-64 flex items-center justify-center text-gray-400 text-sm">No profit data for this period</div>
        )}

        {/* Legend */}
        <div className="flex items-center gap-4 mt-4 justify-center">
          <div className="flex items-center gap-1.5">
            <div className="w-3 h-3 rounded-full bg-emerald-500" />
            <span className="text-xs text-gray-500">Profit</span>
          </div>
          <div className="flex items-center gap-1.5">
            <div className="w-3 h-3 rounded-full bg-rose-500" />
            <span className="text-xs text-gray-500">Loss</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProfitAnalysis;
