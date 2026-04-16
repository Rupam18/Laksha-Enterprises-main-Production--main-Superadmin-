import React, { useState, useEffect, useCallback } from 'react';
import { NavLink, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import {
  FiDollarSign, FiTrendingDown, FiTrendingUp, FiHome,
  FiBarChart2, FiPieChart, FiActivity, FiDownload,
} from 'react-icons/fi';
import financialService from '../../../services/financialService';
import FinancialCard from '../../../components/superadmin/financials/FinancialCard';
import { SkeletonCard } from '../../../components/superadmin/financials/SkeletonCard';
import DateFilter from '../../../components/superadmin/financials/DateFilter';
import SalesOverview from '../../../components/superadmin/financials/SalesOverview';
import ExpenseAnalysis from '../../../components/superadmin/financials/ExpenseAnalysis';
import ProfitAnalysis from '../../../components/superadmin/financials/ProfitAnalysis';

const fmt = (v) => `₹${Number(v || 0).toLocaleString('en-IN')}`;

// ─── Sub-nav tabs ────────────────────────────────────────────────────────────
const TABS = [
  { label: 'Overview', path: '', icon: FiHome },
  { label: 'Sales', path: 'sales', icon: FiBarChart2 },
  { label: 'Expenses', path: 'expenses', icon: FiPieChart },
  { label: 'Profit', path: 'profit', icon: FiActivity },
];

// ─── Overview panel ──────────────────────────────────────────────────────────
const OverviewPanel = () => {
  const [range, setRange] = useState('30d');
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchSummary = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await financialService.getSummary({ range });
      setSummary(res?.responseData ?? res);
    } catch (e) {
      setError(e?.message || 'Failed to load financial summary');
    } finally {
      setLoading(false);
    }
  }, [range]);

  useEffect(() => { fetchSummary(); }, [fetchSummary]);

  const cards = [
    {
      title: 'Total Revenue',
      value: summary?.totalRevenue ?? 0,
      icon: FiDollarSign,
      gradient: 'from-amber-400 to-yellow-500',
      prefix: '₹',
      trend: summary?.revenueTrend,
      trendValue: summary?.revenueTrendPct,
    },
    {
      title: 'Total Expenses',
      value: summary?.totalExpenses ?? 0,
      icon: FiTrendingDown,
      gradient: 'from-rose-400 to-red-500',
      prefix: '₹',
      trend: summary?.expenseTrend,
      trendValue: summary?.expenseTrendPct,
    },
    {
      title: 'Net Profit',
      value: summary?.netProfit ?? 0,
      icon: FiTrendingUp,
      gradient: 'from-emerald-400 to-green-500',
      prefix: '₹',
      trend: summary?.profitTrend,
      trendValue: summary?.profitTrendPct,
    },
    {
      title: 'Active Companies',
      value: summary?.activeCompanies ?? 0,
      icon: FiHome,
      gradient: 'from-blue-400 to-indigo-500',
      trend: summary?.companiesTrend,
      trendValue: summary?.companiesTrendPct,
    },
  ];

  return (
    <div className="space-y-6">
      {/* Filter */}
      <div className="flex justify-end">
        <DateFilter value={range} onChange={setRange} />
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
        {loading
          ? Array(4).fill(0).map((_, i) => <SkeletonCard key={i} />)
          : cards.map((c) => (
              <FinancialCard key={c.title} {...c} />
            ))}
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 rounded-xl p-4 text-center">
          <p className="text-red-600 text-sm font-medium">{error}</p>
          <button onClick={fetchSummary} className="mt-2 px-4 py-1.5 bg-[#fdbd0a] text-[#601e00] rounded-lg text-xs font-semibold hover:bg-yellow-400 transition-colors">
            Retry
          </button>
        </div>
      )}

      {/* Revenue vs Expenses summary bar */}
      {!loading && summary && (
        <div className="bg-white rounded-2xl p-6 shadow-md border border-gray-100">
          <h3 className="text-sm font-black text-gray-900 mb-4">Revenue vs Expenses</h3>
          <div className="space-y-3">
            {[
              { label: 'Revenue', value: summary.totalRevenue, color: 'bg-amber-400', max: Math.max(summary.totalRevenue, summary.totalExpenses, 1) },
              { label: 'Expenses', value: summary.totalExpenses, color: 'bg-rose-400', max: Math.max(summary.totalRevenue, summary.totalExpenses, 1) },
              { label: 'Net Profit', value: Math.abs(summary.netProfit), color: summary.netProfit >= 0 ? 'bg-emerald-400' : 'bg-red-400', max: Math.max(summary.totalRevenue, summary.totalExpenses, 1) },
            ].map(({ label, value, color, max }) => (
              <div key={label} className="flex items-center gap-3">
                <span className="text-xs text-gray-500 w-20 flex-shrink-0">{label}</span>
                <div className="flex-1 h-2.5 bg-gray-100 rounded-full overflow-hidden">
                  <div
                    className={`h-full ${color} rounded-full transition-all duration-700`}
                    style={{ width: `${Math.min(100, (value / max) * 100)}%` }}
                  />
                </div>
                <span className="text-xs font-bold text-gray-700 w-28 text-right flex-shrink-0">{fmt(value)}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

// ─── Main Dashboard ───────────────────────────────────────────────────────────
const GlobalFinancialDashboard = () => {
  const location = useLocation();

  // Determine active tab for styling
  const currentPath = location.pathname.split('/').pop();

  const handleExport = () => {
    // Trigger CSV export via window print or future implementation
    window.print();
  };

  return (
    <div className="p-6 space-y-6 max-w-7xl mx-auto">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-black text-gray-900">
            Financial{' '}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#fdbd0a] to-amber-500">
              Analytics
            </span>
          </h1>
          <p className="text-gray-500 text-sm mt-1">Global financial overview across all companies</p>
        </div>
        <button
          onClick={handleExport}
          className="flex items-center gap-2 px-4 py-2.5 bg-[#601e00] text-white rounded-xl text-sm font-semibold hover:bg-[#7a2600] transition-colors shadow-sm"
        >
          <FiDownload size={15} />
          Export Report
        </button>
      </div>

      {/* Sub-navigation */}
      <div className="flex gap-1 bg-gray-100 rounded-xl p-1 w-fit">
        {TABS.map(({ label, path, icon: Icon }) => {
          const href = path ? `/superadmin/financials/${path}` : '/superadmin/financials';
          const isActive = path === ''
            ? location.pathname === '/superadmin/financials' || location.pathname === '/superadmin/financials/'
            : location.pathname.includes(`/superadmin/financials/${path}`);
          return (
            <NavLink
              key={label}
              to={href}
              end={path === ''}
              className={`flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-semibold transition-all duration-200 ${
                isActive
                  ? 'bg-white text-[#601e00] shadow-sm border border-gray-200'
                  : 'text-gray-500 hover:text-gray-700'
              }`}
            >
              <Icon size={14} />
              {label}
            </NavLink>
          );
        })}
      </div>

      {/* Routed content */}
      <Routes>
        <Route index element={<OverviewPanel />} />
        <Route path="sales" element={<SalesOverview />} />
        <Route path="expenses" element={<ExpenseAnalysis />} />
        <Route path="profit" element={<ProfitAnalysis />} />
        <Route path="*" element={<Navigate to="/superadmin/financials" replace />} />
      </Routes>
    </div>
  );
};

export default GlobalFinancialDashboard;
