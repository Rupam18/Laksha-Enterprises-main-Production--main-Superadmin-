/**
 * Expense Form Page
 * Form for creating/editing expenses
 */

import React, { useEffect, useState } from 'react';
import { Card, Button, LoadingSpinner } from '../../components/common';
import expenseApi from '../../services/api/expenseApi';

const ExpenseForm = () => {
  const [loading, setLoading] = useState(false);
  const [categories, setCategories] = useState([]);
  const [newCat, setNewCat] = useState('');
  const [form, setForm] = useState({
    date: new Date().toISOString().slice(0,10),
    category: '',
    description: '',
    amount: '',
    accountType: 'CASH',
    note: '',
    file: null,
  });

  useEffect(() => {
    const loadCats = async () => {
      try {
        const resp = await expenseApi.listCategories().catch(() => null);
        const data = resp?.data || resp?.responseData || [];
        if (Array.isArray(data)) setCategories(data);
      } catch {}
    };
    loadCats();
  }, []);

  const submit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const toLocal = (dStr) => {
        const d = new Date(dStr);
        return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0,19);
      };
      const payload = {
        expenseDate: toLocal(form.date),
        categoryId: Number(form.category),
        description: form.description,
        amount: Number(form.amount || 0),
        accountType: form.accountType,
        note: form.note || undefined,
      };
      // If file present, use multipart else json
      if (form.file) {
        const fd = new FormData();
        Object.entries(payload).forEach(([k,v]) => v!==undefined && fd.append(k, v));
        fd.append('file', form.file);
        await expenseApi.createMultipart(fd);
      } else {
        await expenseApi.create(payload);
      }
      window.history.back();
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-6 space-y-6">
      <h1 className="text-2xl font-bold text-gray-900">Add Expense</h1>
      <Card className="p-6">
        <form onSubmit={submit} className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Date</label>
            <input type="date" className="w-full border rounded-md px-3 py-2 text-gray-900 placeholder-gray-400" value={form.date} onChange={e => setForm(f => ({ ...f, date: e.target.value }))} required />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Category</label>
            <div className="relative">
              <select className="w-full border rounded-md px-3 py-2 text-gray-900 pr-24" value={form.category} onChange={e => setForm(f => ({ ...f, category: e.target.value }))} required>
                <option value="">Select category</option>
                {categories.map(c => (<option key={c.id || c} value={c.id || c}>{c.categoryName || c}</option>))}
                <option value="__add__">+ Add new category…</option>
              </select>
              {form.category === '__add__' && (
                <div className="absolute top-11 left-0 right-0 z-20 bg-white border rounded-md p-3 shadow-lg">
                  <div className="flex gap-2">
                    <input className="flex-1 border rounded-md px-3 py-2 text-gray-900 placeholder-gray-400" placeholder="New category name" value={newCat} onChange={e=>setNewCat(e.target.value)} />
                    <Button type="button" onClick={async ()=>{
                      const name = (newCat||'').trim();
                      if(!name) return;
                      try {
                        const resp = await expenseApi.createCategory(name);
                        const created = resp?.data || resp?.responseData || resp;
                        setCategories(prev => [...prev, created]);
                        setForm(f=>({...f, category: created?.id || ''}));
                        setNewCat('');
                      } catch(_) {}
                    }}>Save</Button>
                    <Button variant="outline" type="button" onClick={()=>{ setForm(f=>({...f, category: ''})); setNewCat(''); }}>Cancel</Button>
                  </div>
                </div>
              )}
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Account</label>
            <select className="w-full border rounded-md px-3 py-2 text-gray-900" value={form.accountType} onChange={e=>setForm(f=>({...f, accountType: e.target.value}))}>
              <option value="CASH">Cash</option>
              <option value="BANK">Bank</option>
              <option value="CARD">Card</option>
            </select>
          </div>
          <div className="md:col-span-2">
            <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
              <input type="text" className="w-full border rounded-md px-3 py-2 text-gray-900 placeholder-gray-400" value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))} placeholder="Describe the expense" />
          </div>
          <div className="md:col-span-2">
            <label className="block text-sm font-medium text-gray-700 mb-1">Note</label>
            <input type="text" className="w-full border rounded-md px-3 py-2" value={form.note} onChange={e=>setForm(f=>({...f, note: e.target.value}))} placeholder="Internal note" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Amount (INR)</label>
            <input type="number" step="0.01" className="w-full border rounded-md px-3 py-2 text-gray-900 placeholder-gray-400" value={form.amount} onChange={e => setForm(f => ({ ...f, amount: e.target.value }))} required />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Upload Invoice</label>
            <input type="file" accept="image/*,application/pdf" onChange={e=>setForm(f=>({...f, file: e.target.files?.[0]||null}))} />
          </div>
          <div className="md:col-span-2 flex gap-3 mt-2">
            <Button type="submit" disabled={loading}>{loading ? 'Saving...' : 'Save Expense'}</Button>
            <Button variant="outline" type="button" onClick={() => window.history.back()}>Cancel</Button>
          </div>
        </form>
      </Card>
    </div>
  );
};

export default ExpenseForm;
