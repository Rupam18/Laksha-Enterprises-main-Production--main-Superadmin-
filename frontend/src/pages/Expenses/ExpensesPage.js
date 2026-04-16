/**
 * Expenses Page Component
 */

import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Card, Button, LoadingSpinner, Select } from '../../components/common';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid, PieChart, Pie, Cell, LabelList } from 'recharts';
import expenseApi from '../../services/api/expenseApi';
import incomeApi from '../../services/api/incomeApi';

const ExpensesPage = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [categories, setCategories] = useState([]);
  const [list, setList] = useState([]);
  const [incomeList, setIncomeList] = useState([]);
  const [summary, setSummary] = useState({ totalAmount: 0, totalPurchases: 0, paidAmount: 0, outstandingBalance: 0 });
  const [dashboard, setDashboard] = useState({ totalRevenue: 0 });
  const [manageOpen, setManageOpen] = useState(false);
  const [newCategory, setNewCategory] = useState('');
  const [filters, setFilters] = useState({
    startDate: new Date(new Date().getFullYear(), new Date().getMonth(), 1)
      .toISOString()
      .split('T')[0],
    endDate: new Date().toISOString().split('T')[0],
    category: '',
  });

  const toLocal = (dStr) => {
    const d = new Date(dStr);
    return new Date(d.getTime() - d.getTimezoneOffset() * 60000)
      .toISOString()
      .slice(0, 19);
  };

  const load = async () => {
    setLoading(true);
    try {
      const range = { startDate: toLocal(filters.startDate), endDate: toLocal(filters.endDate) };
      const [catResp, listResp, dashResp, incomeResp] = await Promise.all([
        expenseApi.getExpenseCategories({ startDate: toLocal(filters.startDate), endDate: toLocal(filters.endDate) }).catch(() => ({ data: { categories: {} } })),
        expenseApi.searchExpenses({ page: 0, size: 50, ...range, category: filters.category || undefined }).catch(() => ({ data: { content: [] } })),
        // attempt to read revenue to compute impact
        (await import('../../services/httpClient')).default.get('/reports/dashboard/date-range', { params: range }).catch(() => ({ data: {} })),
        incomeApi.list().catch(() => ({ data: [] })),
      ]);
      const catData = catResp?.data || catResp?.responseData || catResp || {};
      const backendCats = catData?.categories ? Object.keys(catData.categories) : [];
      const custom = JSON.parse(localStorage.getItem('expense_custom_categories') || '[]');
      const merged = Array.from(new Set([...backendCats, ...custom]));
      setCategories(merged);

      let listData = listResp?.data?.content || listResp?.data || listResp?.content || [];
      if (!Array.isArray(listData) || listData.length === 0) {
        // Fallback to getAll and client-side filter if search endpoint is not available
        const allResp = await expenseApi.getAll().catch(() => ({ data: [] }));
        const all = allResp?.data || allResp?.responseData || [];
        const start = new Date(filters.startDate);
        const end = new Date(filters.endDate);
        listData = (Array.isArray(all) ? all : []).filter(e => {
          const d = new Date(e.expenseDate || e.date || e.createdAt);
          const inRange = !isNaN(d.getTime()) ? (d >= start && d <= new Date(end.getFullYear(), end.getMonth(), end.getDate(), 23, 59, 59)) : true;
          const catOk = filters.category ? (String(e.categoryId || e.category?.id) === String(filters.category)) : true;
          return inRange && catOk;
        });
      }
      // Normalize minimal fields for UI
      const normalized = listData.map(e => ({
        ...e,
        amount: Number(e.amount || e.totalAmount || 0),
        expenseDate: e.expenseDate || e.date || e.createdAt,
        categoryName: e.categoryName || e.category?.categoryName || e.category,
        description: e.description,
      })).sort((a,b)=> new Date(b.expenseDate) - new Date(a.expenseDate));
      setList(normalized);

      // Compute summary on client (backend may not expose /expenses/summary)
      const totalAmount = normalized.reduce((sum, e) => sum + Number(e.amount || 0), 0);
      const paidAmount = normalized.reduce((sum, e) => sum + Number(e.paidAmount || e.amountPaid || 0), 0);
      const outstandingBalance = totalAmount - paidAmount;
      setSummary({
        totalAmount,
        totalPurchases: normalized.length,
        paidAmount,
        outstandingBalance: outstandingBalance < 0 ? 0 : outstandingBalance,
      });

      const d = dashResp?.data || dashResp?.responseData || {};
      setDashboard({ totalRevenue: Number(d.totalSalesAmount || d.totalRevenue || 0) });

      // Income list for this period
      const incRaw = incomeResp?.data || incomeResp?.responseData || incomeResp || [];
      const start = new Date(filters.startDate);
      const end = new Date(filters.endDate);
      const normalizedIncome = (Array.isArray(incRaw) ? incRaw : []).map(i => {
        let dt = null;
        if (Array.isArray(i.incomeDate)) {
          const [y,m,d,h=0,min=0] = i.incomeDate;
          dt = new Date(y, (m||1)-1, d||1, h, min);
        } else if (i.incomeDate) {
          const parsed = new Date(i.incomeDate);
          dt = isNaN(parsed.getTime()) ? null : parsed;
        }
        

        
        return { ...i, incomeDate: dt ? dt.toISOString() : null };
      }).filter(i => {
        const dt = i.incomeDate ? new Date(i.incomeDate) : null;
        return dt && dt >= start && dt <= new Date(end.getFullYear(), end.getMonth(), end.getDate(), 23, 59, 59);
      }).sort((a,b)=> new Date(b.incomeDate) - new Date(a.incomeDate));
      setIncomeList(normalizedIncome);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filters.startDate, filters.endDate, filters.category]);

  return (
    <div className="space-y-6 p-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Expense Manager</h1>
        <p className="mt-2 text-gray-600">Track expenses, categories, and impact on profit.</p>
      </div>

      {/* Filters and Actions */}
      <Card className="p-4">
        <div className="grid grid-cols-1 md:grid-cols-6 gap-4 items-end min-w-0">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Start Date</label>
            <div className="relative">
              <input 
                type="date" 
                className="w-full border border-gray-300 rounded-md px-3 py-2 text-gray-900 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors" 
                value={filters.startDate} 
                onChange={e => setFilters(f => ({ ...f, startDate: e.target.value }))}
              />
              <div className="absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none">
                <svg className="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                </svg>
              </div>
            </div>
            {filters.startDate && (
              <div className="text-xs text-gray-500 mt-1">
                {(() => {
                  const date = new Date(filters.startDate);
                  const day = String(date.getDate()).padStart(2, '0');
                  const month = String(date.getMonth() + 1).padStart(2, '0');
                  const year = date.getFullYear();
                  return `${day}/${month}/${year}`;
                })()}
              </div>
            )}
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">End Date</label>
            <div className="relative">
              <input 
                type="date" 
                className="w-full border border-gray-300 rounded-md px-3 py-2 text-gray-900 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors" 
                value={filters.endDate} 
                onChange={e => setFilters(f => ({ ...f, endDate: e.target.value }))}
              />
              <div className="absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none">
                <svg className="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                </svg>
              </div>
            </div>
            {filters.endDate && (
              <div className="text-xs text-gray-500 mt-1">
                {(() => {
                  const date = new Date(filters.endDate);
                  const day = String(date.getDate()).padStart(2, '0');
                  const month = String(date.getMonth() + 1).padStart(2, '0');
                  const year = date.getFullYear();
                  return `${day}/${month}/${year}`;
                })()}
              </div>
            )}
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Category</label>
            <select className="w-full border rounded-md px-3 py-2 text-gray-900" value={filters.category} onChange={e => setFilters(f => ({ ...f, category: e.target.value }))}>
              <option value="">All</option>
              {categories.map(c => (<option key={c} value={c}>{c}</option>))}
            </select>
          </div>
          <div className="flex items-end md:col-span-3">
            <div className="flex gap-2 flex-wrap w-full justify-start md:justify-end">
              <Button className="whitespace-nowrap" variant="outline" onClick={() => navigate('/expenses/new')}>Add Expense</Button>
              <Button className="whitespace-nowrap" variant="outline" onClick={() => navigate('/finance/income/new')}>Add Income</Button>
              <Button className="whitespace-nowrap" variant="outline" onClick={() => navigate('/expenses/categories')}>Manage Categories</Button>
            </div>
          </div>
        </div>
      </Card>

      {/* Summary: Income / Expense / Balance */}
      {(() => {
        const totalIncome = incomeList.reduce((s,i)=> s + Number(i.amount||0), 0);
        const totalExpense = summary.totalAmount;
        const balance = totalIncome - totalExpense;
        return (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Card className="p-6 text-center bg-green-50">
              <div className="text-sm text-gray-700">Total Income</div>
              <div className="text-3xl font-bold text-green-700 mt-1">{new Intl.NumberFormat('en-IN',{style:'currency',currency:'INR',maximumFractionDigits:0}).format(totalIncome)}</div>
            </Card>
            <Card className="p-6 text-center bg-red-50">
              <div className="text-sm text-gray-700">Total Expenses</div>
              <div className="text-3xl font-bold text-red-700 mt-1">{new Intl.NumberFormat('en-IN',{style:'currency',currency:'INR',maximumFractionDigits:0}).format(totalExpense)}</div>
            </Card>
            <Card className="p-6 text-center bg-blue-50">
              <div className="text-sm text-gray-700">Balance</div>
              <div className={`text-3xl font-bold mt-1 ${balance >= 0 ? 'text-blue-700' : 'text-red-700'}`}>{new Intl.NumberFormat('en-IN',{style:'currency',currency:'INR',maximumFractionDigits:0}).format(balance)}</div>
            </Card>
          </div>
        );
      })()}

      {/* Category-wise charts */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Card>
          <div className="px-6 py-4 border-b border-gray-200">
            <h3 className="text-lg font-medium text-gray-900">Income by Category</h3>
          </div>
          <div className="p-4 h-72">
            <ResponsiveContainer width="100%" height="100%">
              {(() => {
                const map = {};
                incomeList.forEach(i => {
                  const k = i.category || 'Other';
                  map[k] = (map[k]||0) + Number(i.amount||0);
                });
                const data = Object.entries(map).map(([name, value]) => ({ name, value })).filter(d=>d.value>0);
                if (!data.length) return <div className="flex h-full items-center justify-center text-gray-500">No income data</div>;
                const COLORS = ['#22c55e','#10b981','#34d399','#16a34a','#059669','#84cc16','#22d3ee','#0ea5e9'];
                const total = data.reduce((s,d)=>s+d.value,0);
                return (
                  <PieChart>
                    <Pie data={data} cx="50%" cy="50%" innerRadius={55} outerRadius={90} dataKey="value" nameKey="name" paddingAngle={2} label={({percent, name})=>`${name} ${(percent*100).toFixed(0)}%`}>
                      {data.map((entry, index) => (<Cell key={`inc-${index}`} fill={COLORS[index % COLORS.length]} />))}
                    </Pie>
                    <text x={"50%"} y={"50%"} textAnchor="middle" dominantBaseline="middle" fill="#111827" fontSize="14" fontWeight="700">{new Intl.NumberFormat('en-IN',{style:'currency',currency:'INR',maximumFractionDigits:0}).format(total)}</text>
                    <Tooltip formatter={(v) => new Intl.NumberFormat('en-IN',{style:'currency',currency:'INR',maximumFractionDigits:0}).format(v)} />
                  </PieChart>
                );
              })()}
            </ResponsiveContainer>
          </div>
        </Card>
        <Card>
          <div className="px-6 py-4 border-b border-gray-200">
            <h3 className="text-lg font-medium text-gray-900">Expense by Category</h3>
          </div>
          <div className="p-4 h-72">
            <ResponsiveContainer width="100%" height="100%">
              {(() => {
                const map = {};
                list.forEach(e => {
                  const k = e.categoryName || e.category || 'Other';
                  map[k] = (map[k]||0) + Number(e.amount||e.totalAmount||0);
                });
                const data = Object.entries(map).map(([name, value]) => ({ name, value })).filter(d=>d.value>0);
                if (!data.length) return <div className="flex h-full items-center justify-center text-gray-500">No expense data</div>;
                const COLORS = ['#ef4444','#f97316','#f59e0b','#eab308','#a855f7','#ec4899','#06b6d4','#3b82f6'];
                const total = data.reduce((s,d)=>s+d.value,0);
                return (
                  <PieChart>
                    <Pie data={data} cx="50%" cy="50%" innerRadius={55} outerRadius={90} dataKey="value" nameKey="name" paddingAngle={2} label={({percent, name})=>`${name} ${(percent*100).toFixed(0)}%`}>
                      {data.map((entry, index) => (<Cell key={`exp-${index}`} fill={COLORS[index % COLORS.length]} />))}
                    </Pie>
                    <text x={"50%"} y={"50%"} textAnchor="middle" dominantBaseline="middle" fill="#111827" fontSize="14" fontWeight="700">{new Intl.NumberFormat('en-IN',{style:'currency',currency:'INR',maximumFractionDigits:0}).format(total)}</text>
                    <Tooltip formatter={(v) => new Intl.NumberFormat('en-IN',{style:'currency',currency:'INR',maximumFractionDigits:0}).format(v)} />
                  </PieChart>
                );
              })()}
            </ResponsiveContainer>
          </div>
        </Card>
      </div>

      {/* Income List */}
      <Card>
        <div className="px-6 py-4 border-b border-gray-200 flex items-center justify-between" style={{ backgroundColor: '#fff7e0' }}>
          <div>
            <h3 className="text-lg font-medium" style={{ color: '#601e00' }}>Income Records</h3>
            <p className="text-sm" style={{ color: '#601e00', opacity: 0.8 }}>
              {incomeList.length} {incomeList.length === 1 ? 'entry' : 'entries'} • Total: {new Intl.NumberFormat('en-IN',{style:'currency',currency:'INR',maximumFractionDigits:0}).format(incomeList.reduce((s,i)=> s + Number(i.amount||0), 0))}
            </p>
          </div>
          <Button 
            variant="outline" 
            size="sm" 
            onClick={() => navigate('/finance/income/new')}
            className="bg-white hover:bg-green-50 border-green-300 text-green-700"
          >
            + Add Income
          </Button>
        </div>
        <div className="overflow-x-auto">
          {loading ? (
            <div className="flex justify-center py-8"><LoadingSpinner size="md" text="Loading income..." /></div>
          ) : incomeList.length === 0 ? (
            <div className="text-center py-12">
              <div className="mx-auto w-24 h-24 bg-green-100 rounded-full flex items-center justify-center mb-4">
                <svg className="w-12 h-12 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1" />
                </svg>
              </div>
              <h3 className="text-lg font-medium text-gray-900 mb-2">No Income Records</h3>
              <p className="text-gray-500 mb-4">Start tracking your income by adding your first entry</p>
              <Button onClick={() => navigate('/finance/income/new')} className="bg-green-600 hover:bg-green-700">
                Add First Income
              </Button>
            </div>
          ) : (
            <table className="min-w-full divide-y divide-gray-200">
              <thead style={{ backgroundColor: '#f8fafc' }}>
                <tr>
                  <th className="px-4 py-2 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                    Date
                  </th>
                  <th className="px-4 py-2 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                    Category
                  </th>
                  <th className="px-4 py-2 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                    Account
                  </th>
                  <th className="px-4 py-2 text-right text-xs font-semibold text-gray-600 uppercase tracking-wider">
                    Amount
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {incomeList.map((i, idx) => (
                  <tr key={idx} className="hover:bg-green-50 transition-colors duration-150">
                    <td className="px-4 py-2 whitespace-nowrap text-sm text-gray-900">
                      {i.incomeDate ? new Date(i.incomeDate).toLocaleDateString('en-GB') : '—'}
                    </td>
                    <td className="px-4 py-2 whitespace-nowrap">
                      <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                        {i.category || 'Sales'}
                      </span>
                    </td>
                    <td className="px-4 py-2 whitespace-nowrap text-sm text-gray-900">
                      <div className="flex items-center">
                        {i.accountType === 'CASH' && (
                          <div className="w-5 h-5 bg-yellow-100 rounded-full flex items-center justify-center mr-2">
                            <svg className="w-3 h-3 text-yellow-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 9V7a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2m2 4h10a2 2 0 002-2v-6a2 2 0 00-2-2H9a2 2 0 00-2 2v6a2 2 0 002 2zm7-5a2 2 0 11-4 0 2 2 0 014 0z" />
                            </svg>
                          </div>
                        )}
                        {i.accountType === 'BANK' && (
                          <div className="w-5 h-5 bg-blue-100 rounded-full flex items-center justify-center mr-2">
                            <svg className="w-3 h-3 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                            </svg>
                          </div>
                        )}
                        {(!i.accountType || i.accountType === 'CARD') && (
                          <div className="w-5 h-5 bg-purple-100 rounded-full flex items-center justify-center mr-2">
                            <svg className="w-3 h-3 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" />
                            </svg>
                          </div>
                        )}
                        <span className="text-sm">{i.accountType || 'Card'}</span>
                      </div>
                    </td>
                    <td className="px-4 py-2 whitespace-nowrap text-right">
                      <div className="text-sm font-semibold text-green-600">
                        {new Intl.NumberFormat('en-IN',{style:'currency',currency:'INR',maximumFractionDigits:0}).format(Number(i.amount || 0))}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </Card>

      {/* Expense List */}
      <Card>
        <div className="px-6 py-4 border-b border-gray-200 flex items-center justify-between" style={{ backgroundColor: '#fff7e0' }}>
          <div>
            <h3 className="text-lg font-medium" style={{ color: '#601e00' }}>Expense Records</h3>
            <p className="text-sm" style={{ color: '#601e00', opacity: 0.8 }}>
              {list.length} {list.length === 1 ? 'entry' : 'entries'} • Total: {new Intl.NumberFormat('en-IN',{style:'currency',currency:'INR',maximumFractionDigits:0}).format(list.reduce((s,e)=> s + Number(e.amount||e.totalAmount||0), 0))}
            </p>
          </div>
          <Button 
            variant="outline" 
            size="sm" 
            onClick={() => navigate('/expenses/new')}
            className="bg-white hover:bg-red-50 border-red-300 text-red-700"
          >
            + Add Expense
          </Button>
        </div>
        <div className="overflow-x-auto">
          {loading ? (
            <div className="flex justify-center py-8"><LoadingSpinner size="md" text="Loading expenses..." /></div>
          ) : list.length === 0 ? (
            <div className="text-center py-12">
              <div className="mx-auto w-24 h-24 bg-red-100 rounded-full flex items-center justify-center mb-4">
                <svg className="w-12 h-12 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 9V7a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2m2 4h10a2 2 0 002-2v-6a2 2 0 00-2-2H9a2 2 0 00-2 2v6a2 2 0 002 2zm7-5a2 2 0 11-4 0 2 2 0 014 0z" />
                </svg>
              </div>
              <h3 className="text-lg font-medium text-gray-900 mb-2">No Expense Records</h3>
              <p className="text-gray-500 mb-4">Start tracking your expenses by adding your first entry</p>
              <Button onClick={() => navigate('/expenses/new')} className="bg-red-600 hover:bg-red-700">
                Add First Expense
              </Button>
            </div>
          ) : (
            <table className="min-w-full divide-y divide-gray-200">
              <thead style={{ backgroundColor: '#f8fafc' }}>
                <tr>
                  <th className="px-4 py-2 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                    Date
                  </th>
                  <th className="px-4 py-2 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                    Category
                  </th>
                  <th className="px-4 py-2 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">
                    Description
                  </th>
                  <th className="px-4 py-2 text-right text-xs font-semibold text-gray-600 uppercase tracking-wider">
                    Amount
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {list.map((e, idx) => {
                  const rawDate = e.expenseDate || e.date || '';
                  let formattedDate = '';
                  if (Array.isArray(rawDate)) {
                    const [y,m,d] = rawDate;
                    formattedDate = new Date(y, m-1, d).toLocaleDateString('en-GB');
                  } else if (rawDate) {
                    const d = new Date(rawDate);
                    if (!isNaN(d.getTime())) {
                      formattedDate = d.toLocaleDateString('en-GB');
                    } else {
                      formattedDate = String(rawDate).slice(0,10);
                    }
                  }
                  return (
                    <tr key={idx} className="hover:bg-red-50 transition-colors duration-150">
                      <td className="px-4 py-2 whitespace-nowrap text-sm text-gray-900">
                        {formattedDate || '—'}
                      </td>
                      <td className="px-4 py-2 whitespace-nowrap">
                        <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-red-100 text-red-800">
                          {e.categoryName || e.category || 'Other'}
                        </span>
                      </td>
                      <td className="px-4 py-2 text-sm text-gray-900">
                        {e.description ? (
                          <div className="max-w-xs">
                            <div className="truncate">{e.description}</div>
                            {e.note && <div className="text-xs text-gray-500 truncate">{e.note}</div>}
                          </div>
                        ) : (
                          <span className="text-gray-400 italic text-xs">No description</span>
                        )}
                      </td>
                      <td className="px-4 py-2 whitespace-nowrap text-right">
                        <div className="text-sm font-semibold text-red-600">
                          {new Intl.NumberFormat('en-IN',{style:'currency',currency:'INR',maximumFractionDigits:0}).format(e.amount || e.totalAmount || 0)}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>
      </Card>

      {/* Manage Categories Modal */}
      {manageOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
          <div className="bg-white rounded-lg shadow-lg w-full max-w-md p-6">
            <h4 className="text-lg font-semibold text-gray-900 mb-4">Manage Categories</h4>
            <div className="space-y-2 mb-4 max-h-48 overflow-y-auto">
              {categories.map((c, idx) => (
                <div key={idx} className="flex items-center justify-between border rounded px-3 py-2">
                  <span className="text-sm">{c}</span>
                  <Button variant="outline" onClick={() => {
                    const backendSet = new Set(categories);
                    backendSet.delete(c);
                    const custom = new Set(JSON.parse(localStorage.getItem('expense_custom_categories') || '[]'));
                    if (custom.has(c)) { custom.delete(c); localStorage.setItem('expense_custom_categories', JSON.stringify(Array.from(custom))); }
                    setCategories(Array.from(backendSet));
                  }}>Remove</Button>
                </div>
              ))}
            </div>
            <div className="flex gap-2">
              <input type="text" className="flex-1 border rounded-md px-3 py-2 text-gray-900 placeholder-gray-400" placeholder="New category name" value={newCategory} onChange={e => setNewCategory(e.target.value)} />
              <Button onClick={() => {
                const name = newCategory.trim();
                if (!name) return;
                const current = new Set(categories);
                current.add(name);
                setCategories(Array.from(current));
                const stored = new Set(JSON.parse(localStorage.getItem('expense_custom_categories') || '[]'));
                stored.add(name);
                localStorage.setItem('expense_custom_categories', JSON.stringify(Array.from(stored)));
                setNewCategory('');
              }}>Add</Button>
            </div>
            <div className="mt-4 flex justify-end gap-2">
              <Button variant="outline" onClick={() => setManageOpen(false)}>Close</Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ExpensesPage;
