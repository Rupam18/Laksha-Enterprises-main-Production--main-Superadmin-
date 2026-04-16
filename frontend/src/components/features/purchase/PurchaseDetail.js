import React, { useEffect, useState } from 'react';
import PropTypes from 'prop-types';
import { useNavigate } from 'react-router-dom';
import { Card, Button, LoadingSpinner, Input } from '../../common';
import purchasePaymentApi from '../../../services/api/purchasePaymentApi';
import purchaseApi from '../../../services/api/purchaseApi';
import jsPDF from 'jspdf';
import 'jspdf-autotable';

const PurchaseDetail = ({
  purchase,
  loading = false,
  onEdit,
  onDelete,
  className = '',
}) => {
  const navigate = useNavigate();

  const formatCurrency = amount => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
    }).format(amount);
  };

  const formatDate = dateString => {
    if (!dateString) return '-';
    
    // Handle different date formats
    let d;
    if (Array.isArray(dateString)) {
      // Handle backend array format [year, month, day, ...]
      const [year, month, day] = dateString;
      d = new Date(year, month - 1, day); // month is 0-indexed in JS Date
    } else if (typeof dateString === 'string') {
      d = new Date(dateString);
    } else {
      d = new Date(dateString);
    }
    
    if (isNaN(d.getTime())) return '-';
    return d.toLocaleDateString('en-IN', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  const getStatusBadge = status => {
    const statusClasses = {
      completed: 'bg-green-100 text-green-800',
      pending: 'bg-yellow-100 text-yellow-800',
      cancelled: 'bg-red-100 text-red-800',
    };

    return (
      <span
        className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium ${statusClasses[status] || 'bg-gray-100 text-gray-800'}`}
      >
        {status}
      </span>
    );
  };

  const getPaymentStatusBadge = status => {
    const statusClasses = {
      completed: 'bg-green-100 text-green-800',
      partial: 'bg-yellow-100 text-yellow-800',
      pending: 'bg-blue-100 text-blue-800',
      overdue: 'bg-red-100 text-red-800',
    };

    return (
      <span
        className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium ${statusClasses[status] || 'bg-gray-100 text-gray-800'}`}
      >
        {status}
      </span>
    );
  };

  const [payments, setPayments] = useState([]);
  const [paymentsLoading, setPaymentsLoading] = useState(false);
  const [isEditPaymentOpen, setIsEditPaymentOpen] = useState(false);
  const [editingPayment, setEditingPayment] = useState(null);
  const [purchaseView, setPurchaseView] = useState(purchase);
  const [isPaymentsModalOpen, setIsPaymentsModalOpen] = useState(false);

  const computedPaidAmount = payments.reduce((sum, p) => sum + Number(p.amountPaid || p.paymentAmount || p.amount || 0), 0);
  const paidAmountToShow = paymentsLoading || payments.length === 0 ? Number((purchaseView?.paidAmount ?? purchase.paidAmount) || 0) : computedPaidAmount;
  const outstandingToShow = Math.max(0, Number((purchaseView?.totalAmount ?? purchase.totalAmount) || 0) - paidAmountToShow);

  // Use a synthetic fallback row when no payment records exist but paidAmount > 0
  const displayPayments = (() => {
    if (payments && payments.length > 0) return payments;
    const paid = Number((purchaseView?.paidAmount ?? purchase.paidAmount) || 0);
    if (paid > 0) {
      return [
        {
          id: 'paid-fallback',
          paymentDate: purchaseView?.purchaseDate || purchase.purchaseDate,
          mode: 'CASH',
          amountPaid: paid,
          transactionRef: '',
          remarks: 'Recorded as aggregate paid amount',
        },
      ];
    }
    return [];
  })();

  useEffect(() => {
    const load = async () => {
      if (!purchase?.id) return;
      setPaymentsLoading(true);
      try {
        // Try non-paginated list first
        let rows = [];
        try {
          const listResp = await purchasePaymentApi.getListByPurchase(purchase.id);
          rows = listResp?.data?.responseData || listResp?.responseData || listResp?.data || [];
        } catch (e) {
          const resp = await purchasePaymentApi.getByPurchase(purchase.id, { page: 0, size: 50 });
          rows = resp?.data?.responseData || resp?.data || resp?.content || [];
        }
        setPayments(Array.isArray(rows) ? rows : []);
        // Also refresh purchase from backend to reflect server-side aggregates
        const pr = await purchaseApi.getById(purchase.id);
        const pdata = pr?.data || pr?.responseData || pr;
        if (pdata) setPurchaseView(pdata);
      } finally {
        setPaymentsLoading(false);
      }
    };
    load();
  }, [purchase?.id]);

  if (loading) {
    return (
      <Card className={className}>
        <div className="flex justify-center py-12">
          <LoadingSpinner size="lg" text="Loading purchase details..." />
        </div>
      </Card>
    );
  }

  if (!purchase) {
    return (
      <Card className={className}>
        <div className="text-center py-12">
          <svg
            className="mx-auto h-12 w-12 text-gray-400"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
            />
          </svg>
          <h3 className="mt-2 text-sm font-medium text-gray-900">
            Purchase not found
          </h3>
          <p className="mt-1 text-sm text-gray-500">
            The requested purchase could not be found.
          </p>
          <div className="mt-6">
            <Button variant="primary" onClick={() => navigate('/purchases')}>
              Back to Purchases
            </Button>
          </div>
        </div>
      </Card>
    );
  }

  const exportPdf = () => {
    try {
      const doc = new jsPDF();
      const title = `Purchase #${purchase.id}`;
      doc.setFontSize(16);
      doc.text(title, 14, 18);

      // Header info
      doc.setFontSize(11);
      doc.text(`Date: ${formatDate(purchase.purchaseDate)}`, 14, 26);
      doc.text(`Vendor: ${purchase.vendorName || purchase.companyName || '-'}`, 14, 32);
      doc.text(`Source Farm: ${purchase.sourceFarm || '-'}`, 14, 38);
      doc.text(`Vehicle: ${purchase.vehicleNumber || '-'}`, 14, 44);

      // Table of key figures
      const rows = [
        ['Quantity (birds)', String(purchase.quantity || 0)],
        ['Total Weight (kg)', String(purchase.totalWeight || 0)],
        ['Average Weight (kg)', String(purchase.averageWeight || 0)],
        ['Rate per Unit', formatCurrency(purchase.ratePerUnit || 0)],
        ['Mortality Count', String(purchase.mortalityCount || 0)],
        ['Total Amount', formatCurrency(purchase.totalAmount || 0)],
        ['Payment Status', String(purchase.paymentStatus || '-')],
        ['Status', String(purchase.status || '-')],
      ];
      doc.autoTable({
        head: [['Field', 'Value']],
        body: rows,
        startY: 50,
        theme: 'grid',
        styles: { fontSize: 10 },
        headStyles: { fillColor: [253, 189, 10], textColor: 0 },
      });

      // Notes
      if (purchase.notes) {
        const y = (doc.lastAutoTable && doc.lastAutoTable.finalY) || 50;
        doc.setFontSize(12);
        doc.text('Notes', 14, y + 10);
        doc.setFontSize(10);
        const split = doc.splitTextToSize(String(purchase.notes), 180);
        doc.text(split, 14, y + 16);
      }

      doc.save(`purchase_${purchase.id}.pdf`);
    } catch (e) {
      console.error('Failed to generate PDF', e);
      window.print();
    }
  };

  return (
    <div className={`space-y-6 ${className}`}>
      {/* Header */}
      <Card>
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">
              Purchase #{purchase.id}
            </h1>
            <div className="mt-2 flex items-center space-x-4">
              {getStatusBadge(purchase.status)}
              {getPaymentStatusBadge((purchaseView?.paymentStatus || purchase.paymentStatus))}
            </div>
          </div>
          <div className="mt-4 sm:mt-0 flex space-x-3">
            <Button
              variant="outline"
              onClick={() =>
                onEdit
                  ? onEdit(purchase)
                  : navigate(`/purchases/${purchase.id}/edit`)
              }
            >
              Edit
            </Button>
            <Button
              variant="outline"
              onClick={() => {
                // Duplicate: navigate to new purchase with prefilled data
                const clone = { ...purchase };
                delete clone.id;
                navigate('/purchases/new', { state: { initialData: clone } });
              }}
            >
              Duplicate
            </Button>
            {onDelete && (
              <Button variant="danger" onClick={() => onDelete(purchase)}>
                Delete
              </Button>
            )}
          </div>
        </div>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Details */}
        <div className="lg:col-span-2 space-y-6">
          {/* Purchase Information */}
          <Card title="Purchase Information">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-500">
                  Purchase Date
                </label>
                <p className="mt-1 text-sm text-gray-900">
                  {formatDate(purchase.purchaseDate)}
                </p>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-500">
                  Company
                </label>
                <p className="mt-1 text-sm text-gray-900">
                  {purchase.companyName}
                </p>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-500">
                  Vendor
                </label>
                <p className="mt-1 text-sm text-gray-900">
                  {purchase.vendorName || '-'}
                </p>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-500">
                  Source Farm
                </label>
                <p className="mt-1 text-sm text-gray-900">
                  {purchase.sourceFarm}
                </p>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-500">
                  Vehicle Number
                </label>
                <p className="mt-1 text-sm text-gray-900">
                  {purchase.vehicleNumber}
                </p>
              </div>
              {purchase.driverName && (
                <div>
                  <label className="block text-sm font-medium text-gray-500">
                    Driver Name
                  </label>
                  <p className="mt-1 text-sm text-gray-900">
                    {purchase.driverName}
                  </p>
                </div>
              )}
              {purchase.driverPhone && (
                <div>
                  <label className="block text-sm font-medium text-gray-500">
                    Driver Phone
                  </label>
                  <p className="mt-1 text-sm text-gray-900">
                    {purchase.driverPhone}
                  </p>
                </div>
              )}
            </div>
          </Card>

          {/* Purchase Details */}
          <Card title="Purchase Details">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-500">
                  Quantity
                </label>
                <p className="mt-1 text-lg font-semibold text-gray-900">
                  {purchase.quantity.toLocaleString()} birds
                </p>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-500">
                  Total Weight
                </label>
                <p className="mt-1 text-lg font-semibold text-gray-900">
                  {purchase.totalWeight} kg
                </p>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-500">
                  Average Weight
                </label>
                <p className="mt-1 text-lg font-semibold text-gray-900">
                  {purchase.averageWeight} kg
                </p>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-500">
                  Rate per Unit
                </label>
                <p className="mt-1 text-lg font-semibold text-gray-900">
                  {formatCurrency(purchase.ratePerUnit)}
                </p>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-500">
                  Mortality Count
                </label>
                <p className="mt-1 text-lg font-semibold text-red-600">
                  {purchase.mortalityCount || 0} birds
                </p>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-500">
                  Total Amount
                </label>
                <p className="mt-1 text-2xl font-bold text-gray-900">
                  {formatCurrency(purchase.totalAmount)}
                </p>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-500">
                  Paid Amount
                </label>
                <p className="mt-1 text-2xl font-bold text-green-700">
                  {formatCurrency(paidAmountToShow)}
                </p>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-500">
                  Balance Amount
                </label>
                <p className="mt-1 text-2xl font-bold text-orange-700">
                  {formatCurrency(outstandingToShow)}
                </p>
              </div>
            </div>
          </Card>

          {/* Additional Details */}
          {(purchase.shrinkage || purchase.shrinkageAmount || purchase.lifting || purchase.puneRate || purchase.puneDistrictRate || purchase.vehicleFillingDate) && (
            <Card title="Additional Details">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
                {purchase.shrinkage && (
                  <div>
                    <label className="block text-sm font-medium text-gray-500">
                      Shrinkage
                    </label>
                    <p className="mt-1 text-lg font-semibold text-gray-900">
                      {purchase.shrinkage}%
                    </p>
                  </div>
                )}
                {purchase.shrinkageAmount && (
                  <div>
                    <label className="block text-sm font-medium text-gray-500">
                      Shrinkage Amount
                    </label>
                    <p className="mt-1 text-lg font-semibold text-gray-900">
                      {formatCurrency(purchase.shrinkageAmount)}
                    </p>
                  </div>
                )}
                {purchase.lifting && (
                  <div>
                    <label className="block text-sm font-medium text-gray-500">
                      Lifting
                    </label>
                    <p className="mt-1 text-lg font-semibold text-gray-900">
                      {formatCurrency(purchase.lifting)}
                    </p>
                  </div>
                )}
                {purchase.puneRate && (
                  <div>
                    <label className="block text-sm font-medium text-gray-500">
                      Pune Rate
                    </label>
                    <p className="mt-1 text-lg font-semibold text-gray-900">
                      {formatCurrency(purchase.puneRate)}
                    </p>
                  </div>
                )}
                {purchase.puneDistrictRate && (
                  <div>
                    <label className="block text-sm font-medium text-gray-500">
                      Pune District Rate
                    </label>
                    <p className="mt-1 text-lg font-semibold text-gray-900">
                      {formatCurrency(purchase.puneDistrictRate)}
                    </p>
                  </div>
                )}
                {purchase.vehicleFillingDate && (
                  <div>
                    <label className="block text-sm font-medium text-gray-500">
                      Vehicle Filling Date
                    </label>
                    <p className="mt-1 text-lg font-semibold text-gray-900">
                      {formatDate(purchase.vehicleFillingDate)}
                    </p>
                  </div>
                )}
              </div>
            </Card>
          )}

          {/* Payment Summary */}
          <Card title="Payment Summary">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 items-start">
              <div>
                <label className="block text-sm font-medium text-gray-500">Payment Status</label>
                <div className="mt-1">{getPaymentStatusBadge((purchaseView?.paymentStatus || purchase.paymentStatus || '').toLowerCase())}</div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-500">Paid</label>
                <p className="mt-1 text-lg font-semibold text-green-700">{formatCurrency(paidAmountToShow)}</p>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-500">Outstanding</label>
                <p className="mt-1 text-lg font-semibold text-orange-700">
                  {formatCurrency(outstandingToShow)}
                </p>
              </div>
            </div>
            {/* Compact payment history */}
            <div className="mt-4">
              <div className="flex items-center justify-between mb-2">
                <div className="text-sm font-medium text-gray-700">Payment History</div>
                {displayPayments.length > 0 && (
                  <Button size="sm" variant="outline" onClick={() => setIsPaymentsModalOpen(true)}>View all</Button>
                )}
              </div>
              {paymentsLoading && <div className="text-sm text-gray-500">Loading payments...</div>}
              {!paymentsLoading && displayPayments.length === 0 && (
                <div className="text-sm text-gray-500">No payments recorded.</div>
              )}
              {!paymentsLoading && displayPayments.length > 0 && (
                <ul className="divide-y divide-gray-200 border border-gray-200 rounded-md">
                  {displayPayments.slice(0,5).map(p => (
                    <li key={p.id} className="flex justify-between items-center px-3 py-2 text-sm">
                      <div className="text-gray-700">{formatDate(p.paymentDate || p.date)} · {String(p.mode || p.paymentMode || '-')}</div>
                      <div className="font-medium text-gray-900">{formatCurrency(p.amountPaid || p.paymentAmount || 0)}</div>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </Card>

          {/* Notes */}
          <Card title="Notes">
            <p className="text-sm text-gray-700 whitespace-pre-wrap">
              {purchase.notes || 'No notes added for this purchase.'}
            </p>
          </Card>

          {/* Attachments */}
          {purchase.invoiceAttachments &&
            purchase.invoiceAttachments.length > 0 && (
              <Card title="Invoice Attachments">
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {purchase.invoiceAttachments.map((attachment, index) => (
                    <div
                      key={index}
                      className="border border-gray-200 rounded-lg p-4 hover:bg-gray-50"
                    >
                      <div className="flex items-center space-x-3">
                        <div className="flex-shrink-0">
                          <svg
                            className="w-8 h-8 text-blue-500"
                            fill="none"
                            stroke="currentColor"
                            viewBox="0 0 24 24"
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth={2}
                              d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                            />
                          </svg>
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium text-gray-900 truncate">
                            {attachment.name}
                          </p>
                          <p className="text-sm text-gray-500">
                            {attachment.size
                              ? `${(attachment.size / 1024 / 1024).toFixed(2)} MB`
                              : 'Unknown size'}
                          </p>
                        </div>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => window.open(attachment.url, '_blank')}
                        >
                          View
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              </Card>
            )}
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Summary */}
          <Card title="Summary">
          <div className="space-y-4">
            <div className="flex justify-between">
              <span className="text-sm text-gray-500">Total Amount</span>
              <span className="text-sm font-medium text-gray-900">
                {formatCurrency(purchase.totalAmount)}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-sm text-gray-500">Paid Amount</span>
              <span className="text-sm font-semibold text-green-700">
                {formatCurrency(paidAmountToShow)}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-sm text-gray-500">Outstanding</span>
              <span className="text-sm font-bold text-orange-700">
                {formatCurrency(outstandingToShow)}
              </span>
            </div>
          </div>
          </Card>

          {/* Quick Stats */}
          <Card title="Quick Stats">
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-500">
                  Survival Rate
                </label>
                <p className="mt-1 text-lg font-semibold text-green-600">
                  {(
                    ((purchase.quantity - (purchase.mortalityCount || 0)) /
                      purchase.quantity) *
                    100
                  ).toFixed(1)}
                  %
                </p>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-500">
                  Cost per kg
                </label>
                <p className="mt-1 text-lg font-semibold text-gray-900">
                  {formatCurrency(purchase.totalAmount / purchase.totalWeight)}
                </p>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-500">
                  Live Birds
                </label>
                <p className="mt-1 text-lg font-semibold text-gray-900">
                  {(
                    purchase.quantity - (purchase.mortalityCount || 0)
                  ).toLocaleString()}
                </p>
              </div>
            </div>
          </Card>

          {/* Actions */}
          <Card title="Actions">
            <div className="space-y-3">
              <Button
                variant="outline"
                className="w-full"
                onClick={() => window.print()}
              >
                Print Purchase
              </Button>
              <Button
                variant="outline"
                className="w-full"
                onClick={exportPdf}
              >
                Export to PDF
              </Button>
              <Button
                variant="outline"
                className="w-full"
                onClick={() => {
                  const clone = { ...purchase };
                  delete clone.id;
                  navigate('/purchases/new', { state: { initialData: clone } });
                }}
              >
                Duplicate Purchase
              </Button>
            </div>
          </Card>
        </div>
      </div>

      {/* Edit Payment Modal */}
      {isEditPaymentOpen && editingPayment && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-30">
          <div className="bg-white rounded-lg shadow-lg w-full max-w-md p-4">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-lg font-medium text-gray-900">Edit Payment</h3>
              <button className="text-gray-500" onClick={() => { setIsEditPaymentOpen(false); setEditingPayment(null); }}>✕</button>
            </div>

            <div className="space-y-3">
              <div>
                <label className="block text-sm font-medium text-gray-700">Payment Date</label>
                <input
                  type="date"
                  className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2"
                  value={(editingPayment.paymentDate || editingPayment.date || '').toString().slice(0,10)}
                  onChange={e => setEditingPayment(prev => ({ ...prev, paymentDate: e.target.value }))}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">Method</label>
                <select
                  className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2 bg-white text-gray-900"
                  value={(editingPayment.paymentMode || editingPayment.method || editingPayment.paymentMethod || 'CASH').toString().toUpperCase()}
                  onChange={e => setEditingPayment(prev => ({ ...prev, paymentMode: e.target.value }))}
                >
                  <option value="CASH">Cash</option>
                  <option value="ONLINE">Online</option>
                  <option value="BANK_TRANSFER">Bank Transfer</option>
                  <option value="UPI">UPI</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">Amount</label>
                <input
                  type="number"
                  step="0.01"
                  className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2"
                  value={editingPayment.paymentAmount || editingPayment.amount || 0}
                  onChange={e => setEditingPayment(prev => ({ ...prev, paymentAmount: Number(e.target.value) }))}
                />
              </div>
            </div>

            <div className="flex justify-end gap-2 mt-4">
              <Button variant="outline" onClick={() => { setIsEditPaymentOpen(false); setEditingPayment(null); }}>Cancel</Button>
              <Button
                variant="primary"
                onClick={async () => {
                  const payload = {
                    id: editingPayment.id,
                    purchaseId: purchase.id,
                    paymentDate: editingPayment.paymentDate || editingPayment.date,
                    amountPaid: Number(editingPayment.paymentAmount || editingPayment.amount || 0),
                    mode: String(editingPayment.paymentMode || editingPayment.method || editingPayment.paymentMethod || 'CASH').toUpperCase(),
                  };
                  await purchasePaymentApi.updatePayment(editingPayment.id, payload);
                  setIsEditPaymentOpen(false);
                  setEditingPayment(null);
                  // reload payments
                  const resp = await purchasePaymentApi.getByPurchase(purchase.id, { page: 0, size: 50 });
                  const rows = resp?.data || resp?.content || [];
                  setPayments(Array.isArray(rows) ? rows : []);
                  const pr = await purchaseApi.getById(purchase.id);
                  const pdata = pr?.data || pr?.responseData || pr;
                  if (pdata) setPurchaseView(pdata);
                }}
              >
                Save
              </Button>
            </div>
          </div>
        </div>
      )}
      {/* All Payments Modal */}
      {isPaymentsModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-30">
          <div className="bg-white rounded-lg shadow-lg w-full max-w-3xl p-4">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-lg font-medium text-gray-900">All Payments</h3>
              <button className="text-gray-500" onClick={() => setIsPaymentsModalOpen(false)}>✕</button>
            </div>
            {paymentsLoading ? (
              <div className="text-sm text-gray-500">Loading payments...</div>
            ) : displayPayments.length === 0 ? (
              <div className="text-sm text-gray-500">No payments recorded.</div>
            ) : (
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Date</th>
                      <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Method</th>
                      <th className="px-4 py-2 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Amount</th>
                      <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Reference</th>
                      <th className="px-4 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Remarks</th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {displayPayments.map(p => (
                      <tr key={p.id}>
                        <td className="px-4 py-2 text-sm text-gray-900">{formatDate(p.paymentDate || p.date)}</td>
                        <td className="px-4 py-2 text-sm text-gray-700">{String(p.mode || p.paymentMode || '-')}</td>
                        <td className="px-4 py-2 text-sm text-gray-900 text-right">{formatCurrency(p.amountPaid || p.paymentAmount || 0)}</td>
                        <td className="px-4 py-2 text-sm text-gray-700">{p.transactionRef || '-'}</td>
                        <td className="px-4 py-2 text-sm text-gray-700">{p.remarks || '-'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
            <div className="flex justify-end mt-4">
              <Button variant="outline" onClick={() => setIsPaymentsModalOpen(false)}>Close</Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

PurchaseDetail.propTypes = {
  purchase: PropTypes.shape({
    id: PropTypes.string.isRequired,
    purchaseDate: PropTypes.string.isRequired,
    vendorName: PropTypes.string.isRequired,
    sourceFarm: PropTypes.string.isRequired,
    vehicleNumber: PropTypes.string.isRequired,
    driverName: PropTypes.string,
    driverPhone: PropTypes.string,
    quantity: PropTypes.number.isRequired,
    totalWeight: PropTypes.number.isRequired,
    averageWeight: PropTypes.number.isRequired,
    ratePerUnit: PropTypes.number.isRequired,
    mortalityCount: PropTypes.number,
    totalAmount: PropTypes.number.isRequired,
    status: PropTypes.string.isRequired,
    paymentStatus: PropTypes.string.isRequired,
    notes: PropTypes.string,
    invoiceAttachments: PropTypes.array,
    // New optional fields
    shrinkage: PropTypes.number,
    shrinkageAmount: PropTypes.number,
    lifting: PropTypes.number,
    puneRate: PropTypes.number,
    puneDistrictRate: PropTypes.number,
    vehicleFillingDate: PropTypes.string,
  }),
  loading: PropTypes.bool,
  onEdit: PropTypes.func,
  onDelete: PropTypes.func,
  className: PropTypes.string,
};

export default PurchaseDetail;
