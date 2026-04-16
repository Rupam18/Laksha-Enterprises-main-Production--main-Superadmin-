import React, { useEffect, useState } from 'react';
import { Table, Button, Input, Card, LoadingSpinner } from '../../components/common';
import Modal from '../../components/common/Modal';
import retailSalesApi from '../../services/api/retailSalesApi';
import { API_ENDPOINTS } from '../../services/apiEndpoints';
import { useNavigate } from 'react-router-dom';
import useCustomer from '../../hooks/useCustomer';
import { SearchableSelect } from '../../components/forms';

const RetailSalesListPage = () => {
  const { customers, loadCustomers } = useCustomer();
  const navigate = useNavigate();
  const [confirm, setConfirm] = useState({ open: false, row: null });
  const [loading, setLoading] = useState(false);
  const [list, setList] = useState([]);
  const [search, setSearch] = useState('');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [customerId, setCustomerId] = useState('');
  const [payOpen, setPayOpen] = useState(false);
  const [payForm, setPayForm] = useState({ retailSaleId: null, paymentDate: new Date().toISOString().slice(0,10), paymentAmount: '', paymentMode: 'Cash', referenceNumber: '', remarks: '' });

  const formatDate = (value) => {
    if (!value) return '-';
    let d = null;
    if (Array.isArray(value)) {
      const [y, m, day, hh = 0, mm = 0, ss = 0] = value;
      if (y && m && day) d = new Date(y, m - 1, day, hh, mm, ss);
    } else if (typeof value === 'string' || value instanceof Date) {
      d = new Date(value);
      if (isNaN(d)) {
        try {
          const trimmed = String(value).replace(/Z$/, '').replace(/\..*$/, '');
          d = new Date(trimmed);
        } catch (_) {}
      }
    }
    return d && !isNaN(d) ? d.toLocaleDateString('en-GB') : '-';
  };

  const formatCurrency = (amount) => new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 2 }).format(amount ?? 0);

  // Generate invoice handler
  const handleGenerateInvoice = async (saleId) => {
    try {
      // Try backend API first
      try {
        const response = await retailSalesApi.generateInvoice(saleId);
        const invoiceText = response?.data || response?.responseData || response;
        
        // Create a new window with the invoice
        const newWindow = window.open('', '_blank', 'width=800,height=600');
        newWindow.document.write(`
          <html>
            <head>
              <title>Retail Sale Invoice - ${saleId}</title>
              <style>
                body { font-family: monospace; padding: 20px; line-height: 1.6; }
                pre { white-space: pre-wrap; }
              </style>
            </head>
            <body>
              <pre>${invoiceText}</pre>
              <br><br>
              <button onclick="window.print()">Print Invoice</button>
              <button onclick="window.close()">Close</button>
            </body>
          </html>
        `);
        newWindow.document.close();
        return;
      } catch (backendError) {
        console.log('Backend invoice generation not available, using client-side generation');
      }

      // Fallback to client-side invoice generation
      // First get the sale data
      const saleResponse = await retailSalesApi.getById(saleId);
      const saleData = saleResponse?.data || saleResponse;
      
      if (!saleData) {
        throw new Error('Could not load sale data for invoice generation');
      }

      const invoiceText = generateClientSideInvoice(saleData, saleId);
      
      // Create a new window with the invoice
      const newWindow = window.open('', '_blank', 'width=800,height=600');
      newWindow.document.write(`
        <html>
          <head>
            <title>Retail Sale Invoice - ${saleId}</title>
            <style>
              body { font-family: monospace; padding: 20px; line-height: 1.6; }
              pre { white-space: pre-wrap; }
            </style>
          </head>
          <body>
            <pre>${invoiceText}</pre>
            <br><br>
            <button onclick="window.print()">Print Invoice</button>
            <button onclick="window.close()">Close</button>
          </body>
        </html>
      `);
      newWindow.document.close();
    } catch (error) {
      console.error('Error generating retail sale invoice:', error);
      alert('Error generating retail sale invoice: ' + (error.message || 'Something went wrong'));
    }
  };

  // Client-side invoice generation
  const generateClientSideInvoice = (saleData, saleId) => {
    const currentDate = new Date().toLocaleDateString('en-IN');
    const saleDate = formatDate(saleData.saleDate);
    const customerName = customers.find(c => String(c.id) === String(saleData.customerId))?.name || 'N/A';
    
    return `
================================================================================
                              RETAIL SALE INVOICE
================================================================================

Invoice No: RSL-${saleId}                         Date: ${currentDate}
Sale Date: ${saleDate}

--------------------------------------------------------------------------------
BUYER INFORMATION
--------------------------------------------------------------------------------
Buyer Name: ${customerName}
Customer ID: ${saleData.customerId || 'N/A'}

--------------------------------------------------------------------------------
SALE DETAILS
--------------------------------------------------------------------------------
Quantity:           ${(Number(saleData.quantity || 0)).toLocaleString()} units
Total Weight:       ${saleData.totalWeight || 0} kg
Paper Rate:         ${formatCurrency(saleData.paperRate || 0)}
Minus Rate:         ${formatCurrency(saleData.minusRate || 0)}
Effective Rate:     ${formatCurrency((saleData.paperRate || 0) - (saleData.minusRate || 0))}
LIF Rate:           ${formatCurrency(saleData.lifRate || 0)}

--------------------------------------------------------------------------------
AMOUNT BREAKDOWN
--------------------------------------------------------------------------------
Total Amount:       ${formatCurrency(saleData.saleAmount || 0)}
Profit:             ${formatCurrency(saleData.profit || 0)}

--------------------------------------------------------------------------------
PAYMENT INFORMATION
--------------------------------------------------------------------------------
Total Amount:       ${formatCurrency(saleData.saleAmount || 0)}
Amount Paid:        ${formatCurrency(saleData.paidAmount || 0)}
Balance Due:        ${formatCurrency(saleData.balanceAmount || 0)}
Payment Status:     ${String(saleData.paymentStatus || 'PENDING').toUpperCase()}

================================================================================
                        Thank you for your business!
================================================================================

Generated on: ${currentDate}
    `;
  };

  useEffect(() => {
    loadCustomers();
  }, [loadCustomers]);

  const load = async () => {
    setLoading(true);
    try {
      const resp = await retailSalesApi.getAll();
      const data = Array.isArray(resp?.data) ? resp.data : (resp?.content || []);
      setList(data.map(s => ({
        id: s.id,
        date: s.saleDate,
        customerId: s.customerId,
        quantity: s.quantity,
        totalWeight: s.totalWeight,
        paperRate: s.paperRate,
        minusRate: s.minusRate,
        actualRate: s.actualRate,
        amount: s.amount,
        lifRate: s.lifRate,
        lifAmount: s.lifAmount,
        difference: s.difference,
        effectiveRate: Math.max(Number(s.paperRate||0) - Number(s.minusRate||0), 0),
        saleAmount: s.saleAmount,
        paidAmount: s.paidAmount,
        balanceAmount: s.balanceAmount,
        paymentStatus: s.paymentStatus,
      })));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const markPaid = async (row) => {
    try {
      const resp = await retailSalesApi.getById(row.id);
      const dto = resp?.data || resp;
      if (!dto) return;
      await retailSalesApi.update(row.id, {
        ...dto,
        paidAmount: dto.saleAmount,
        balanceAmount: 0,
        paymentStatus: 'PAID',
      });
      await load();
    } catch (_) {}
  };

  const filtered = list.filter(item => {
    const custName = customers.find(c => String(c.id) === String(item.customerId))?.name || '';
    const textOk = !search || custName.toLowerCase().includes(search.toLowerCase()) || String(item.id).includes(search);
    const custOk = !customerId || String(item.customerId) === String(customerId);
    const fromOk = !dateFrom || new Date(item.date) >= new Date(dateFrom);
    const toOk = !dateTo || new Date(item.date) <= new Date(dateTo);
    return textOk && custOk && fromOk && toOk;
  });

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-xl font-semibold">Retail Sales</h2>
        <div className="flex gap-2">
          <Button onClick={() => navigate('/sales/new-retail')}>New Retail Sale</Button>
          <Button variant="outline" onClick={() => navigate('/reports')}>Reports</Button>
        </div>
      </div>
      <Card className="mb-4 p-4">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-6 gap-3">
          <Input placeholder="Search sales..." value={search} onChange={v => setSearch(v)} />
          <SearchableSelect
            options={[{ value: '', label: 'All Buyers' }, ...customers.map(c => ({ value: c.id, label: c.name }))]}
            value={customerId}
            onChange={v => setCustomerId(v)}
            placeholder="Filter by buyer"
            searchable
          />
          <Input type="date" value={dateFrom} onChange={v => setDateFrom(v)} />
          <Input type="date" value={dateTo} onChange={v => setDateTo(v)} />
          <div className="col-span-1 lg:col-span-2 flex items-center justify-end gap-2">
            <Button onClick={load}>Refresh</Button>
            <Button variant="outline" onClick={() => { setSearch(''); setCustomerId(''); setDateFrom(''); setDateTo(''); }}>Clear</Button>
          </div>
        </div>
      </Card>
      {loading ? (
        <LoadingSpinner />
      ) : (
        <>
        <Table
          columns={[
            { key: 'date', title: 'Date', render: (v) => formatDate(v) },
            { key: 'customerId', title: 'Buyer', render: (_, row) => {
              const customer = customers.find(c => String(c.id) === String(row.customerId));
              return customer?.name || `Customer ${row.customerId}`;
            }},
            { key: 'purchaseReference', title: 'Purchase', render: (value) => value ? (
              <span className="text-xs text-blue-600 bg-blue-50 px-2 py-1 rounded">{value}</span>
            ) : (
              <span className="text-xs text-gray-400">No link</span>
            )},
            { key: 'quantity', title: 'Quantity' },
            { key: 'totalWeight', title: 'Weight', render: (value) => `${Number(value||0).toFixed(2)} kg` },
            { key: 'paperRate', title: 'Paper Rate', render: (value) => formatCurrency(value||0) },
            { key: 'minusRate', title: 'Minus', render: (value) => formatCurrency(value||0) },
            { key: 'actualRate', title: 'Actual Rate', render: (value) => formatCurrency(value||0) },
            { key: 'amount', title: 'Amount', render: (v) => <span className="font-semibold text-blue-600">{formatCurrency(v || 0)}</span> },
            { key: 'lifRate', title: 'LIF Rate', render: (value) => formatCurrency(value||0) },
            { key: 'lifAmount', title: 'LIF Amount', render: (v) => formatCurrency(v || 0) },
            { key: 'difference', title: 'Diff', render: (v) => <span className={`font-semibold ${Number(v || 0) >= 0 ? 'text-green-600' : 'text-red-600'}`}>{formatCurrency(v || 0)}</span> },
            { key: 'difference', title: 'Profit', render: (v) => <span className={`font-semibold ${Number(v || 0) >= 0 ? 'text-green-600' : 'text-red-600'}`}>{formatCurrency(v || 0)}</span> },
            { key: 'paymentStatus', title: 'Payment', render: (value) => String(value || '').toLowerCase() },
            { key: 'actions', title: 'Actions', render: (_, row) => (
              <div className="flex gap-2">
                <Button size="sm" onClick={() => navigate(`/sales/retail/${row.id}`)}>View</Button>
                <Button size="sm" variant="secondary" onClick={() => navigate(`/sales/retail/${row.id}/edit`)}>Edit</Button>
                <Button size="sm" variant="outline" onClick={() => handleGenerateInvoice(row.id)}>Generate Invoice</Button>
                <Button size="sm" variant="outline" onClick={() => setConfirm({ open: true, row })}>Delete</Button>
                <Button size="sm" onClick={() => { setPayForm({ ...payForm, retailSaleId: row.id }); setPayOpen(true); }}>Add Payment</Button>
              </div>
            )},
          ]}
          data={filtered}
        />
        <Card className="mt-4 p-4">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 text-sm">
            <div>
              <div className="text-gray-500">Total Records</div>
              <div className="font-semibold">{filtered.length}</div>
            </div>
            <div>
              <div className="text-gray-500">Total Amount</div>
              <div className="font-semibold">{filtered.reduce((s, r) => s + Number(r.saleAmount||0), 0).toFixed(2)}</div>
            </div>
            <div>
              <div className="text-gray-500">Total Paid</div>
              <div className="font-semibold">{filtered.reduce((s, r) => s + Number(r.paidAmount||0), 0).toFixed(2)}</div>
            </div>
            <div>
              <div className="text-gray-500">Total Balance</div>
              <div className="font-semibold">{filtered.reduce((s, r) => s + Number(r.balanceAmount||0), 0).toFixed(2)}</div>
            </div>
          </div>
        </Card>
        </>
      )}

      <Modal isOpen={payOpen} onClose={() => setPayOpen(false)} title="Add Retail Payment">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <div>
            <label className="block text-sm text-gray-600 mb-1">Date</label>
            <Input type="date" value={payForm.paymentDate} onChange={v => setPayForm(prev => ({ ...prev, paymentDate: v }))} />
          </div>
          <div>
            <label className="block text-sm text-gray-600 mb-1">Amount</label>
            <Input type="number" value={payForm.paymentAmount} onChange={v => setPayForm(prev => ({ ...prev, paymentAmount: v }))} />
          </div>
          <div>
            <label className="block text-sm text-gray-600 mb-1">Mode</label>
            <Input value={payForm.paymentMode} onChange={v => setPayForm(prev => ({ ...prev, paymentMode: v }))} />
          </div>
          <div>
            <label className="block text-sm text-gray-600 mb-1">Reference</label>
            <Input value={payForm.referenceNumber} onChange={v => setPayForm(prev => ({ ...prev, referenceNumber: v }))} />
          </div>
          <div className="md:col-span-2">
            <label className="block text-sm text-gray-600 mb-1">Remarks</label>
            <Input value={payForm.remarks} onChange={v => setPayForm(prev => ({ ...prev, remarks: v }))} />
          </div>
        </div>
        <div className="mt-4 flex justify-end gap-2">
          <Button variant="secondary" onClick={() => setPayOpen(false)}>Cancel</Button>
          <Button onClick={async () => {
            try {
              await fetch(API_ENDPOINTS.RETAIL_SALE_PAYMENTS.BASE, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ ...payForm, paymentAmount: Number(payForm.paymentAmount), retailSaleId: payForm.retailSaleId })
              });
              setPayOpen(false);
              await load();
            } catch (e) {}
          }}>Save Payment</Button>
        </div>
      </Modal>

      {/* Delete confirm */}
      <Modal isOpen={confirm.open} onClose={() => setConfirm({ open: false, row: null, action: null })} title={confirm.action === 'markPaid' ? 'Mark as Paid' : 'Delete Retail Sale'}>
        <p className="mb-4">{confirm.action === 'markPaid' ? `Mark sale #${confirm.row?.id} as fully paid?` : `Are you sure you want to delete sale #${confirm.row?.id}?`}</p>
        <div className="flex justify-end gap-2">
          <Button variant="secondary" onClick={() => setConfirm({ open: false, row: null, action: null })}>Cancel</Button>
          {confirm.action === 'markPaid' ? (
            <Button onClick={async () => { await markPaid(confirm.row); setConfirm({ open: false, row: null, action: null }); }}>Confirm</Button>
          ) : (
            <Button variant="danger" onClick={async () => {
              if (!confirm.row) return;
              try {
                await retailSalesApi.delete(confirm.row.id);
                setConfirm({ open: false, row: null, action: null });
                await load();
              } catch (_) {}
            }}>Delete</Button>
          )}
        </div>
      </Modal>
    </div>
  );
};

export default RetailSalesListPage;


