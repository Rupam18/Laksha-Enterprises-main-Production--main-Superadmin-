/**
 * Expense Categories Manager
 */

import React, { useEffect, useMemo, useState } from 'react';
import { Card, Button, LoadingSpinner } from '../../components/common';
import expenseApi from '../../services/api/expenseApi';
import incomeCategoryApi from '../../services/api/incomeCategoryApi';

const ExpenseCategoriesPage = () => {
  const [loading, setLoading] = useState(true);
  const [categories, setCategories] = useState([]); // backend EXPENSE categories
  const [incomeCategories, setIncomeCategories] = useState([]); // local income categories (strings)
  const [newCategory, setNewCategory] = useState('');
  const [type, setType] = useState('EXPENSE'); // EXPENSE | INCOME
  const [renameOpen, setRenameOpen] = useState(false);
  const [renameValue, setRenameValue] = useState('');
  const [renameTarget, setRenameTarget] = useState(null); // { item, kind: 'EXPENSE'|'INCOME' }

  const load = async () => {
    setLoading(true);
    try {
      const resp = await expenseApi.listCategories().catch(() => ({ data: [] }));
      const data = resp?.data || resp?.responseData || [];
      const list = Array.isArray(data) ? data : [];
      setCategories(list);
      const respIncome = await incomeCategoryApi.list().catch(()=>({data:[]}));
      const income = respIncome?.data || respIncome?.responseData || [];
      setIncomeCategories(Array.isArray(income) ? income : []);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const addCategory = async () => {
    const name = (newCategory || '').trim();
    if (!name) return;
    if (type === 'EXPENSE') {
      await expenseApi.createCategory(name).catch(() => null);
      setNewCategory('');
      load();
    } else {
      const resp = await incomeCategoryApi.create(name).catch(()=>null);
      if (resp) {
        setNewCategory('');
        load();
      }
    }
  };

  const removeCategory = async (cat) => {
    if (!cat?.id) return;
    await expenseApi.deleteCategory(cat.id).catch(() => null);
    load();
  };

  const removeIncomeCategory = async (cat) => {
    const id = cat?.id;
    if (!id) return;
    await incomeCategoryApi.remove(id).catch(()=>null);
    load();
  };

  const headerTabs = useMemo(() => (
    <div className="flex items-center justify-between">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Category Manager</h1>
        <p className="mt-2 text-gray-600">Create and manage expense and income categories.</p>
      </div>
      <div className="inline-flex items-center rounded-lg border border-gray-200 bg-white p-1">
        <button
          type="button"
          onClick={() => setType('EXPENSE')}
          className={`px-3 py-1.5 text-sm font-medium rounded-md ${type==='EXPENSE' ? 'bg-gray-900 text-white' : 'text-gray-700 hover:bg-gray-100'}`}
        >Expense</button>
        <button
          type="button"
          onClick={() => setType('INCOME')}
          className={`px-3 py-1.5 text-sm font-medium rounded-md ${type==='INCOME' ? 'bg-gray-900 text-white' : 'text-gray-700 hover:bg-gray-100'}`}
        >Income</button>
      </div>
    </div>
  ), [type, incomeCategories]);

  const openRename = (item, kind) => {
    setRenameTarget({ item, kind });
    setRenameValue(item?.categoryName || '');
    setRenameOpen(true);
  };

  const submitRename = async () => {
    const name = (renameValue || '').trim();
    if (!name || !renameTarget) { setRenameOpen(false); return; }
    try {
      if (renameTarget.kind === 'EXPENSE') {
        await expenseApi.updateCategory(renameTarget.item.id, {
          categoryName: name,
          description: renameTarget.item.description ?? null,
          isActive: renameTarget.item.isActive !== false,
        }).catch(() => null);
      } else {
        await incomeCategoryApi.update(renameTarget.item.id, {
          categoryName: name,
          description: renameTarget.item.description ?? null,
          isActive: renameTarget.item.isActive !== false,
        }).catch(() => null);
      }
      setRenameOpen(false);
      setRenameTarget(null);
      setRenameValue('');
      load();
    } finally {}
  };

  return (
    <div className="space-y-6 p-6">
      {headerTabs}

      <Card className="p-4">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 items-end">
          <div className="md:col-span-2">
            <label className="block text-sm font-medium text-gray-700 mb-1">New {type === 'EXPENSE' ? 'expense' : 'income'} category</label>
            <input type="text" className="w-full border rounded-md px-3 py-2 text-gray-900 placeholder-gray-400" placeholder={type==='EXPENSE' ? 'e.g., Fuel, Rent, Maintenance' : 'e.g., Sales, Interest, Refunds'} value={newCategory} onChange={e => setNewCategory(e.target.value)} />
          </div>
          <div className="flex gap-2">
            <Button onClick={addCategory}>Add</Button>
            <Button variant="outline" onClick={load}>Refresh</Button>
          </div>
        </div>
      </Card>

      {/* Expense section */}
      {type === 'EXPENSE' && (
        <Card>
          <div className="px-6 py-4 border-b border-gray-200 flex items-center justify-between">
            <h3 className="text-lg font-semibold text-gray-900">Expense Categories</h3>
            <span className="text-xs px-2 py-1 rounded-full bg-gray-100 text-gray-700">{categories.length} total</span>
          </div>
          <div className="p-4">
            {loading ? (
              <div className="flex justify-center py-8"><LoadingSpinner size="md" text="Loading categories..." /></div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                {categories.map((c, idx) => (
                  <div key={idx} className="border rounded-lg p-4 hover:shadow-sm transition bg-white">
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 min-w-0">
                        <div className={`font-medium text-base truncate ${c.isActive === false ? 'text-gray-400 line-through' : 'text-gray-900'}`}>{c.categoryName || c}</div>
                        <span className={`shrink-0 text-[10px] px-1.5 py-0.5 rounded-full border ${c.isActive === false ? 'bg-gray-50 text-gray-500 border-gray-200' : 'bg-green-50 text-green-700 border-green-200'}`}>
                          {c.isActive === false ? 'Inactive' : 'Active'}
                        </span>
                      </div>
                      {c.description ? <div className="text-xs text-gray-500 mt-1 truncate">{c.description}</div> : null}
                    </div>
                    <div className="mt-3 grid grid-cols-3 gap-2 sm:flex sm:flex-wrap">
                      <Button variant="outline" onClick={() => openRename(c, 'EXPENSE')}>Rename</Button>
                    </div>
                  </div>
                ))}
                {!loading && categories.length === 0 && (
                  <div className="text-gray-500 text-sm">No expense categories yet</div>
                )}
              </div>
            )}
          </div>
        </Card>
      )}

      {/* Income section */}
      {type === 'INCOME' && (
        <Card>
          <div className="px-6 py-4 border-b border-gray-200 flex items-center justify-between">
            <h3 className="text-lg font-semibold text-gray-900">Income Categories</h3>
            <span className="text-xs px-2 py-1 rounded-full bg-gray-100 text-gray-700">{incomeCategories.length} total</span>
          </div>
          <div className="p-4">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
              {incomeCategories.map((c, idx) => (
                <div key={idx} className="border rounded-lg p-4 hover:shadow-sm transition bg-white">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 min-w-0">
                      <div className="font-medium text-gray-900 truncate">{c.categoryName || c}</div>
                      <span className={`shrink-0 text-[10px] px-1.5 py-0.5 rounded-full border ${c.isActive === false ? 'bg-gray-50 text-gray-500 border-gray-200' : 'bg-green-50 text-green-700 border-green-200'}`}>
                        {c.isActive === false ? 'Inactive' : 'Active'}
                      </span>
                    </div>
                    {c.description ? <div className="text-xs text-gray-500 mt-1 truncate">{c.description}</div> : null}
                  </div>
                  <div className="mt-3 grid grid-cols-3 gap-2 sm:flex sm:flex-wrap">
                    <Button variant="outline" onClick={() => openRename(c, 'INCOME')}>Rename</Button>
                  </div>
                </div>
              ))}
              {incomeCategories.length === 0 && (
                <div className="text-gray-500 text-sm">No income categories yet</div>
              )}
            </div>
          </div>
        </Card>
      )}

      {renameOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
          <div className="bg-white rounded-lg shadow-lg w-full max-w-md p-6">
            <h4 className="text-lg font-semibold text-gray-900 mb-4">Rename {renameTarget?.kind === 'INCOME' ? 'Income' : 'Expense'} Category</h4>
            <input
              type="text"
              className="w-full border rounded-md px-3 py-2 text-gray-900 placeholder-gray-400"
              value={renameValue}
              onChange={e => setRenameValue(e.target.value)}
              placeholder="Enter category name"
              autoFocus
            />
            <div className="mt-4 flex justify-end gap-2">
              <Button variant="outline" onClick={() => { setRenameOpen(false); setRenameTarget(null); }}>Cancel</Button>
              <Button onClick={submitRename}>Save</Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ExpenseCategoriesPage;


