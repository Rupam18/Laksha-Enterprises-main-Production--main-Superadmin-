import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Card, Button, LoadingSpinner, Table } from '../../components/common';
import { ConfirmModal } from '../../components/common';

import VendorPaymentLedger from '../../components/features/vendor/VendorPaymentLedger';
import VendorLedger from '../../components/features/vendor/VendorLedger';
import vendorApi from '../../services/api/vendorApi';
import purchaseApi from '../../services/api/purchaseApi';
import httpClient from '../../services/httpClient';
import { API_ENDPOINTS } from '../../services/apiEndpoints';
import { Pie } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  ArcElement,
  Tooltip,
  Legend,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
} from 'chart.js';

ChartJS.register(
  ArcElement,
  Tooltip,
  Legend,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement
);

const VendorDetailPage = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const [vendor, setVendor] = useState(null);
  const [purchaseHistory, setPurchaseHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [activeTab, setActiveTab] = useState('overview');
  
  // Pagination state for purchase history
  const [purchasePagination, setPurchasePagination] = useState({
    page: 1,
    pageSize: 10,
    total: 0,
    totalPages: 0,
  });


  // Load purchase history with pagination
  const loadPurchaseHistory = async (page = 1, customPageSize = null) => {
    try {
      const pageSize = customPageSize || purchasePagination.pageSize;
      const purchasesResp = await purchaseApi.getPurchasesByVendor(id, { 
        page: page - 1, // Backend is 0-based
        size: pageSize 
      });
      
      const items = purchasesResp?.data || purchasesResp?.pagination?.content || purchasesResp?.responseData || purchasesResp?.content || [];
      const list = Array.isArray(items) ? items : [];
      
      setPurchaseHistory(
        list.map(p => ({
          id: p.id,
          date: p.purchaseDate,
          quantity: p.quantity,
          unitPrice: p.ratePerUnit,
          totalAmount: p.totalAmount,
          status: p.paymentStatus,
          invoiceNumber: p.invoicePath || '',
        }))
      );

      // Update pagination info
      if (purchasesResp?.pagination) {
        setPurchasePagination(prev => ({
          ...prev,
          page: (purchasesResp.pagination.page || 0) + 1,
          total: purchasesResp.pagination.totalElements || 0,
          totalPages: purchasesResp.pagination.totalPages || 1,
        }));
      }
    } catch (error) {
      console.error('Error loading purchase history:', error);
      setPurchaseHistory([]);
    }
  };

  // Load vendor data from backend
  useEffect(() => {
    const fetchVendorData = async () => {
      setLoading(true);
      try {
        const resp = await vendorApi.getById(id);
        const v = resp?.data || resp?.responseData || resp;
        setVendor(v);

        // Payment ledger is handled by VendorPaymentLedger component

        // Load initial purchase history first
        await loadPurchaseHistory(1);

        // Use backend summaries for totals
        const [purchSummary, paySummary] = await Promise.all([
          httpClient.get(API_ENDPOINTS.PURCHASES.VENDOR_SUMMARY(id)),
          httpClient.get(API_ENDPOINTS.PURCHASE_PAYMENTS.VENDOR_SUMMARY(id)),
        ]);
        const ps = purchSummary?.responseData || purchSummary?.data || {};
        const pay = paySummary?.responseData || paySummary?.data || {};
        const totalAmount = ps.totalAmount ?? 0;
        const paidAmount = ps.paidAmount ?? pay.totalPaid ?? 0;
        const opening = Number((v && (v.outstandingOpeningBalance || v.outstandingBalance || 0)) || 0);
        
        // Fix Outstanding Balance calculation: (Opening Balance + Total Purchases) - Total Paid
        const outstandingAmount = (opening + totalAmount) - paidAmount;
        
        // Fix Average Order Value calculation: use total count from backend, not just current page
        const totalPurchaseCount = ps.totalCount ?? ps.count ?? purchasePagination.total ?? 0;
        const avgOrderValue = totalPurchaseCount > 0 ? totalAmount / totalPurchaseCount : 0;
        
        setVendor(prev => ({
          ...prev,
          totalPurchases: totalAmount,
          outstandingBalance: outstandingAmount,
          outstandingOpeningBalance: opening,
          totalPaid: paidAmount,
          averageOrderValue: avgOrderValue,
        }));
      } finally {
        setLoading(false);
      }
    };

    fetchVendorData();
  }, [id]);

  const getStatusBadge = status => {
    if (!status) return null;
    const statusClasses = {
      active: 'bg-green-100 text-green-800',
      inactive: 'bg-gray-100 text-gray-800',
      suspended: 'bg-red-100 text-red-800',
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
    if (!status) return <span className="text-xs text-gray-500">-</span>;
    const normalized = String(status).toUpperCase();
    const statusClasses = {
      PAID: 'bg-green-100 text-green-800',
      PARTIAL: 'bg-yellow-100 text-yellow-800',
      PENDING: 'bg-red-100 text-red-800',
    };
    const labelMap = { PAID: 'Paid', PARTIAL: 'Partial', PENDING: 'Pending' };
    return (
      <span
        className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${statusClasses[normalized] || 'bg-gray-100 text-gray-800'}`}
      >
        {labelMap[normalized] || normalized}
      </span>
    );
  };

  // Vendor rating removed per requirement

  const formatCurrency = amount => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      minimumFractionDigits: 0,
      maximumFractionDigits: 2,
    }).format(amount || 0);
  };

  const formatDate = value => {
    if (!value) return '-';
    let d;
    if (Array.isArray(value)) {
      const [y, m, day] = value; // month is 1-based
      d = new Date(y, (m || 1) - 1, day || 1);
    } else if (typeof value === 'string') {
      d = new Date(value);
    } else {
      d = new Date(value);
    }
    if (isNaN(d.getTime())) return '-';
    return d.toLocaleDateString('en-IN', { year: 'numeric', month: 'long', day: 'numeric' });
  };


  const purchaseColumns = [
    {
      key: 'id',
      title: 'Purchase ID',
      render: value => (
        <span className="font-medium text-blue-600 hover:text-blue-800 cursor-pointer">
          {value}
        </span>
      ),
    },
    {
      key: 'date',
      title: 'Date',
      render: value => formatDate(value),
    },
    {
      key: 'quantity',
      title: 'Quantity',
      render: value => `${value.toLocaleString()} units`,
    },
    {
      key: 'unitPrice',
      title: 'Rate',
      render: value => formatCurrency(value),
    },
    {
      key: 'totalAmount',
      title: 'Total Amount',
      render: value => (
        <span className="font-semibold">{formatCurrency(value)}</span>
      ),
    },
    {
      key: 'paymentStatus',
      title: 'Payment Status',
      render: value => getPaymentStatusBadge(value),
    },
    {
      key: 'actions',
      title: 'Actions',
      render: (_, row) => (
        <Button
          variant="outline"
          size="sm"
          onClick={() => navigate(`/purchases/${row.id}`)}
        >
          View
        </Button>
      ),
    },
  ];


  const handleEdit = () => {
    navigate(`/vendors/${id}/edit`);
  };

  const handleDelete = async () => {
    setDeleting(true);

    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 2000));

      // Navigate back to list
      navigate('/vendors');
    } catch (error) {
      console.error('Error deleting vendor:', error);
    } finally {
      setDeleting(false);
      setShowDeleteModal(false);
    }
  };

  const handleNewPurchase = () => {
    navigate('/purchases/new', { state: { preselectedVendor: vendor } });
  };

  // Pagination handlers for purchase history
  const handlePurchasePageChange = (page) => {
    setPurchasePagination(prev => ({ ...prev, page }));
    loadPurchaseHistory(page);
  };

  const handlePurchasePageSizeChange = (pageSize) => {
    setPurchasePagination(prev => ({ ...prev, pageSize, page: 1 }));
    loadPurchaseHistory(1, pageSize);
  };



  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-96">
        <LoadingSpinner size="lg" text="Loading vendor details..." />
      </div>
    );
  }

  if (!vendor) {
    return (
      <div className="text-center py-12">
        <h2 className="text-2xl font-bold text-gray-900">Vendor Not Found</h2>
        <p className="mt-2 text-gray-600">
          The vendor you're looking for doesn't exist.
        </p>
        <Button
          variant="primary"
          className="mt-4"
          onClick={() => navigate('/vendors')}
        >
          Back to Vendors
        </Button>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <div className="flex items-center space-x-3">
            <h1 className="text-2xl font-bold text-gray-900">{vendor.name}</h1>
            {getStatusBadge(vendor.status)}
          </div>
          <p className="mt-2 text-gray-600">
            Vendor ID: {vendor.id} • Member since {formatDate(vendor.createdAt)}
          </p>
        </div>

        <div className="flex items-center space-x-3">
          <Button variant="outline" onClick={() => navigate('/vendors')}>
            Back to List
          </Button>
          <Button variant="outline" onClick={handleNewPurchase}>
            New Purchase
          </Button>

          <Button variant="outline" onClick={handleEdit}>
            Edit
          </Button>
          <Button variant="danger" onClick={() => setShowDeleteModal(true)}>
            Delete
          </Button>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
        <Card className="p-4">
          <div className="text-center">
            <p className="text-2xl font-bold text-red-600">
              {formatCurrency(vendor.outstandingBalance || 0)}
            </p>
            <p className="text-sm text-gray-600">Outstanding Balance</p>
          </div>
        </Card>
        <Card className="p-4">
          <div className="text-center">
            <p className="text-2xl font-bold text-blue-600">
              {formatCurrency(vendor.outstandingOpeningBalance || 0)}
            </p>
            <p className="text-sm text-gray-600">Opening Balance</p>
          </div>
        </Card>
        <Card className="p-4">
          <div className="text-center">
            <p className="text-2xl font-bold text-indigo-600">
              {formatCurrency(vendor.totalPurchases || 0)}
            </p>
            <p className="text-sm text-gray-600">Total Purchases</p>
          </div>
        </Card>
        <Card className="p-4">
          <div className="text-center">
            <p className="text-2xl font-bold text-green-600">
              {formatCurrency(vendor.totalPaid || 0)}
            </p>
            <p className="text-sm text-gray-600">Total Paid</p>
          </div>
        </Card>
        <Card className="p-4">
          <div className="text-center">
            <p className="text-2xl font-bold text-purple-600">
              {formatCurrency(vendor.averageOrderValue || 0)}
            </p>
            <p className="text-sm text-gray-600">Average Order Value</p>
          </div>
        </Card>
      </div>

      {/* Tabs */}
      <div className="border-b border-gray-200">
        <nav className="-mb-px flex space-x-8">
          <button
            onClick={() => setActiveTab('overview')}
            className={`py-2 px-1 border-b-2 font-medium text-sm ${
              activeTab === 'overview'
                ? 'border-[#fdbd0a] text-[#601e00]'
                : 'border-transparent text-gray-500 hover:text-[#601e00] hover:border-[#fdbd0a]'
            }`}
          >
            Overview
          </button>
          <button
            onClick={() => setActiveTab('purchases')}
            className={`py-2 px-1 border-b-2 font-medium text-sm ${
              activeTab === 'purchases'
                ? 'border-[#fdbd0a] text-[#601e00]'
                : 'border-transparent text-gray-500 hover:text-[#601e00] hover:border-[#fdbd0a]'
            }`}
          >
            Purchase History
          </button>
          <button
            onClick={() => setActiveTab('payments')}
            className={`py-2 px-1 border-b-2 font-medium text-sm ${
              activeTab === 'payments'
                ? 'border-[#fdbd0a] text-[#601e00]'
                : 'border-transparent text-gray-500 hover:text-[#601e00] hover:border-[#fdbd0a]'
            }`}
          >
            Payment Ledger
          </button>
          <button
            onClick={() => setActiveTab('ledger')}
            className={`py-2 px-1 border-b-2 font-medium text-sm ${
              activeTab === 'ledger'
                ? 'border-[#fdbd0a] text-[#601e00]'
                : 'border-transparent text-gray-500 hover:text-[#601e00] hover:border-[#fdbd0a]'
            }`}
          >
            Complete Ledger
          </button>
        </nav>
      </div>

      {/* Tab Content */}
      {activeTab === 'overview' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Contact Information */}
          <Card>
            <div className="px-6 py-4 border-b border-gray-200">
              <h3 className="text-lg font-medium text-gray-900">
                Contact Information
              </h3>
            </div>
            <div className="px-6 py-4 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-500">
                  Email
                </label>
                <p className="mt-1 text-sm text-gray-900">
                  <a
                    href={`mailto:${vendor.email}`}
                    className="text-blue-600 hover:text-blue-800"
                  >
                    {vendor.email}
                  </a>
                </p>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-500">
                  Phone
                </label>
                <p className="mt-1 text-sm text-gray-900">
                  <a
                    href={`tel:${vendor.phone}`}
                    className="text-blue-600 hover:text-blue-800"
                  >
                    {vendor.phone}
                  </a>
                </p>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-500">
                  Address
                </label>
                <p className="mt-1 text-sm text-gray-900">{vendor.address}</p>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-500">
                  Contact Person
                </label>
                <p className="mt-1 text-sm text-gray-900">
                  {vendor.contactPerson} - {vendor.contactTitle}
                </p>
              </div>

              {vendor.website && (
                <div>
                  <label className="block text-sm font-medium text-gray-500">
                    Website
                  </label>
                  <p className="mt-1 text-sm text-gray-900">
                    <a
                      href={vendor.website}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-blue-600 hover:text-blue-800"
                    >
                      {vendor.website}
                    </a>
                  </p>
                </div>
              )}
            </div>
          </Card>

          {/* Payment Information */}
          <Card>
            <div className="px-6 py-4 border-b border-gray-200">
              <h3 className="text-lg font-medium text-gray-900">
                Payment Information
              </h3>
            </div>
            <div className="px-6 py-4 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-500">
                  Payment Terms
                </label>
                <p className="mt-1 text-sm text-gray-900">
                  {vendor.paymentTerms}
                </p>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-500">
                  Preferred Payment Method
                </label>
                <p className="mt-1 text-sm text-gray-900">
                  {vendor.preferredPaymentMethod}
                </p>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-500">
                  Tax ID
                </label>
                <p className="mt-1 text-sm text-gray-900">{vendor.taxId}</p>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-500">
                  Bank Information
                </label>
                <p className="mt-1 text-sm text-gray-900">
                  {vendor.bankName} - Account: {vendor.bankAccount}
                </p>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-500">
                  Credit Utilization
                </label>
                <div className="mt-1">
                  <div className="flex justify-between text-sm text-gray-600 mb-1">
                    <span>{formatCurrency(vendor.outstandingBalance)}</span>
                    <span>{formatCurrency(vendor.creditLimit)}</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div
                      className={`h-2 rounded-full ${
                        vendor.outstandingBalance / vendor.creditLimit > 0.8
                          ? 'bg-red-500'
                          : vendor.outstandingBalance / vendor.creditLimit > 0.6
                            ? 'bg-yellow-500'
                            : 'bg-green-500'
                      }`}
                      style={{
                        width: `${(vendor.outstandingBalance / vendor.creditLimit) * 100}%`,
                      }}
                    ></div>
                  </div>
                  <p className="text-xs text-gray-500 mt-1">
                    {(
                      (vendor.outstandingBalance / vendor.creditLimit) *
                      100
                    ).toFixed(1)}
                    % of credit limit used
                  </p>
                </div>
              </div>
            </div>
          </Card>

          {/* Notes */}
          {vendor.notes && (
            <Card className="lg:col-span-2">
              <div className="px-6 py-4 border-b border-gray-200">
                <h3 className="text-lg font-medium text-gray-900">Notes</h3>
              </div>
              <div className="px-6 py-4">
                <p className="text-sm text-gray-900 whitespace-pre-wrap">
                  {vendor.notes}
                </p>
              </div>
            </Card>
          )}
        </div>
      )}

      {activeTab === 'purchases' && (
        <div className="space-y-6">
          <Card>
            <div className="px-6 py-4 border-b border-gray-200">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-medium text-gray-900">
                  Purchase History
                </h3>
                <Button variant="primary" size="sm" onClick={handleNewPurchase}>
                  New Purchase
                </Button>
              </div>
            </div>
            <Table
              data={purchaseHistory}
              columns={purchaseColumns}
              pagination={true}
              pageSize={purchasePagination.pageSize}
              currentPage={purchasePagination.page}
              serverPaginated={true}
              totalCount={purchasePagination.total}
              onPageChange={handlePurchasePageChange}
              onPageSizeChange={handlePurchasePageSizeChange}
              emptyMessage="No purchases found for this vendor."
            />
          </Card>

          {/* Analytics: Mortality ratio and distribution */}
          <Card>
            <div className="px-6 py-4 border-b border-gray-200">
              <h3 className="text-lg font-medium text-gray-900">Analytics</h3>
            </div>
            <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Mortality Ratio */}
              <div className="max-w-xs">
                <h4 className="text-sm font-medium text-gray-700 mb-3">
                  Mortality Ratio (Birds)
                </h4>
                {purchaseHistory.length === 0 ? (
                  <p className="text-sm text-gray-500">No data</p>
                ) : (
                  (() => {
                    const total = purchaseHistory.reduce((s, p) => s + (p.quantity || 0), 0);
                    const mort = purchaseHistory.reduce((s, p) => s + (p.mortalityCount || 0), 0);
                    const live = Math.max(0, total - mort);
                    const data = {
                      labels: ['Live', 'Mortality'],
                      datasets: [
                        {
                          data: [live, mort],
                          backgroundColor: ['#22c55e', '#ef4444'],
                        },
                      ],
                    };
                    return <Pie data={data} />;
                  })()
                )}
              </div>

              {/* Purchases Value Split (simple pie-like legend) */}
              <div className="max-w-xs">
                <h4 className="text-sm font-medium text-gray-700 mb-3">
                  Purchases Split
                </h4>
                {purchaseHistory.length === 0 ? (
                  <p className="text-sm text-gray-500">No data</p>
                ) : (
                  (() => {
                    const groups = purchaseHistory.reduce((acc, p) => {
                      const k = String(p.status || 'PENDING').toUpperCase();
                      acc[k] = (acc[k] || 0) + (p.totalAmount || 0);
                      return acc;
                    }, {});
                    const data = {
                      labels: Object.keys(groups),
                      datasets: [
                        {
                          label: 'Amount',
                          data: Object.values(groups),
                          backgroundColor: ['#22c55e', '#eab308', '#ef4444', '#64748b'],
                        },
                      ],
                    };
                    return <Pie data={data} />;
                  })()
                )}
              </div>
            </div>
          </Card>
        </div>
      )}

      {activeTab === 'payments' && (
        <div className="space-y-6">
          <Card>
            <div className="px-6 py-4 border-b border-gray-200">
              <h3 className="text-lg font-medium text-gray-900">
                Payment Ledger
              </h3>
            </div>
            <div className="p-6">
              <VendorPaymentLedger vendorId={id} />
            </div>
          </Card>
        </div>
      )}

      {activeTab === 'ledger' && vendor && (
        <VendorLedger vendorId={id} vendorName={vendor.name} />
      )}

      {/* Delete Confirmation Modal */}
      <ConfirmModal
        isOpen={showDeleteModal}
        onClose={() => setShowDeleteModal(false)}
        onConfirm={handleDelete}
        title="Delete Vendor"
        message={`Are you sure you want to delete vendor ${vendor.name}? This action cannot be undone and will affect all related purchase records.`}
        confirmText={deleting ? 'Deleting...' : 'Delete'}
        variant="danger"
      />
    </div>
  );
};

export default VendorDetailPage;
