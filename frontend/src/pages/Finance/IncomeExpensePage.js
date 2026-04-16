import React, { useEffect, useMemo, useState } from 'react';
import { Card, Button, LoadingSpinner } from '../../components/common';
import expenseApi from '../../services/api/expenseApi';
import incomeApi from '../../services/api/incomeApi';
import { ResponsiveContainer, PieChart, Pie, Cell, Tooltip, Legend } from 'recharts';

const toLocalIso = (dStr) => {
  const d = new Date(dStr);
  return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0,19);
};

const IncomeExpensePage = () => {
  const [loading, setLoading] = useState(false);
  const [filters, setFilters] = useState(()=>{
    const today = new Date();
    const start = new Date(today.getFullYear(), today.getMonth(), 1).toISOString().slice(0,10);
    const end = new Date().toISOString().slice(0,10);
    return { startDate: start, endDate: end };
  });
  const [expenses, setExpenses] = useState([]);
  const [income, setIncome] = useState([]);

  const totals = useMemo(()=>{
    const totalExpense = expenses.reduce((s,e)=> s + (e.amount || 0), 0);
    const totalIncome = income.reduce((s,i)=> s + (i.amount || 0), 0);
    return {
      totalExpense,
      totalIncome,
      balance: totalIncome - totalExpense,
    };
  }, [expenses, income]);

  const load = async () => {
    setLoading(true);
    try {
      const [exp, inc] = await Promise.all([
        expenseApi.getAll ? expenseApi.getAll() : expenseApi.searchExpenses({ startDate: filters.startDate, endDate: filters.endDate }),
        incomeApi.list(),
      ]);
      const expList = exp?.data || exp?.responseData || exp || [];
      const incRaw = inc?.data || inc?.responseData || inc || [];
      const start = new Date(filters.startDate);
      const end = new Date(filters.endDate);
      setExpenses(Array.isArray(expList) ? expList.filter(e=>{
        const d = e.expenseDate ? new Date(e.expenseDate) : null;
        return d && d >= start && d <= end;
      }) : []);
      const normalizedIncome = (Array.isArray(incRaw) ? incRaw : []).map(i=>{
        let dt=null; if(Array.isArray(i.incomeDate)){const [y,m,d,h=0,min=0]=i.incomeDate; dt=new Date(y,(m||1)-1,d||1,h,min);} else if(i.incomeDate){const t=new Date(i.incomeDate); dt=isNaN(t.getTime())?null:t;}
        return { ...i, incomeDate: dt ? dt.toISOString() : null };
      }).filter(i=>{
        const d = i.incomeDate ? new Date(i.incomeDate) : null;
        return d && d >= start && d <= end;
      });
      setIncome(normalizedIncome);
    } finally {
      setLoading(false);
    }
  };

  useEffect(()=>{ load(); /* eslint-disable-next-line */ }, []);

  const onApply = () => load();

  return (
    <div className="p-6 space-y-6">
      <h1 className="text-2xl font-bold text-gray-900">Income & Expense</h1>
      <Card className="p-4">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-3 items-end">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Start</label>
            <input type="date" className="w-full border rounded-md px-3 py-2" value={filters.startDate} onChange={e=>setFilters(f=>({...f, startDate: e.target.value}))} />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">End</label>
            <input type="date" className="w-full border rounded-md px-3 py-2" value={filters.endDate} onChange={e=>setFilters(f=>({...f, endDate: e.target.value}))} />
          </div>
          <div className="md:col-span-2">
            <Button type="button" onClick={onApply}>Apply Filters</Button>
          </div>
        </div>
      </Card>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="p-4 bg-green-50">
          <div className="text-sm text-gray-600">Total Income</div>
          <div className="text-2xl font-bold text-green-700">₹ {totals.totalIncome.toFixed(2)}</div>
        </Card>
        <Card className="p-4 bg-red-50">
          <div className="text-sm text-gray-600">Total Expense</div>
          <div className="text-2xl font-bold text-red-700">₹ {totals.totalExpense.toFixed(2)}</div>
        </Card>
        <Card className="p-4 bg-blue-50">
          <div className="text-sm text-gray-600">Total Balance</div>
          <div className="text-2xl font-bold text-blue-700">₹ {totals.balance.toFixed(2)}</div>
        </Card>
      </div>

      {loading ? <LoadingSpinner /> : (
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Card className="p-4">
            <div className="text-lg font-semibold mb-2">Income</div>
            <div className="overflow-auto">
              <table className="min-w-full text-left">
                <thead>
                  <tr className="text-sm text-gray-600">
                    <th className="py-2 pr-3">Date</th>
                    <th className="py-2 pr-3">Amount</th>
                    <th className="py-2 pr-3">Category</th>
                    <th className="py-2 pr-3">Account</th>
                    <th className="py-2 pr-3">Note</th>
                  </tr>
                </thead>
                <tbody>
                  {income.map((i)=> (
                    <tr key={i.id} className="border-t">
                      <td className="py-2 pr-3">{i.incomeDate ? new Date(i.incomeDate).toLocaleDateString('en-GB') : '-'}</td>
                      <td className="py-2 pr-3">₹ {(i.amount||0).toFixed(2)}</td>
                      <td className="py-2 pr-3">{i.category || '-'}</td>
                      <td className="py-2 pr-3">{i.accountType || '-'}</td>
                      <td className="py-2 pr-3">{i.note || ''}</td>
                    </tr>
                  ))}
                  {income.length === 0 && (
                    <tr><td className="py-3 text-gray-500" colSpan={5}>No income for selected period.</td></tr>
                  )}
                </tbody>
              </table>
            </div>
          </Card>
          <Card className="p-4">
            <div className="text-lg font-semibold mb-2">Expenses</div>
            <div className="overflow-auto">
              <table className="min-w-full text-left">
                <thead>
                  <tr className="text-sm text-gray-600">
                    <th className="py-2 pr-3">Date</th>
                    <th className="py-2 pr-3">Amount</th>
                    <th className="py-2 pr-3">Category</th>
                    <th className="py-2 pr-3">Account</th>
                    <th className="py-2 pr-3">Note</th>
                  </tr>
                </thead>
                <tbody>
                  {expenses.map((e)=> (
                    <tr key={e.id} className="border-t">
                      <td className="py-2 pr-3">{e.expenseDate ? new Date(e.expenseDate).toLocaleDateString('en-GB') : '-'}</td>
                      <td className="py-2 pr-3">₹ {(e.amount||0).toFixed(2)}</td>
                      <td className="py-2 pr-3">{e.categoryName || e.category || '-'}</td>
                      <td className="py-2 pr-3">{e.accountType || '-'}</td>
                      <td className="py-2 pr-3">{e.note || ''}</td>
                    </tr>
                  ))}
                  {expenses.length === 0 && (
                    <tr><td className="py-3 text-gray-500" colSpan={5}>No expenses for selected period.</td></tr>
                  )}
                </tbody>
              </table>
            </div>
          </Card>
        </div>
      )}

      {/* Combined Pie Charts */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Card className="p-4">
          <div className="text-lg font-semibold mb-2">Income by Category</div>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie dataKey="value" nameKey="name" data={(() => {
                  const map = {};
                  income.forEach(i => { const k = i.category || 'Other'; map[k] = (map[k]||0) + (i.amount||0); });
                  return Object.entries(map).map(([name, value]) => ({ name, value })).filter(d=>d.value>0);
                })()} cx="50%" cy="50%" outerRadius={80} label />
                <Legend />
                <Tooltip formatter={(v) => new Intl.NumberFormat('en-IN',{style:'currency',currency:'INR',maximumFractionDigits:0}).format(v)} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </Card>
        <Card className="p-4">
          <div className="text-lg font-semibold mb-2">Expense by Category</div>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie dataKey="value" nameKey="name" data={(() => {
                  const map = {};
                  expenses.forEach(e => { const k = e.categoryName || e.category || 'Other'; map[k] = (map[k]||0) + (e.amount||0); });
                  return Object.entries(map).map(([name, value]) => ({ name, value })).filter(d=>d.value>0);
                })()} cx="50%" cy="50%" outerRadius={80} label />
                <Legend />
                <Tooltip formatter={(v) => new Intl.NumberFormat('en-IN',{style:'currency',currency:'INR',maximumFractionDigits:0}).format(v)} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </div>
    </div>
  );
};

export default IncomeExpensePage;


