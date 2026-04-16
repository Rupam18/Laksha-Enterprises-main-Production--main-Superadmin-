import React, { useState, useEffect, useCallback } from 'react';
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
} from 'recharts';
import { FiShoppingCart, FiAward } from 'react-icons/fi';
import financialService from '../../../services/financialService';
import DateFilter from './DateFilter';
import { SkeletonChart } from './SkeletonCard';

const fmt = (v) => `₹${Number(v || 0).toLocaleString('en-IN')}`;

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-white border border-gray-100 rounded-xl shadow-lg px-4 py-3">
      <p className="text-xs text-gray-500 mb-1">{label}</p>
      <p className="text-sm font-bold text-[#601e00]">{fmt(payload[0]?.value)}</p>
    </div>
  );
};

const SalesOverview = () => {
  const [range, setRange] = useState('30d');
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await financialService.getSales({ range });
      setData(res?.responseData ?? res);
    } catch (e) {
      setError(e?.message || 'Failed to load sales data');
    } finally {
      setLoading(false);
    }
  }, [range]);

  useEffect(() => { fetchData(); }, [fetchData]);

  const chartData = data?.dailySales || [];
  const totalSales = data?.totalSales ?? 0;
  const totalCount = data?.totalCount ?? 0;
  const topCompanies = data?.topCompanies || [];

  if (loading) return <SkeletonChart height={320} />;

  if (error) return (
    <div className="bg-white rounded-2xl p-8 shadow-md border border-red-100 text-center">
      <p className="text-red-500 font-medium">{error}</p>
      <button onClick={fetchData} className="mt-3 px-4 py-2 bg-[#fdbd0a] text-[#601e00] rounded-lg text-sm font-semibold hover:bg-yellow-400 transition-colors">
        Retry
      </button>
    </div>
  );

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="bg-white rounded-2xl p-6 shadow-md border border-gray-100">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
          <div>
            <h2 className="text-lg font-black text-gray-900">Sales Overview</h2>
            <p className="text-sm text-gray-500 mt-0.5">Daily sales trend across all companies</p>
          </div>
          <DateFilter value={range} onChange={setRange} />
        </div>

        {/* KPIs */}
        <div className="grid grid-cols-2 gap-4 mb-6">
          <div className="bg-amber-50 rounded-xl p-4 border border-amber-100">
            <div className="flex items-center gap-2 mb-1">
              <FiShoppingCart className="text-amber-600" size={15} />
              <span className="text-xs font-semibold text-amber-700">Total Sales</span>
            </div>
            <p className="text-xl font-black text-gray-900">{fmt(totalSales)}</p>
          </div>
          <div className="bg-blue-50 rounded-xl p-4 border border-blue-100">
            <div className="flex items-center gap-2 mb-1">
              <FiShoppingCart className="text-blue-600" size={15} />
              <span className="text-xs font-semibold text-blue-700">Total Orders</span>
            </div>
            <p className="text-xl font-black text-gray-900">{totalCount.toLocaleString('en-IN')}</p>
          </div>
        </div>

        {/* Chart */}
        {chartData.length > 0 ? (
          <ResponsiveContainer width="100%" height={280}>
            <AreaChart data={chartData} margin={{ top: 5, right: 10, left: 10, bottom: 5 }}>
              <defs>
                <linearGradient id="salesGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#fdbd0a" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#fdbd0a" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis dataKey="date" tick={{ fontSize: 11, fill: '#9ca3af' }} tickLine={false} axisLine={false} />
              <YAxis tickFormatter={v => `₹${(v / 1000).toFixed(0)}k`} tick={{ fontSize: 11, fill: '#9ca3af' }} tickLine={false} axisLine={false} />
              <Tooltip content={<CustomTooltip />} />
              <Area type="monotone" dataKey="totalSales" stroke="#fdbd0a" strokeWidth={2.5} fill="url(#salesGrad)" dot={false} activeDot={{ r: 5, fill: '#fdbd0a', stroke: '#fff', strokeWidth: 2 }} />
            </AreaChart>
          </ResponsiveContainer>
        ) : (
          <div className="h-64 flex items-center justify-center text-gray-400 text-sm">No sales data for this period</div>
        )}
      </div>

      {/* Top Companies */}
      {topCompanies.length > 0 && (
        <div className="bg-white rounded-2xl p-6 shadow-md border border-gray-100">
          <div className="flex items-center gap-2 mb-4">
            <FiAward className="text-[#fdbd0a]" size={18} />
            <h3 className="text-sm font-black text-gray-900">Top 5 Companies by Sales</h3>
          </div>
          <div className="space-y-3">
            {topCompanies.slice(0, 5).map((c, i) => {
              const max = topCompanies[0]?.totalSales || 1;
              const pct = Math.round((c.totalSales / max) * 100);
              return (
                <div key={c.companyName || i} className="flex items-center gap-3">
                  <span className="text-xs font-bold text-gray-400 w-4">{i + 1}</span>
                  <div className="flex-1 min-w-0">
                    <div className="flex justify-between items-center mb-1">
                      <span className="text-xs font-semibold text-gray-700 truncate">{c.companyName}</span>
                      <span className="text-xs font-bold text-gray-900 ml-2 flex-shrink-0">{fmt(c.totalSales)}</span>
                    </div>
                    <div className="h-1.5 bg-gray-100 rounded-full overflow-hidden">
                      <div className="h-full bg-gradient-to-r from-[#fdbd0a] to-amber-400 rounded-full transition-all duration-500" style={{ width: `${pct}%` }} />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};

export default SalesOverview;
