import React, { useState, useEffect, useMemo } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Card, Button, LoadingSpinner, Input as CommonInput } from '../../components/common';
import { ConfirmModal } from '../../components/common';
import { FormGroup, SearchableSelect } from '../../components/forms';
import salesApi from '../../services/api/salesApi';
import salePaymentApi from '../../services/api/salePaymentApi';
import customerApi from '../../services/api/customerApi';
import vehicleApi from '../../services/api/vehicleApi';
import { exportSalePaymentLedgerToExcel } from '../../utils/excelExport';

const SalesDetailPage = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const [sale, setSale] = useState(null);
  const [loading, setLoading] = useState(true);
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
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [activeTab, setActiveTab] = useState('overview');
  const [customerSales, setCustomerSales] = useState([]);
  const [loadingCustomerSales, setLoadingCustomerSales] = useState(false);

  // Load sale and payments from backend
  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const saleResp = await salesApi.getById(id);
        // Unwrap ApiResponse if present
        const dto = saleResp && saleResp.data ? saleResp.data : saleResp;
        // Normalize DTO fields from backend SaleDTO
        const toIso = v => {
          if (!v) return null;
          if (Array.isArray(v)) {
            const [y, m, d, hh = 0, mm = 0, ss = 0] = v;
            if (y && m && d) return new Date(y, m - 1, d, hh, mm, ss).toISOString();
            return null;
          }
          return String(v);
        };

        const normalized = {
          id: dto.id,
          date: toIso(dto.saleDate),
          createdAt: toIso(dto.createdAt),
          updatedAt: toIso(dto.updatedAt),
          quantity: dto.quantity,
          unitPrice: dto.ratePerUnit,
          totalAmount: dto.saleAmount,
          totalWeight: dto.totalWeight,
          weight: dto.weight,
          actualRate: dto.actualRate,
          profit: dto.profit,
          paymentMethod: dto.paymentMethod || '-',
          paymentStatus: (dto.paymentStatus || '').toString().toLowerCase(),
          deliveredAt: toIso(dto.deliveredAt),
          invoiceNumber: dto.invoiceNumber,
          vehicleId: dto.vehicleId,
          vehicleNumber: dto.vehicleNumber || '',
          deliveryAddress: dto.deliveryAddress,
          status: (dto.status || 'completed').toString().toLowerCase(),
          customer: {
            name: dto.customerName || '-',
            email: dto.customerEmail || '',
            phone: dto.customerPhone || '',
            paymentTerms: dto.paymentTerms || '',
            creditLimit: dto.creditLimit || 0,
            outstandingBalance: dto.balanceAmount != null ? dto.balanceAmount : (dto.saleAmount != null && dto.paidAmount != null ? Math.max(dto.saleAmount - dto.paidAmount, 0) : 0),
          },
        };
        // Backfill missing customer name and vehicle number in parallel if needed
        try {
          const promises = [];
          if ((!normalized.customer?.name || normalized.customer.name === '-' ) && dto.customerId) {
            promises.push(
              customerApi.getById(dto.customerId).then(res => {
                const c = res?.data ?? res;
                if (c?.name) normalized.customer.name = c.name;
                if (c?.paymentTerms) normalized.customer.paymentTerms = c.paymentTerms;
              }).catch(() => {})
            );
          }
          if ((!normalized.vehicleNumber || normalized.vehicleNumber === '') && dto.vehicleId) {
            promises.push(
              vehicleApi.getById(dto.vehicleId).then(res => {
                const v = res?.data ?? res;
                if (v?.vehicleNumber) normalized.vehicleNumber = v.vehicleNumber;
              }).catch(() => {})
            );
          }
          if (promises.length) {
            await Promise.all(promises);
          }
        } catch (_) {}

        setSale(normalized);
      } catch (e) {
        console.error('Error loading sale', e);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [id]);

  // Load customer sales when sale data is available
  useEffect(() => {
    if (sale?.customerId) {
      loadCustomerSales();
    }
  }, [sale?.customerId]);

  useEffect(() => {
    const fetchPayments = async () => {
      try {
        setLoadingPayments(true);
        const resp = await salePaymentApi.getBySaleId(id);
        console.log('Payment API response:', resp); // Debug log
        const list = resp?.data || resp?.responseData || resp || [];
        console.log('Payment list:', list); // Debug log
        setPayments(Array.isArray(list) ? list : []);
      } catch (e) {
        console.error('Error loading sale payments', e);
        setPayments([]);
      } finally {
        setLoadingPayments(false);
      }
    };
    if (id) fetchPayments();
  }, [id]);

  const getStatusBadge = status => {
    const statusClasses = {
      completed: 'bg-green-100 text-green-800',
      pending: 'bg-yellow-100 text-yellow-800',
      confirmed: 'bg-blue-100 text-blue-800',
      delivered: 'bg-purple-100 text-purple-800',
      cancelled: 'bg-red-100 text-red-800',
    };

    return (
      <span
        className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium ${statusClasses[status]}`}
      >
        {status.charAt(0).toUpperCase() + status.slice(1)}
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

    return (
      <span
        className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium ${statusClasses[status]}`}
      >
        {status.charAt(0).toUpperCase() + status.slice(1)}
      </span>
    );
  };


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
    
    exportSalePaymentLedgerToExcel(payments, saleInfo, 'wholesale');
  };

  const formatDate = value => {
    if (!value) return '-';
    let d = null;
    if (Array.isArray(value)) {
      const [y, m, day, hh = 0, mm = 0, ss = 0] = value;
      if (y && m && day) d = new Date(y, m - 1, day, hh, mm, ss);
    } else {
      // Handle various date formats
      if (typeof value === 'string') {
        // Try to parse ISO date strings, timestamps, etc.
        d = new Date(value);
        // If still invalid, try other formats
        if (isNaN(d)) {
          // Try parsing as timestamp
          const timestamp = parseInt(value);
          if (!isNaN(timestamp)) {
            d = new Date(timestamp);
          }
        }
      } else {
        d = new Date(value);
      }
    }
    return d && !isNaN(d) ? d.toLocaleDateString('en-GB') : '-';
  };

  const formatDateTime = value => {
    if (!value) return '-';
    let d = null;
    if (Array.isArray(value)) {
      const [y, m, day, hh = 0, mm = 0, ss = 0] = value;
      if (y && m && day) d = new Date(y, m - 1, day, hh, mm, ss);
    } else {
      d = new Date(value);
    }
    return d && !isNaN(d) ? d.toLocaleString('en-GB', { hour: '2-digit', minute: '2-digit', day: '2-digit', month: '2-digit', year: 'numeric' }) : '-';
  };

  const handleEdit = () => {
    navigate(`/sales/${id}/edit`);
  };

  const handleDelete = async () => {
    setDeleting(true);

    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 2000));

      // Navigate back to list
      navigate('/sales');
    } catch (error) {
      console.error('Error deleting sale:', error);
    } finally {
      setDeleting(false);
      setShowDeleteModal(false);
    }
  };

  const handleDuplicate = () => {
    // Navigate to new sale form with pre-filled data
    navigate('/sales/new', { state: { duplicateFrom: sale } });
  };

  // Load customer sales history
  const loadCustomerSales = async () => {
    if (!sale?.customerId) return;
    
    try {
      setLoadingCustomerSales(true);
      const response = await salesApi.getSalesByCustomer(sale.customerId);
      const sales = response?.data || response?.responseData || response || [];
      setCustomerSales(Array.isArray(sales) ? sales : []);
    } catch (error) {
      console.error('Error loading customer sales:', error);
      setCustomerSales([]);
    } finally {
      setLoadingCustomerSales(false);
    }
  };

  const totalPaid = useMemo(
    () => payments.reduce((sum, p) => sum + (Number(p.paymentAmount) || 0), 0),
    [payments]
  );
  const totalAmount = useMemo(
    () => Number(sale?.saleAmount ?? sale?.totalAmount ?? 0),
    [sale]
  );
  const amountPaid = useMemo(
    () => (sale?.paidAmount != null ? Number(sale.paidAmount) : totalPaid),
    [sale?.paidAmount, totalPaid]
  );
  const remaining = Math.max(totalAmount - amountPaid, 0);

  const paymentModeOptions = [
    { value: 'CASH', label: 'Cash' },
    { value: 'ONLINE', label: 'Online' },
    { value: 'BANK_TRANSFER', label: 'Bank Transfer' },
    { value: 'UPI', label: 'UPI' },
  ];

  const handleAddPayment = async () => {
    try {
      setAddingPayment(true);
      
      // Validate payment amount
      const paymentAmount = Number(paymentForm.paymentAmount || 0);
      if (paymentAmount <= 0) {
        alert('Please enter a valid payment amount');
        return;
      }
      
      console.log('Creating payment with data:', {
        saleId: Number(id),
        paymentAmount,
        paymentDate: `${paymentForm.paymentDate}T00:00:00`,
        paymentMode: paymentForm.paymentMode,
        referenceNumber: paymentForm.referenceNumber || '',
        remarks: paymentForm.remarks || '',
      });
      
      const response = await salePaymentApi.createPayment({
        saleId: Number(id),
        paymentAmount,
        paymentDate: `${paymentForm.paymentDate}T00:00:00`,
        paymentMode: paymentForm.paymentMode,
        referenceNumber: paymentForm.referenceNumber || '',
        remarks: paymentForm.remarks || '',
      });
      
      console.log('Payment creation response:', response);
      
      // refresh payments
      const resp = await salePaymentApi.getBySaleId(id);
      console.log('Payment refresh response:', resp); // Debug log
      const list = resp?.data || resp?.responseData || resp || [];
      console.log('Payment refresh list:', list); // Debug log
      setPayments(Array.isArray(list) ? list : []);
      
      // refresh sale data to get updated paid amount
      try {
        const saleResp = await salesApi.getById(id);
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
      
      // reset amount and refs, keep mode/date
      setPaymentForm(prev => ({ ...prev, paymentAmount: '', referenceNumber: '', remarks: '' }));
      
      alert('Payment added successfully!');
    } catch (e) {
      console.error('Error adding payment', e);
      alert(`Error adding payment: ${e.message || 'Something went wrong'}`);
    } finally {
      setAddingPayment(false);
    }
  };

  const handleDeletePayment = async paymentId => {
    try {
      await salePaymentApi.deletePayment(paymentId);
      const resp = await salePaymentApi.getBySaleId(id);
      const list = resp?.data ?? resp ?? [];
      setPayments(Array.isArray(list) ? list : []);
    } catch (e) {
      console.error('Error deleting payment', e);
    }
  };

  const handleGenerateInvoice = async paymentId => {
    try {
      const response = await salePaymentApi.generateInvoice(paymentId);
      const invoice = response?.data || response?.responseData || response;
      
      // Create a blob and download the invoice
      const blob = new Blob([invoice], { type: 'text/plain' });
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `payment-invoice-${paymentId}.txt`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
      
      alert('Payment invoice downloaded successfully!');
    } catch (e) {
      console.error('Error generating invoice', e);
      alert(`Error generating invoice: ${e.message || 'Something went wrong'}`);
    }
  };

  const handleGenerateSaleInvoice = async () => {
    try {
      const response = await salesApi.generateInvoice(id);
      const invoiceText = response?.data || response?.responseData || response;
      
      // Create a new window with the invoice
      const newWindow = window.open('', '_blank', 'width=800,height=600');
      newWindow.document.write(`
        <html>
          <head>
            <title>Sale Invoice - ${id}</title>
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
      console.error('Error generating sale invoice:', error);
      alert('Error generating sale invoice: ' + (error.message || 'Something went wrong'));
    }
  };


  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-96">
        <LoadingSpinner size="lg" text="Loading sale details..." />
      </div>
    );
  }

  if (!sale) {
    return (
      <div className="text-center py-12">
        <h2 className="text-2xl font-bold text-gray-900">Sale Not Found</h2>
        <p className="mt-2 text-gray-600">
          The sale you're looking for doesn't exist.
        </p>
        <Button
          variant="primary"
          className="mt-4"
          onClick={() => navigate('/sales')}
        >
          Back to Sales
        </Button>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <div className="flex items-center space-x-3">
            <h1 className="text-2xl font-bold text-gray-900">Sale {sale.id}</h1>
            {getStatusBadge(sale.status)}
          </div>
          <p className="mt-2 text-gray-600">
            Created on {formatDate(sale.date)} • Last updated{' '}
            {formatDateTime(sale.updatedAt)}
          </p>
        </div>

        <div className="flex items-center space-x-3">
          <Button variant="outline" onClick={() => navigate('/sales')}>
            Back to List
          </Button>
          <Button variant="outline" onClick={handleGenerateSaleInvoice}>
            Generate Invoice
          </Button>
          <Button variant="outline" onClick={handleDuplicate}>
            Duplicate
          </Button>
          <Button variant="outline" onClick={handleEdit}>
            Edit
          </Button>
          <Button variant="danger" onClick={() => setShowDeleteModal(true)}>
            Delete
          </Button>
        </div>
      </div>

      {/* Tabs */}
      <div className="border-b border-gray-200">
        <nav className="-mb-px flex space-x-8">
          <button
            onClick={() => setActiveTab('overview')}
            className={`py-2 px-1 border-b-2 font-medium text-sm ${
              activeTab === 'overview'
                ? 'border-blue-500 text-blue-600'
                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
            }`}
          >
            Overview
          </button>
          <button
            onClick={() => setActiveTab('payments')}
            className={`py-2 px-1 border-b-2 font-medium text-sm ${
              activeTab === 'payments'
                ? 'border-blue-500 text-blue-600'
                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
            }`}
          >
            Payment History
          </button>
          {/* Invoice History tab removed */}
        </nav>
      </div>

      {/* Tab Content */}
      {activeTab === 'overview' && (
        <>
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
              {sale.invoiceNumber && (
                <div>
                  <label className="block text-sm font-medium text-gray-500">Invoice Number</label>
                  <p className="mt-1 text-sm text-gray-900">{sale.invoiceNumber}</p>
                </div>
              )}
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-500">Quantity</label>
                <p className="mt-1 text-lg font-semibold text-gray-900">{(Number(sale.quantity || 0)).toLocaleString()} units</p>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-500">Total Weight</label>
                <p className="mt-1 text-lg font-semibold text-gray-900">
                  {sale.totalWeight != null ? `${Number(sale.totalWeight).toFixed(2)} kg` : 
                   sale.weight != null ? `${Number(sale.weight).toFixed(2)} kg` : 'N/A'}
                </p>
              </div>
            </div>
            
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-500">Rate Per Kg</label>
                <p className="mt-1 text-lg font-semibold text-gray-900">{formatCurrency(Number(sale.unitPrice || 0))}</p>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-500">Actual Rate Per Kg</label>
                <p className="mt-1 text-lg font-semibold text-gray-900">
                  {sale.actualRate != null ? formatCurrency(Number(sale.actualRate)) : 'N/A'}
                </p>
              </div>
            </div>
            
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-500">Total Amount</label>
                <p className="mt-1 text-xl font-bold text-gray-900">{formatCurrency(Number(sale.totalAmount || 0))}</p>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-500">Profit</label>
                <p className={`mt-1 text-xl font-bold ${Number(sale.profit || 0) >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                  {sale.profit != null ? formatCurrency(Number(sale.profit)) : 'N/A'}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-500">Amount Paid</label>
                <p className="mt-1 text-lg font-semibold text-gray-900">{formatCurrency(amountPaid)}</p>
                <p className="text-xs text-gray-600">{formatCurrency(remaining)} remaining</p>
              </div>
              {sale.paymentMethod && (
                <div>
                  <label className="block text-sm font-medium text-gray-500">Payment Method</label>
                  <p className="mt-1 text-sm text-gray-900">{sale.paymentMethod}</p>
                </div>
              )}
              {sale.paymentStatus && (
                <div>
                  <label className="block text-sm font-medium text-gray-500">Payment Status</label>
                  <div className="mt-1">{getPaymentStatusBadge(sale.paymentStatus)}</div>
                </div>
              )}
            </div>

            {sale.deliveredAt && (
              <div>
                <label className="block text-sm font-medium text-gray-500">Delivered At</label>
                <p className="mt-1 text-sm text-gray-900">{formatDateTime(sale.deliveredAt)}</p>
              </div>
            )}

            {sale.notes && (
              <div>
                <label className="block text-sm font-medium text-gray-500">Notes</label>
                <p className="mt-1 text-sm text-gray-900 whitespace-pre-wrap">{sale.notes}</p>
              </div>
            )}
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
            {sale.customer?.email && (
              <div>
                <label className="block text-sm font-medium text-gray-500">Email</label>
                <p className="mt-1 text-sm text-gray-900">
                  <a href={`mailto:${sale.customer.email}`} className="text-blue-600 hover:text-blue-800">{sale.customer.email}</a>
                </p>
              </div>
            )}
            {sale.customer?.phone && (
              <div>
                <label className="block text-sm font-medium text-gray-500">Phone</label>
                <p className="mt-1 text-sm text-gray-900">
                  <a href={`tel:${sale.customer.phone}`} className="text-blue-600 hover:text-blue-800">{sale.customer.phone}</a>
                </p>
              </div>
            )}
            {sale.customer?.creditLimit != null && (
              <div>
                <label className="block text-sm font-medium text-gray-500">Credit Limit</label>
                <p className="mt-1 text-sm text-gray-900">{formatCurrency(sale.customer.creditLimit)}</p>
              </div>
            )}
            {sale.customer?.outstandingBalance != null && (
              <div>
                <label className="block text-sm font-medium text-gray-500">Outstanding Balance</label>
                <p className="mt-1 text-sm text-gray-900">{formatCurrency(sale.customer.outstandingBalance)}</p>
              </div>
            )}
            {sale.customer?.paymentTerms && (
              <div>
                <label className="block text-sm font-medium text-gray-500">Payment Terms</label>
                <p className="mt-1 text-sm text-gray-900">{sale.customer.paymentTerms}</p>
              </div>
            )}
          </div>
        </Card>
      </div>

      {/* Payments */}
      <Card>
        <div className="px-6 py-4 border-b border-gray-200">
          <h3 className="text-lg font-medium text-gray-900">Payments</h3>
        </div>
        <div className="px-6 py-4 space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            <div className="text-center p-4 bg-blue-50 rounded-lg">
              <div className="text-sm font-semibold text-gray-700">Total Amount</div>
              <div className="text-2xl font-bold text-blue-600">{formatCurrency(totalAmount)}</div>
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

          {/* Add Payment */}
          <div className="border rounded-lg p-4 bg-gray-50">
            <div className="grid grid-cols-1 md:grid-cols-5 gap-4 items-end">
              <FormGroup label="Amount (₹)">
                <CommonInput
                  name="paymentAmount"
                  type="number"
                  value={paymentForm.paymentAmount}
                  onChange={e => setPaymentForm(prev => ({ ...prev, paymentAmount: e.target.value }))}
                  placeholder="0.00"
                  min="0"
                  step="0.01"
                />
              </FormGroup>
              <FormGroup label="Date">
                <CommonInput
                  name="paymentDate"
                  type="date"
                  value={paymentForm.paymentDate}
                  onChange={e => setPaymentForm(prev => ({ ...prev, paymentDate: e.target.value }))}
                />
              </FormGroup>
              <FormGroup label="Mode">
                <SearchableSelect
                  name="paymentMode"
                  options={paymentModeOptions}
                  value={paymentForm.paymentMode}
                  onChange={val => setPaymentForm(prev => ({ ...prev, paymentMode: (val?.value ?? val) }))}
                />
              </FormGroup>
              <FormGroup label="Reference">
                <CommonInput
                  name="referenceNumber"
                  value={paymentForm.referenceNumber}
                  onChange={e => setPaymentForm(prev => ({ ...prev, referenceNumber: e.target.value }))}
                  placeholder="Ref/Txn/Chq no"
                />
              </FormGroup>
              <Button variant="primary" onClick={handleAddPayment} disabled={addingPayment || !paymentForm.paymentAmount}>
                {addingPayment ? 'Adding...' : 'Add Payment'}
              </Button>
            </div>
            <div className="mt-3">
              <FormGroup label="Remarks">
                <CommonInput
                  name="remarks"
                  value={paymentForm.remarks}
                  onChange={e => setPaymentForm(prev => ({ ...prev, remarks: e.target.value }))}
                  placeholder="Optional remarks"
                />
              </FormGroup>
            </div>
          </div>

          {/* Payments List */}
          <div className="overflow-x-auto">
            {loadingPayments ? (
              <div className="py-4"><LoadingSpinner size="sm" text="Loading payments..." /></div>
            ) : payments.length === 0 ? (
              <div className="py-4 text-sm text-gray-500">No payments yet.</div>
            ) : (
              <table className="min-w-full divide-y divide-gray-200">
                <thead>
                  <tr className="bg-gray-50">
                    <th className="px-3 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Date</th>
                    <th className="px-3 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Mode</th>
                    <th className="px-3 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Amount</th>
                    <th className="px-3 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Reference</th>
                    <th className="px-3 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Remarks</th>
                    <th className="px-3 py-2" />
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {payments.map(p => (
                    <tr key={p.id}>
                      <td className="px-3 py-2 text-sm text-gray-900">{formatDate(p.paymentDate)}</td>
                      <td className="px-3 py-2 text-sm text-gray-900">{p.paymentMode}</td>
                      <td className="px-3 py-2 text-sm font-medium text-gray-900">{formatCurrency(p.paymentAmount)}</td>
                      <td className="px-3 py-2 text-sm text-gray-900">{p.referenceNumber || '-'}</td>
                      <td className="px-3 py-2 text-sm text-gray-900">{p.remarks || '-'}</td>
                      <td className="px-3 py-2 text-right">
                        <Button variant="outline" size="sm" onClick={() => handleDeletePayment(p.id)}>Delete</Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>
      </Card>

      {/* Sale Summary */}
      <Card>
        <div className="px-6 py-4 border-b border-gray-200">
          <h3 className="text-lg font-medium text-gray-900">Sale Summary</h3>
        </div>
        <div className="px-6 py-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="text-center p-4 bg-blue-50 rounded-lg">
              <p className="text-2xl font-bold text-blue-600">
                {formatCurrency(totalAmount)}
              </p>
              <p className="text-sm font-semibold text-gray-700">Total Amount</p>
              <p className="text-xs text-gray-600 mt-1">
                {sale.quantity} × {formatCurrency(sale.unitPrice)}
              </p>
            </div>

            <div className="text-center p-4 bg-green-50 rounded-lg">
              <p className="text-2xl font-bold text-green-600">
                {formatCurrency(amountPaid)}
              </p>
              <p className="text-sm font-semibold text-gray-700">Amount Paid</p>
              <p className="text-xs text-gray-600 mt-1">
                {formatCurrency(remaining)} remaining
              </p>
            </div>

            <div className="text-center p-4 bg-gray-50 rounded-lg">
              <p className="text-lg font-bold text-gray-700">
                {remaining === 0 ? 'PAID' : amountPaid > 0 ? 'PARTIAL' : 'PENDING'}
              </p>
              <p className="text-sm font-semibold text-gray-700">Payment Status</p>
              <p className="text-xs text-gray-600 mt-1">
                {amountPaid >= totalAmount ? 'Fully Paid' : 
                 amountPaid > 0 ? 'Partially Paid' : 'Not Paid'}
              </p>
            </div>
          </div>
        </div>
      </Card>

      {/* Delivery Information */}
      {sale.deliveryAddress && (
        <Card>
          <div className="px-6 py-4 border-b border-gray-200">
            <h3 className="text-lg font-medium text-gray-900">
              Delivery Information
            </h3>
          </div>
          <div className="px-6 py-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-500">
                  Delivery Address
                </label>
                <p className="mt-1 text-sm text-gray-900">
                  {sale.deliveryAddress}
                </p>
              </div>
              {sale.deliveredAt && (
                <div>
                  <label className="block text-sm font-medium text-gray-500">
                    Delivery Date & Time
                  </label>
                  <p className="mt-1 text-sm text-gray-900">
                    {formatDateTime(sale.deliveredAt)}
                  </p>
                </div>
              )}
            </div>
          </div>
        </Card>
      )}

      {/* Activity Log removed per request */}
        </>
      )}

      {/* Payment History Tab */}
      {activeTab === 'payments' && (
        <Card>
          <div className="px-6 py-4 border-b border-gray-200">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-medium text-gray-900">Payment History</h3>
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
          <div className="px-6 py-4">
            {loadingPayments ? (
              <div className="text-center py-8">
                <LoadingSpinner />
                <p className="mt-2 text-gray-500">Loading payments...</p>
              </div>
            ) : payments.length === 0 ? (
              <div className="text-center py-8">
                <p className="text-gray-500">No payments recorded yet</p>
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
                        variant="outline"
                        size="sm"
                        onClick={() => handleGenerateInvoice(payment.id)}
                      >
                        Generate Invoice
                      </Button>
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
        </Card>
      )}


      {/* Invoice History content removed */}

      {/* Delete Confirmation Modal */}
      <ConfirmModal
        isOpen={showDeleteModal}
        onClose={() => setShowDeleteModal(false)}
        onConfirm={handleDelete}
        title="Delete Sale"
        message={`Are you sure you want to delete sale ${sale.id}? This action cannot be undone.`}
        confirmText={deleting ? 'Deleting...' : 'Delete'}
        variant="danger"
      />
    </div>
  );
};

export default SalesDetailPage;
