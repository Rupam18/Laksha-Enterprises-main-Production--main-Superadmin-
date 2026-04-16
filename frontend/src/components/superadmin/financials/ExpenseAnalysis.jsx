import React, { useState, useEffect, useCallback } from 'react';
import {
  PieChart, Pie, Cell, Tooltip, Legend, ResponsiveContainer,
  BarChart, Bar, XAxis, YAxis, CartesianGrid,
} from 'recharts';
import { FiAlertCircle } from 'react-icons/fi';
import financialService from '../../../services/financialService';
import DateFilter from './DateFilter';
import { SkeletonChart } from './SkeletonCard';

const COLORS = ['#fdbd0a', '#601e00', '#f59e0b', '#92400e', '#fbbf24', '#78350f', '#fcd34d', '#451a03'];

const fmt = (v) => `₹${Number(v || 0).toLocaleString('en-IN')}`;

const CustomPieTooltip = ({ active, payload }) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-white border border-gray-100 rounded-xl shadow-lg px-4 py-3">
      <p className="text-xs font-semibold text-gray-700">{payload[0]?.name}</p>
      <p className="text-sm font-bold text-[#601e00]">{fmt(payload[0]?.value)}</p>
    </div>
  );
};

const CustomBarTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-white border border-gray-100 rounded-xl shadow-lg px-4 py-3">
      <p className="text-xs text-gray-500 mb-1">{label}</p>
      <p className="text-sm font-bold text-[#601e00]">{fmt(payload[0]?.value)}</p>
    </div>
  );
};

const ExpenseAnalysis = () => {
  const [range, setRange] = useState('30d');
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await financialService.getExpenses({ range });
      setData(res?.responseData ?? res);
    } catch (e) {
      setError(e?.message || 'Failed to load expense data');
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

  const categories = data?.categories || [];
  const totalExpenses = data?.totalExpenses ?? 0;
  const highestCategory = categories.reduce((a, b) => (a.total > b.total ? a : b), {});

  return (
    <div className="space-y-5">
      {/* Header + KPIs */}
      <div className="bg-white rounded-2xl p-6 shadow-md border border-gray-100">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
          <div>
            <h2 className="text-lg font-black text-gray-900">Expense Analysis</h2>
            <p className="text-sm text-gray-500 mt-0.5">Category-wise expense breakdown</p>
          </div>
          <DateFilter value={range} onChange={setRange} />
        </div>

        <div className="grid grid-cols-2 gap-4 mb-6">
          <div className="bg-red-50 rounded-xl p-4 border border-red-100">
            <p className="text-xs font-semibold text-red-700 mb-1">Total Expenses</p>
            <p className="text-xl font-black text-gray-900">{fmt(totalExpenses)}</p>
          </div>
          <div className="bg-orange-50 rounded-xl p-4 border border-orange-100">
            <div className="flex items-center gap-1 mb-1">
              <FiAlertCircle className="text-orange-600" size={13} />
              <p className="text-xs font-semibold text-orange-700">Highest Category</p>
            </div>
            <p className="text-sm font-black text-gray-900 truncate">{highestCategory?.category || '—'}</p>
            <p className="text-xs text-gray-500">{fmt(highestCategory?.total)}</p>
          </div>
        </div>

        {/* Pie Chart */}
        {categories.length > 0 ? (
          <ResponsiveContainer width="100%" height={280}>
            <PieChart>
              <Pie
                data={categories}
                dataKey="total"
                nameKey="category"
                cx="50%"
                cy="50%"
                outerRadius={100}
                innerRadius={55}
                paddingAngle={3}
              >
                {categories.map((_, i) => (
                  <Cell key={i} fill={COLORS[i % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip content={<CustomPieTooltip />} />
              <Legend
                formatter={(value) => <span className="text-xs text-gray-600">{value}</span>}
                iconType="circle"
                iconSize={8}
              />
            </PieChart>
          </ResponsiveContainer>
        ) : (
          <div className="h-64 flex items-center justify-center text-gray-400 text-sm">No expense data for this period</div>
        )}
      </div>

      {/* Bar Chart */}
      {categories.length > 0 && (
        <div className="bg-white rounded-2xl p-6 shadow-md border border-gray-100">
          <h3 className="text-sm font-black text-gray-900 mb-5">Category Comparison</h3>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={categories} margin={{ top: 5, right: 10, left: 10, bottom: 30 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis dataKey="category" tick={{ fontSize: 10, fill: '#9ca3af' }} tickLine={false} axisLine={false} angle={-30} textAnchor="end" interval={0} />
              <YAxis tickFormatter={v => `₹${(v / 1000).toFixed(0)}k`} tick={{ fontSize: 11, fill: '#9ca3af' }} tickLine={false} axisLine={false} />
              <Tooltip content={<CustomBarTooltip />} />
              <Bar dataKey="total" radius={[6, 6, 0, 0]}>
                {categories.map((_, i) => (
                  <Cell key={i} fill={COLORS[i % COLORS.length]} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}
    </div>
  );
};

export default ExpenseAnalysis;
