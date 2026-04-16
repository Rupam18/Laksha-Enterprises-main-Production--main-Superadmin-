import React, { useEffect, useState, useMemo } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Card, Button, LoadingSpinner, Input } from '../../components/common';
import { FormGroup, SearchableSelect } from '../../components/forms';
import retailSalesApi from '../../services/api/retailSalesApi';
import retailSalePaymentApi from '../../services/api/retailSalePaymentApi';
import useCustomer from '../../hooks/useCustomer';
import { exportSalePaymentLedgerToExcel } from '../../utils/excelExport';

const RetailSalesDetailPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { customers, loadCustomers } = useCustomer();
  const [loading, setLoading] = useState(false);
  const [sale, setSale] = useState(null);
  const [payments, setPayments] = useState([]);
  const [loadingPayments, setLoadingPayments] = useState(false);
  const [addingPayment, setAddingPayment] = useState(false);
  const [paymentForm, setPaymentForm] = useState({
    paymentAmount: '',
    paymentDate: new Date().toISOString().split('T')[0],
    paymentMode: 'CASH',
    referenceNumber: '',
    remarks: '',
  });

  // Helpers aligned with wholesale detail page
  const formatCurrency = amount => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(amount ?? 0);
  };

  const handleExportPaymentLedger = () => {
    if (!sale || !payments) return;
    
    const saleInfo = {
      saleId: sale.id,
      customerName: sale.customer?.name || 'N/A',
      saleDate: sale.date,
      totalAmount: sale.totalAmount || 0,
      paidAmount: payments.reduce((sum, p) => sum + (p.paymentAmount || 0), 0),
      balanceAmount: (sale.totalAmount || 0) - payments.reduce((sum, p) => sum + (p.paymentAmount || 0), 0),
      paymentStatus: sale.paymentStatus || 'PENDING'
    };
    
    exportSalePaymentLedgerToExcel(payments, saleInfo, 'retail');
  };

  // Helper function to parse minus rate with + functionality
  const parseMinusRate = (minusRateStr) => {
    if (!minusRateStr) return { value: 0, isAddition: false };
    
    const str = String(minusRateStr).trim();
    if (str.endsWith('+')) {
      // Remove the + and parse the number
      const value = parseFloat(str.slice(0, -1)) || 0;
      return { value, isAddition: true };
    } else {
      // Normal minus rate (subtract from paper rate)
      const value = parseFloat(str) || 0;
      return { value, isAddition: false };
    }
  };
  const formatDate = value => {
    if (!value) return '-';
    let d = null;
    if (Array.isArray(value)) {
      const [y, m, day, hh = 0, mm = 0, ss = 0] = value;
      if (y && m && day) d = new Date(y, m - 1, day, hh, mm, ss);
    } else {
      d = new Date(value);
    }
    return d && !isNaN(d) ? d.toLocaleDateString('en-GB') : '-';
  };
  const getStatusBadge = status => {
    const statusClasses = {
      completed: 'bg-green-100 text-green-800',
      pending: 'bg-yellow-100 text-yellow-800',
      confirmed: 'bg-blue-100 text-blue-800',
      delivered: 'bg-purple-100 text-purple-800',
      cancelled: 'bg-red-100 text-red-800',
    };
    const key = String(status || 'completed').toLowerCase();
    return (
      <span className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium ${statusClasses[key] || statusClasses.completed}`}>
        {key.charAt(0).toUpperCase() + key.slice(1)}
      </span>
    );
  };
  const getPaymentStatusBadge = status => {
    const statusClasses = {
      paid: 'bg-green-100 text-green-800',
      pending: 'bg-yellow-100 text-yellow-800',
      partial: 'bg-blue-100 text-blue-800',
      overdue: 'bg-red-100 text-red-800',
    };
    const key = String(status || 'PENDING').toLowerCase();
    return (
      <span className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium ${statusClasses[key] || statusClasses.pending}`}>
        {key.charAt(0).toUpperCase() + key.slice(1)}
      </span>
    );
  };

  useEffect(() => {
    loadCustomers();
  }, [loadCustomers]);

  useEffect(() => {
    const load = async () => {
      if (!id) return;
      
      setLoading(true);
      try {
        const resp = await retailSalesApi.getById(id);
        const dto = resp?.data || resp;
        // Normalize retail fields similar to wholesale
        const quantity = dto?.quantity != null ? Number(dto.quantity) : 0;
        const totalWeight = dto?.totalWeight != null ? Number(dto.totalWeight) : 0;
        const paperRate = dto?.paperRate != null ? Number(dto.paperRate) : 0;
        const minusRate = dto?.minusRate != null ? Number(dto.minusRate) : null;
        const lifRate = dto?.lifRate != null ? Number(dto.lifRate) : null;
        
        // Parse minus rate with + functionality using minusRateStr if available
        const minusRateParsed = parseMinusRate(dto?.minusRateStr || dto?.minusRate);
        
        // New calculated fields with + functionality
        const actualRate = dto?.actualRate != null ? Number(dto.actualRate) : 
          (minusRateParsed.isAddition 
            ? paperRate + minusRateParsed.value  // Add if ends with +
            : paperRate - minusRateParsed.value); // Subtract normally
        const amount = dto?.amount != null ? Number(dto.amount) : (actualRate * totalWeight);
        const lifAmount = dto?.lifAmount != null ? Number(dto.lifAmount) : ((lifRate || 0) * totalWeight);
        const difference = dto?.difference != null ? Number(dto.difference) : (amount - lifAmount);
        
        const unitPrice = minusRate != null ? minusRate : null;
        // Use amount (actualRate * totalWeight) instead of saleAmount
        const totalSaleAmount = amount; // This is the correct total amount
        const paidAmount = dto?.paidAmount != null ? Number(dto.paidAmount) : 0;
        const balanceAmount = Math.max(totalSaleAmount - paidAmount, 0);
        const profit = dto?.profit != null ? Number(dto.profit) : difference;
        
        const normalized = {
          id: dto?.id,
          customerId: dto?.customerId,
          date: dto?.saleDate,
          quantity,
          unitPrice,
          totalAmount: totalSaleAmount,
          paymentStatus: (dto?.paymentStatus || 'PENDING').toString().toLowerCase(),
          status: 'completed',
          customer: {
            id: dto?.customerId,
            name: dto?.customerName || `Customer ${dto?.customerId || 'Unknown'}`,
            creditLimit: 0,
            outstandingBalance: balanceAmount,
            paymentTerms: dto?.paymentTerms || 'Net 30',
          },
          // Original fields
          paperRate,
          minusRate,
          lifRate,
          // New calculated fields
          actualRate,
          amount,
          lifAmount,
          difference,
          paperRate: dto?.paperRate != null ? Number(dto.paperRate) : null,
          totalWeight,
          paidAmount,
          balanceAmount,
          profit,
        };
        setSale(normalized);
      } finally {
        setLoading(false);
      }
    };
    
    load();
  }, [id]);

  // Update customer name when customers are loaded
  useEffect(() => {
    if (sale && customers.length > 0 && sale.customerId) {
      const customerData = customers.find(c => String(c.id) === String(sale.customerId));
      if (customerData && customerData.name && customerData.name !== sale.customer?.name) {
        setSale(prev => ({
          ...prev,
          customer: {
            ...prev.customer,
            name: customerData.name,
            creditLimit: customerData.creditLimit || 0,
            paymentTerms: customerData.paymentTerms || prev.customer.paymentTerms,
          }
        }));
      }
    }
  }, [customers.length, sale?.customerId, sale?.customer?.name]);

  // Load payments for this retail sale
  const loadPayments = async () => {
    setLoadingPayments(true);
    try {
      const resp = await retailSalePaymentApi.getByRetailSaleId(id);
      const list = resp?.data || resp?.responseData || resp || [];
      setPayments(Array.isArray(list) ? list : []);
    } catch (e) {
      console.error('Error loading retail sale payments', e);
      setPayments([]);
    } finally {
      setLoadingPayments(false);
    }
  };

  // Add payment
  const handleAddPayment = async () => {
    try {
      setAddingPayment(true);

      // Validate payment amount
      const paymentAmount = Number(paymentForm.paymentAmount || 0);
      if (paymentAmount <= 0) {
        alert('Please enter a valid payment amount');
        return;
      }

      console.log('Creating retail sale payment with data:', {
        retailSaleId: Number(id),
        paymentAmount,
        paymentDate: `${paymentForm.paymentDate}T00:00:00`,
        paymentMode: paymentForm.paymentMode,
        referenceNumber: paymentForm.referenceNumber || '',
        remarks: paymentForm.remarks || '',
      });

      const response = await retailSalePaymentApi.createPayment({
        retailSaleId: Number(id),
        paymentAmount,
        paymentDate: `${paymentForm.paymentDate}T00:00:00`,
        paymentMode: paymentForm.paymentMode,
        referenceNumber: paymentForm.referenceNumber || '',
        remarks: paymentForm.remarks || '',
      });

      console.log('Retail sale payment creation response:', response);

      // Refresh payments
      await loadPayments();
      
      // Refresh sale data to get updated paid amount
      try {
        const saleResp = await retailSalesApi.getById(id);
        const saleData = saleResp?.data || saleResp?.responseData || saleResp;
        if (saleData) {
          setSale(prev => ({
            ...prev,
            paidAmount: saleData.paidAmount || 0,
            balanceAmount: saleData.balanceAmount || 0,
            paymentStatus: saleData.paymentStatus || 'PENDING'
          }));
        }
      } catch (e) {
        console.error('Error refreshing sale data:', e);
      }

      // Reset form
      setPaymentForm(prev => ({ 
        ...prev, 
        paymentAmount: '', 
        referenceNumber: '', 
        remarks: '' 
      }));

      alert('Payment added successfully!');
    } catch (e) {
      console.error('Error adding payment', e);
      alert(`Error adding payment: ${e.message || 'Something went wrong'}`);
    } finally {
      setAddingPayment(false);
    }
  };

  // Delete payment
  const handleDeletePayment = async (paymentId) => {
    try {
      await retailSalePaymentApi.deletePayment(paymentId);
      await loadPayments();
      
      // Refresh sale data
      try {
        const saleResp = await retailSalesApi.getById(id);
        const saleData = saleResp?.data || saleResp?.responseData || saleResp;
        if (saleData) {
          setSale(prev => ({
            ...prev,
            paidAmount: saleData.paidAmount || 0,
            balanceAmount: saleData.balanceAmount || 0,
            paymentStatus: saleData.paymentStatus || 'PENDING'
          }));
        }
      } catch (e) {
        console.error('Error refreshing sale data:', e);
      }
      
      alert('Payment deleted successfully!');
    } catch (e) {
      console.error('Error deleting payment', e);
    }
  };

  // Load payments when component mounts
  useEffect(() => {
    if (id) {
      loadPayments();
    }
  }, [id]);

  // Hooks must be declared before early returns
  const totalPaid = useMemo(() => Number(sale?.paidAmount || 0), [sale?.paidAmount]);
  const remaining = useMemo(() => Math.max(Number(sale?.totalAmount || 0) - totalPaid, 0), [sale?.totalAmount, totalPaid]);

  if (loading) return (
    <div className="flex justify-center items-center min-h-96">
      <LoadingSpinner size="lg" text="Loading sale details..." />
    </div>
  );
  if (!sale) return (
    <div className="text-center py-12">
      <h2 className="text-2xl font-bold text-gray-900">Sale Not Found</h2>
      <p className="mt-2 text-gray-600">The sale you're looking for doesn't exist.</p>
      <Button variant="primary" className="mt-4" onClick={() => navigate('/sales')}>Back to Sales</Button>
    </div>
  );

  // Generate invoice handler
  const handleGenerateInvoice = async () => {
    try {
      // Try backend API first
      try {
        const response = await retailSalesApi.generateInvoice(id);
        const invoiceText = response?.data || response?.responseData || response;
        
        // Create a new window with the invoice
        const newWindow = window.open('', '_blank', 'width=800,height=600');
        newWindow.document.write(`
          <html>
            <head>
              <title>Retail Sale Invoice - ${id}</title>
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
      const invoiceText = generateClientSideInvoice(sale);
      
      // Create a new window with the invoice
      const newWindow = window.open('', '_blank', 'width=800,height=600');
      newWindow.document.write(`
        <html>
          <head>
            <title>Retail Sale Invoice - ${id}</title>
            <style>
              body { font-family: monospace; padding: 20px; line-height: 1.6; }
              pre { white-space: pre-wrap; }
              .invoice-header { text-align: center; margin-bottom: 20px; }
              .invoice-details { margin-bottom: 15px; }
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
  const generateClientSideInvoice = (saleData) => {
    const currentDate = new Date().toLocaleDateString('en-IN');
    const saleDate = formatDate(saleData.date);
    // Get customer name from loaded customers or use the one from sale data
    const customerData = customers.find(c => String(c.id) === String(saleData.customerId));
    const customerName = customerData?.name || saleData.customer?.name || `Customer ${saleData.customerId || 'Unknown'}`;
    
    return `
================================================================================
                              RETAIL SALE INVOICE
================================================================================

Invoice No: RSL-${saleData.id}                    Date: ${currentDate}
Sale Date: ${saleDate}

--------------------------------------------------------------------------------
BUYER INFORMATION
--------------------------------------------------------------------------------
Buyer Name: ${customerName}
Customer ID: ${saleData.customerId || 'N/A'}
Payment Terms: ${saleData.customer?.paymentTerms || 'Net 30'}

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
Total Amount:       ${formatCurrency(saleData.totalAmount || 0)}
Profit:             ${formatCurrency(saleData.profit || 0)}

--------------------------------------------------------------------------------
PAYMENT INFORMATION
--------------------------------------------------------------------------------
Total Amount:       ${formatCurrency(saleData.totalAmount || 0)}
Amount Paid:        ${formatCurrency(saleData.paidAmount || 0)}
Balance Due:        ${formatCurrency(saleData.balanceAmount || 0)}
Payment Status:     ${String(saleData.paymentStatus || 'PENDING').toUpperCase()}

================================================================================
                        Thank you for your business!
================================================================================

Generated on: ${currentDate}
    `;
  };

  // Header actions
  const HeaderActions = (
    <div className="flex items-center space-x-3">
      <Button variant="outline" onClick={() => navigate('/sales')}>Back to List</Button>
      <Button variant="outline" onClick={handleGenerateInvoice}>Generate Invoice</Button>
      <Button variant="outline" onClick={() => navigate(`/sales/retail/${sale.id}/edit`)}>Edit</Button>
    </div>
  );

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <div className="flex items-center space-x-3">
            <h1 className="text-2xl font-bold text-gray-900">Retail Sale {sale.id}</h1>
            {getStatusBadge(sale.status)}
          </div>
          <p className="mt-2 text-gray-600">
            Created on {formatDate(sale.date)}
          </p>
        </div>
        {HeaderActions}
      </div>

      {/* Sale Overview */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="lg:col-span-2">
          <div className="px-6 py-4 border-b border-gray-200">
            <h3 className="text-lg font-medium text-gray-900">Sale Details</h3>
          </div>
          <div className="px-6 py-4 space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-500">Sale Date</label>
                <p className="mt-1 text-sm text-gray-900">{formatDate(sale.date)}</p>
              </div>
              {sale.purchaseReference && (
                <div>
                  <label className="block text-sm font-medium text-gray-500">Linked Purchase</label>
                  <p className="mt-1 text-sm text-blue-600 font-medium">{sale.purchaseReference}</p>
                </div>
              )}
            </div>
            <div className="grid grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-500">Quantity</label>
                <p className="mt-1 text-lg font-semibold text-gray-900">{(Number(sale.quantity || 0)).toLocaleString()} units</p>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-500">Minus Rate</label>
                <p className="mt-1 text-lg font-semibold text-gray-900">{formatCurrency(Number(sale.minusRate || sale.unitPrice || 0))}</p>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-500">Total Amount</label>
                <p className="mt-1 text-xl font-bold text-gray-900">{formatCurrency(Number(sale.totalAmount || 0))}</p>
              </div>
            </div>
            <div className="grid grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-500">Total Weight</label>
                <p className="mt-1 text-sm text-gray-900">{sale.totalWeight ?? 0}</p>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-500">LIF Rate</label>
                <p className="mt-1 text-sm text-gray-900">{formatCurrency(sale.lifRate)}</p>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-500">Profit</label>
                <p className={`mt-1 text-lg font-semibold ${Number(sale.profit || 0) >= 0 ? 'text-green-700' : 'text-red-700'}`}>{formatCurrency(sale.profit)}</p>
              </div>
            </div>
            
            {/* New Calculated Fields */}
            <div className="grid grid-cols-4 gap-4 mt-4 p-4 bg-blue-50 rounded-lg">
              <div>
                <label className="block text-sm font-medium text-blue-700">Actual Rate</label>
                <p className="mt-1 text-lg font-semibold text-blue-900">{formatCurrency(sale.actualRate || 0)}</p>
              </div>
              <div>
                <label className="block text-sm font-medium text-blue-700">Amount</label>
                <p className="mt-1 text-lg font-semibold text-blue-900">{formatCurrency(sale.totalAmount || 0)}</p>
              </div>
              <div>
                <label className="block text-sm font-medium text-blue-700">LIF Amount</label>
                <p className="mt-1 text-lg font-semibold text-blue-900">{formatCurrency(sale.lifAmount || 0)}</p>
              </div>
              <div>
                <label className="block text-sm font-medium text-blue-700">Difference</label>
                <p className={`mt-1 text-lg font-semibold ${Number(sale.difference || 0) >= 0 ? 'text-green-700' : 'text-red-700'}`}>{formatCurrency(sale.difference || 0)}</p>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-500">Payment Status</label>
                <div className="mt-1">{getPaymentStatusBadge(sale.paymentStatus)}</div>
              </div>
            </div>
          </div>
        </Card>
        <Card>
          <div className="px-6 py-4 border-b border-gray-200">
            <h3 className="text-lg font-medium text-gray-900">Buyer Information</h3>
          </div>
          <div className="px-6 py-4 space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-500">Buyer Name</label>
              <p className="mt-1 text-sm font-semibold text-gray-900">{sale.customer?.name || '—'}</p>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-500">Outstanding Balance</label>
              <p className="mt-1 text-sm text-gray-900">{formatCurrency(sale.balanceAmount)}</p>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-500">Payment Terms</label>
              <p className="mt-1 text-sm text-gray-900">{sale.customer?.paymentTerms || '-'}</p>
            </div>
          </div>
        </Card>
      </div>

      {/* Sale Summary */}
      <Card>
        <div className="px-6 py-4 border-b border-gray-200">
          <h3 className="text-lg font-medium text-gray-900">Sale Summary</h3>
        </div>
        <div className="px-6 py-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="text-center p-4 bg-blue-50 rounded-lg">
              <p className="text-2xl font-bold text-blue-600">{formatCurrency(sale.totalAmount)}</p>
              <p className="text-sm text-gray-600">Total Amount</p>
              <p className="text-xs text-gray-500 mt-1">{sale.totalWeight} × {formatCurrency(sale.unitPrice)}</p>
            </div>
            <div className="text-center p-4 bg-green-50 rounded-lg">
              <p className="text-2xl font-bold text-green-600">{formatCurrency(totalPaid)}</p>
              <p className="text-sm text-gray-600">Amount Paid</p>
              <p className="text-xs text-gray-500 mt-1">{formatCurrency(remaining)} remaining</p>
            </div>
          </div>
        </div>
      </Card>

      {/* Payments Section */}
      <Card>
        <div className="px-6 py-4 border-b border-gray-200">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-medium text-gray-900">Payments</h3>
            <Button 
              variant="primary" 
              size="sm" 
              onClick={handleExportPaymentLedger}
              disabled={!payments || payments.length === 0}
            >
              Export Excel
            </Button>
          </div>
        </div>
        <div className="px-6 py-4 space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            <div className="text-center p-4 bg-blue-50 rounded-lg">
              <div className="text-sm font-semibold text-gray-700">Total Amount</div>
              <div className="text-2xl font-bold text-blue-600">{formatCurrency(sale.totalAmount)}</div>
            </div>
            <div className="text-center p-4 bg-green-50 rounded-lg">
              <div className="text-sm font-semibold text-gray-700">Total Paid</div>
              <div className="text-2xl font-bold text-green-600">{formatCurrency(totalPaid)}</div>
            </div>
            <div className="text-center p-4 bg-red-50 rounded-lg">
              <div className="text-sm font-semibold text-gray-700">Remaining</div>
              <div className="text-2xl font-bold text-red-600">{formatCurrency(remaining)}</div>
            </div>
            <div className="text-center p-4 bg-gray-50 rounded-lg">
              <div className="text-sm font-semibold text-gray-700">Status</div>
              <div className="text-lg font-bold text-gray-700">
                {remaining === 0 ? 'PAID' : totalPaid > 0 ? 'PARTIAL' : 'PENDING'}
              </div>
            </div>
          </div>

          {/* Add Payment Form */}
          <div className="border rounded-lg p-4 bg-gray-50">
            <div className="grid grid-cols-1 md:grid-cols-5 gap-4 items-end">
              <FormGroup label="Amount (₹)">
                <Input
                  type="number"
                  value={paymentForm.paymentAmount}
                  onChange={e => setPaymentForm(prev => ({ ...prev, paymentAmount: e.target.value }))}
                  placeholder="0.00"
                />
              </FormGroup>
              <FormGroup label="Date">
                <Input
                  type="date"
                  value={paymentForm.paymentDate}
                  onChange={e => setPaymentForm(prev => ({ ...prev, paymentDate: e.target.value }))}
                />
              </FormGroup>
              <FormGroup label="Mode">
                <SearchableSelect
                  options={[
                    { value: 'CASH', label: 'Cash' },
                    { value: 'BANK_TRANSFER', label: 'Bank Transfer' },
                    { value: 'CHEQUE', label: 'Cheque' },
                    { value: 'UPI', label: 'UPI' },
                  ]}
                  value={paymentForm.paymentMode}
                  onChange={value => setPaymentForm(prev => ({ ...prev, paymentMode: value }))}
                />
              </FormGroup>
              <FormGroup label="Reference">
                <Input
                  type="text"
                  value={paymentForm.referenceNumber}
                  onChange={e => setPaymentForm(prev => ({ ...prev, referenceNumber: e.target.value }))}
                  placeholder="Ref/Txn/Chq no"
                />
              </FormGroup>
              <div className="flex items-end">
                <Button
                  variant="primary"
                  onClick={handleAddPayment}
                  disabled={addingPayment}
                  className="w-full"
                >
                  {addingPayment ? 'Adding...' : 'Add Payment'}
                </Button>
              </div>
            </div>
            <FormGroup label="Remarks" className="mt-4">
              <textarea
                value={paymentForm.remarks}
                onChange={e => setPaymentForm(prev => ({ ...prev, remarks: e.target.value }))}
                placeholder="Optional remarks"
                rows="2"
                className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm"
              ></textarea>
            </FormGroup>
          </div>

          {/* Payment Records */}
          <div className="mt-6">
            <h4 className="text-lg font-medium text-gray-900 mb-4">Payment Records</h4>
            {loadingPayments ? (
              <div className="text-center py-8">
                <LoadingSpinner />
                <p className="mt-2 text-gray-500">Loading payments...</p>
              </div>
            ) : payments.length === 0 ? (
              <div className="text-center py-8">
                <p className="text-gray-500">No payments yet.</p>
              </div>
            ) : (
              <div className="space-y-4">
                {payments.map((payment) => (
                  <div key={payment.id} className="border border-gray-200 rounded-lg p-4">
                    <div className="flex justify-between items-start">
                      <div>
                        <p className="font-medium text-gray-900">
                          {formatCurrency(payment.paymentAmount)}
                        </p>
                        <p className="text-sm text-gray-500">
                          {formatDate(payment.paymentDate)}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="text-sm font-medium text-gray-900">
                          {payment.paymentMode}
                        </p>
                        {payment.referenceNumber && (
                          <p className="text-xs text-gray-500">
                            Ref: {payment.referenceNumber}
                          </p>
                        )}
                      </div>
                    </div>
                    {payment.remarks && (
                      <p className="mt-2 text-sm text-gray-600">{payment.remarks}</p>
                    )}
                    <div className="mt-3 flex justify-end space-x-2">
                      <Button
                        variant="danger"
                        size="sm"
                        onClick={() => {
                          if (window.confirm('Are you sure you want to delete this payment?')) {
                            handleDeletePayment(payment.id);
                          }
                        }}
                      >
                        Delete
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </Card>
    </div>
  );
};

export default RetailSalesDetailPage;


