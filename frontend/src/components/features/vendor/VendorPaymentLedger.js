import React, { useState, useEffect, useCallback } from 'react';
import PropTypes from 'prop-types';
import { Table, Button, Card, LoadingSpinner } from '../../common';
import purchasePaymentApi from '../../../services/api/purchasePaymentApi';

const VendorPaymentLedger = ({ vendorId, className = '' }) => {
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const loadPayments = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await purchasePaymentApi.getByVendor(vendorId);
      const raw = response?.data || response?.responseData || response;
      const list = Array.isArray(raw) ? raw : (Array.isArray(raw?.content) ? raw.content : []);
      const paymentData = list.map(p => ({
        id: p.id,
        paymentDate: p.paymentDate || p.payment_date || p.date || p.createdAt,
        paymentMode: p.paymentMode || p.payment_mode || p.mode || p.method,
        paymentAmount: p.paymentAmount || p.payment_amount || p.amountPaid || p.amount,
        referenceNumber: p.referenceNumber || p.reference_number || p.txnRef || p.transactionRef || p.reference,
        remarks: p.remarks || p.note || p.notes || '',
        purchaseId: p.purchaseId || p.purchase_id,
        source: 'Purchase Payment'
      }));
      setPayments(Array.isArray(paymentData) ? paymentData : []);
    } catch (err) {
      console.error('Error loading purchase payments for vendor:', err);
      setError('Failed to load payment history');
    } finally {
      setLoading(false);
    }
  }, [vendorId]);

  useEffect(() => {
    if (vendorId) {
      loadPayments();
    }
  }, [vendorId, loadPayments]);

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      minimumFractionDigits: 0,
      maximumFractionDigits: 2,
    }).format(amount || 0);
  };

  const formatDate = (value) => {
    if (!value) return '-';
    // Handle arrays from Jackson timestamps [yyyy, M, d, H, m, s, nanos]
    if (Array.isArray(value)) {
      const [y, mo = 1, d = 1, h = 0, mi = 0, s = 0] = value;
      const dt = new Date(y, (mo - 1), d, h, mi, s);
      if (!isNaN(dt.getTime())) {
        return dt.toLocaleDateString('en-IN', { year: 'numeric', month: 'short', day: 'numeric' });
      }
    }
    // Handle ISO strings or millis
    const dt = typeof value === 'number' ? new Date(value) : new Date(String(value));
    if (!isNaN(dt.getTime())) {
      return dt.toLocaleDateString('en-IN', { year: 'numeric', month: 'short', day: 'numeric' });
    }
    return '-';
  };

  const getPaymentModeBadge = (mode) => {
    const normalizedMode = String(mode || '').toUpperCase();
    const modeStyles = {
      CASH: 'bg-green-100 text-green-800',
      BANK_TRANSFER: 'bg-blue-100 text-blue-800',
      BANK: 'bg-blue-100 text-blue-800',
      CHEQUE: 'bg-purple-100 text-purple-800',
      CHECK: 'bg-purple-100 text-purple-800',
      UPI: 'bg-orange-100 text-orange-800',
      CARD: 'bg-indigo-100 text-indigo-800',
      CREDIT_CARD: 'bg-indigo-100 text-indigo-800',
      DEBIT_CARD: 'bg-indigo-100 text-indigo-800',
      ONLINE: 'bg-cyan-100 text-cyan-800',
      OTHER: 'bg-gray-100 text-gray-800'
    };

    const displayText = normalizedMode.replace(/_/g, ' ') || 'CASH';
    
    return (
      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${modeStyles[normalizedMode] || modeStyles.OTHER}`}>
        {displayText}
      </span>
    );
  };

  const columns = [
    {
      key: 'paymentDate',
      title: 'DATE',
      render: value => (
        <span className="text-sm text-gray-900">
          {formatDate(value)}
        </span>
      )
    },
    {
      key: 'paymentAmount',
      title: 'AMOUNT',
      render: value => (
        <span className="text-sm font-semibold text-green-600">
          {formatCurrency(value)}
        </span>
      )
    },
    {
      key: 'paymentMode',
      title: 'METHOD',
      render: value => getPaymentModeBadge(value)
    },
    {
      key: 'referenceNumber',
      title: 'REFERENCE',
      render: value => (
        <span className="text-sm text-gray-600 font-mono">
          {value || '-'}
        </span>
      )
    },
    {
      key: 'remarks',
      title: 'REMARKS',
      render: value => (
        <span className="text-sm text-gray-600 max-w-xs truncate" title={value}>
          {value || '-'}
        </span>
      )
    },
    {
      key: 'source',
      title: 'SOURCE',
      render: value => (
        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
          {value}
        </span>
      )
    },
    {
      key: 'purchaseId',
      title: 'PURCHASE ID',
      render: value => (
        <span className="text-sm text-blue-600 font-medium">
          {value || '-'}
        </span>
      )
    }
  ];

  if (loading) {
    return (
      <Card className={className}>
        <div className="flex justify-center py-8">
          <LoadingSpinner size="lg" text="Loading payment history..." />
        </div>
      </Card>
    );
  }

  if (error) {
    return (
      <Card className={className}>
        <div className="text-center py-8">
          <p className="text-red-600 mb-4">{error}</p>
          <Button onClick={loadPayments} variant="outline">
            Try Again
          </Button>
        </div>
      </Card>
    );
  }

  return (
    <Card className={className}>
      <div className="flex items-center justify-between mb-4">
        <div>
          <h3 className="text-lg font-medium text-gray-900">Payment Ledger</h3>
          <p className="text-sm text-gray-600">
            {payments.length} payment{payments.length !== 1 ? 's' : ''} recorded
          </p>
        </div>
        <Button onClick={loadPayments} variant="outline" size="sm">
          Refresh
        </Button>
      </div>

      {payments.length > 0 && (
        <div className="mb-4 p-3 bg-blue-50 rounded-lg">
          <div className="flex items-start">
            <div className="flex-shrink-0">
              <svg className="h-5 w-5 text-blue-400" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
              </svg>
            </div>
            <div className="ml-3">
              <h4 className="text-sm font-medium text-blue-800">Payment Information</h4>
              <p className="text-sm text-blue-700">
                Payments for this vendor include payments made for purchases. These are payments made to settle purchase invoices.
              </p>
            </div>
          </div>
        </div>
      )}

      {payments.length === 0 ? (
        <div className="text-center py-8">
          <div className="text-gray-400 mb-2">
            <svg className="mx-auto h-12 w-12" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
          </div>
          <p className="text-gray-500">No purchase payments recorded yet</p>
        </div>
      ) : (
        <Table
          data={payments}
          columns={columns}
          className="min-w-full"
          pagination
          pageSize={10}
          emptyMessage="No purchase payments found for this vendor."
        />
      )}
    </Card>
  );
};

VendorPaymentLedger.propTypes = {
  vendorId: PropTypes.oneOfType([PropTypes.string, PropTypes.number]).isRequired,
  className: PropTypes.string
};

export default VendorPaymentLedger;
