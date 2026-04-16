import React, { useEffect, useState } from 'react';
import { Card, Button } from '../../components/common';
import incomeApi from '../../services/api/incomeApi';
import incomeCategoryApi from '../../services/api/incomeCategoryApi';
import expenseApi from '../../services/api/expenseApi';

const AddIncomePage = () => {
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    date: new Date().toISOString().slice(0,10),
    amount: '',
    category: 'Sales', // Default to Sales instead of Customer Payment
    accountType: 'CASH',
    note: '',
    description: '',
    file: null,
  });
  const [categories, setCategories] = useState([]);

  useEffect(()=>{
    (async()=>{
      try {
        const resp = await incomeCategoryApi.list().catch(()=>({data:[]}));
        const data = resp?.data || resp?.responseData || [];
        let categoryList = Array.isArray(data) ? data : [];
        
        // Ensure "Sales" is always available as a category
        const hasSales = categoryList.some(c => (c.categoryName || c) === 'Sales');
        if (!hasSales) {
          categoryList = ['Sales', ...categoryList];
        }
        
        console.log('Available income categories:', categoryList);
        setCategories(categoryList);
      } catch (e) {
        console.error('Error loading income categories:', e);
        // Fallback to default categories
        setCategories(['Sales', 'Customer Payment', 'Interest', 'Other']);
      }
    })();
  },[]);

  const submit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const payload = {
        incomeDate: new Date(new Date(form.date).getTime() - new Date().getTimezoneOffset()*60000).toISOString().slice(0,19),
        amount: Number(form.amount||0),
        category: form.category,
        accountType: form.accountType,
        note: form.note || undefined,
        description: form.description || undefined,
      };
      
      // Debug: Log what we're sending
      console.log('Income form data:', form);
      console.log('Income payload being sent:', payload);
      
      if (form.file) {
        const fd = new FormData();
        fd.append('payload', new Blob([JSON.stringify(payload)], { type: 'application/json' }));
        fd.append('file', form.file);
        await incomeApi.createMultipart(fd);
      } else {
        await incomeApi.create(payload);
      }
      window.history.back();
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-6 space-y-6">
      <h1 className="text-2xl font-bold text-gray-900">Add Income</h1>
      <Card className="p-6">
        <form onSubmit={submit} className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Date</label>
            <input type="date" className="w-full border rounded-md px-3 py-2 text-gray-900 placeholder-gray-400" value={form.date} onChange={e=>setForm(f=>({...f, date: e.target.value}))} required />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Amount (₹)</label>
            <input type="number" step="0.01" className="w-full border rounded-md px-3 py-2 text-gray-900 placeholder-gray-400" value={form.amount} onChange={e=>setForm(f=>({...f, amount: e.target.value}))} required />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Category</label>
            <select className="w-full border rounded-md px-3 py-2 text-gray-900" value={form.category} onChange={e=>setForm(f=>({...f, category: e.target.value}))}>
              {categories.map((c, idx) => {
                const value = typeof c === 'string' ? c : (c.categoryName || c.name || c);
                const label = typeof c === 'string' ? c : (c.categoryName || c.name || c);
                return (
                  <option key={c.id || idx} value={value}>{label}</option>
                );
              })}
            </select>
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
            <label className="block text-sm font-medium text-gray-700 mb-1">Note</label>
            <input type="text" className="w-full border rounded-md px-3 py-2 text-gray-900 placeholder-gray-400" value={form.note} onChange={e=>setForm(f=>({...f, note: e.target.value}))} />
          </div>
          <div className="md:col-span-2">
            <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
            <input type="text" className="w-full border rounded-md px-3 py-2 text-gray-900 placeholder-gray-400" value={form.description} onChange={e=>setForm(f=>({...f, description: e.target.value}))} />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Upload Document</label>
            <input type="file" accept="image/*,application/pdf" onChange={e=>setForm(f=>({...f, file: e.target.files?.[0]||null}))} />
          </div>
          <div className="md:col-span-2 flex gap-3 mt-2">
            <Button type="submit" disabled={loading}>{loading ? 'Saving...' : 'Save'}</Button>
            <Button variant="outline" type="button" onClick={()=>window.history.back()}>Cancel</Button>
          </div>
        </form>
      </Card>
    </div>
  );
};

export default AddIncomePage;


