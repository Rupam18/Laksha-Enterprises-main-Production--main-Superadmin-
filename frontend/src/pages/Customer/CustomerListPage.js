import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Table,
  Button,
  Input,
  Select,
  Card,
  LoadingSpinner,
  ConfirmModal,
} from '../../components/common';
import { SearchableSelect } from '../../components/forms';
import useCustomer from '../../hooks/useCustomer';
import httpClient from '../../services/httpClient';
import { API_ENDPOINTS } from '../../services/apiEndpoints';

const CustomerListPage = () => {
  const navigate = useNavigate();
  const { customers, loading, loadCustomers, updateFilters, clearFilters, filters, deleteCustomer } = useCustomer();
  const [selectedRows, setSelectedRows] = useState([]);
  const [deleteModal, setDeleteModal] = useState({ isOpen: false, buyer: null });
  const [pageSize, setPageSize] = useState(10);
  const [currentPage, setCurrentPage] = useState(1);

  // Data is automatically loaded when filters change via useCustomer hook

  const statusOptions = [
    { value: '', label: 'All Statuses' },
    { value: true, label: 'Active' },
    { value: false, label: 'Inactive' },
  ];

  const buyerTypeOptions = [
    { value: '', label: 'All Types' },
    { value: 'RETAILER', label: 'Retailer' },
    { value: 'WHOLESALER', label: 'Wholesaler' },
  ];

  // Removed payment status, credit risk, and location static filters

  const getActiveBadge = isActive => {
    const label = isActive ? 'Active' : 'Inactive';
    const cls = isActive ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800';
    return (
      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${cls}`}>
        {label}
      </span>
    );
  };

  // Removed payment status badge (not part of backend DTO)

  // Removed credit risk badge (not part of backend DTO)

  const getRatingStars = rating => {
    const stars = [];
    const fullStars = Math.floor(rating);
    const hasHalfStar = rating % 1 !== 0;

    for (let i = 0; i < fullStars; i++) {
      stars.push(
        <svg
          key={i}
          className="w-4 h-4 text-yellow-400 fill-current"
          viewBox="0 0 20 20"
        >
          <path d="M10 15l-5.878 3.09 1.123-6.545L.489 6.91l6.572-.955L10 0l2.939 5.955 6.572.955-4.756 4.635 1.123 6.545z" />
        </svg>
      );
    }

    if (hasHalfStar) {
      stars.push(
        <svg
          key="half"
          className="w-4 h-4 text-yellow-400 fill-current"
          viewBox="0 0 20 20"
        >
          <defs>
            <linearGradient id="half">
              <stop offset="50%" stopColor="currentColor" />
              <stop offset="50%" stopColor="transparent" />
            </linearGradient>
          </defs>
          <path
            fill="url(#half)"
            d="M10 15l-5.878 3.09 1.123-6.545L.489 6.91l6.572-.955L10 0l2.939 5.955 6.572.955-4.756 4.635 1.123 6.545z"
          />
        </svg>
      );
    }

    const emptyStars = 5 - Math.ceil(rating);
    for (let i = 0; i < emptyStars; i++) {
      stars.push(
        <svg
          key={`empty-${i}`}
          className="w-4 h-4 text-gray-300 fill-current"
          viewBox="0 0 20 20"
        >
          <path d="M10 15l-5.878 3.09 1.123-6.545L.489 6.91l6.572-.955L10 0l2.939 5.955 6.572.955-4.756 4.635 1.123 6.545z" />
        </svg>
      );
    }

    return (
      <div className="flex items-center space-x-1">
        <div className="flex">{stars}</div>
        <span className="text-xs text-gray-500">({rating})</span>
      </div>
    );
  };

  const formatCurrency = amount => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 2,
    }).format(amount ?? 0);
  };

  const formatDate = dateString => {
    return new Date(dateString).toLocaleDateString();
  };

  // Use buyers from hook (already filtered)
  const filteredBuyers = customers;

  // Calculate customer receivables by fetching backend outstanding map and merging
  const [receivableTotals, setReceivableTotals] = useState({ totalOutstanding: 0 });
  useEffect(() => {
    const loadReceivables = async () => {
      try {
        const resp = await httpClient.get(API_ENDPOINTS.REPORTS.CUSTOMER_OUTSTANDING);
        const map = resp?.responseData || resp?.data || {};
        const totalOutstanding = Object.values(map || {}).reduce((s, v) => s + (typeof v === 'number' ? v : 0), 0);
        setReceivableTotals({ totalOutstanding, perCustomer: map });
      } catch {
        setReceivableTotals({ totalOutstanding: 0, perCustomer: {} });
      }
    };
    loadReceivables();
  }, []);

  // Calculate summary statistics
  const totalBuyers = filteredBuyers.length;
  const activeBuyers = filteredBuyers.filter(c => c.isActive === true).length;
  const totalOutstanding = receivableTotals.totalOutstanding || 0;

  const columns = [
    {
      key: 'name',
      title: 'Buyer Name',
      sortable: true,
      render: (value, row) => (
        <div>
          <span className="font-medium text-blue-600 hover:text-blue-800 cursor-pointer">
            {value}
          </span>
          <div className="text-xs text-gray-500">{row.id}</div>
        </div>
      ),
    },
    {
      key: 'buyerType',
      title: 'Type',
      sortable: true,
      render: value => {
        const isWholesaler = value === 'WHOLESALER';
        return (
          <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
            isWholesaler 
              ? 'bg-indigo-100 text-indigo-800' 
              : 'bg-pink-100 text-pink-800'
          }`}>
            {isWholesaler ? 'Wholesaler' : 'Retailer'}
          </span>
        );
      },
    },
    {
      key: 'contactPerson',
      title: 'Contact Person',
      render: value => <span className="text-sm text-gray-900">{value}</span>,
    },
    {
      key: 'phone',
      title: 'Phone',
      render: value => <span className="text-sm text-gray-900">{value}</span>,
    },
    {
      key: 'email',
      title: 'Email',
      render: value => <span className="text-sm text-gray-900">{value}</span>,
    },
    {
      key: 'address',
      title: 'Address',
    },
    {
      key: 'gstNumber',
      title: 'GST',
    },
    {
      key: 'paymentTerms',
      title: 'Payment Terms',
    },
    {
      key: 'isActive',
      title: 'Status',
      sortable: true,
      render: value => getActiveBadge(!!value),
    },
    {
      key: 'receivable',
      title: 'Outstanding',
      render: (_, row) => {
        const amt = receivableTotals.perCustomer?.[row.id] ?? 0;
        return <span className={amt > 0 ? 'text-red-600 font-medium' : 'text-green-600'}>{formatCurrency(amt)}</span>;
      },
    },
    {
      key: 'opening',
      title: 'Opening Balance',
      render: (_, row) => (
        <span className="text-gray-700">{formatCurrency(Number(row.outstandingOpeningBalance || 0))}</span>
      ),
    },
    {
      key: 'actions',
      title: 'Actions',
      render: (_, row) => (
        <div className="flex items-center space-x-2">
          <Button
            variant="outline"
            size="sm"
            onClick={(e) => { e.stopPropagation(); navigate(`/buyers/${row.id}/edit`); }}
          >
            Edit
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={(e) => { e.stopPropagation(); handleDeleteClick(row); }}
            className="text-red-600 hover:text-red-800 hover:bg-red-50"
          >
            Delete
          </Button>
        </div>
      ),
    },
  ];

  const handleFilterChange = (key, value) => {
    console.log('handleFilterChange called with:', key, value);
    updateFilters({ [key]: value });
  };

  const handleBulkAction = action => {
    console.log(`Bulk action: ${action}`, selectedRows);
  };

  const handleDeleteClick = (buyer) => {
    setDeleteModal({ isOpen: true, buyer });
  };

  const handleDeleteConfirm = async () => {
    if (deleteModal.buyer) {
      await deleteCustomer(deleteModal.buyer.id);
      setDeleteModal({ isOpen: false, buyer: null });
    }
  };

  const handleDeleteCancel = () => {
    setDeleteModal({ isOpen: false, buyer: null });
  };

  const handlePageSizeChange = (newPageSize) => {
    setPageSize(newPageSize);
    setCurrentPage(1); // Reset to first page when changing page size
  };

  const handlePageChange = (newPage) => {
    setCurrentPage(newPage);
  };

  // Payment status-like distribution for buyers based on receivables
  const buyersWithOutstanding = filteredBuyers.map(b => ({
    ...b,
    outstanding: receivableTotals.perCustomer?.[b.id] ?? 0,
  }));
  const paidUpCount = buyersWithOutstanding.filter(b => (b.outstanding || 0) === 0).length;
  const outstandingCount = buyersWithOutstanding.filter(b => (b.outstanding || 0) > 0).length;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Buyers</h1>
          <p className="mt-2 text-gray-600">
            Manage your poultry buyers and track receivables
          </p>
        </div>
        <Button variant="primary" onClick={() => navigate('/buyers/new')}>
          New Buyer
        </Button>
      </div>

      {/* Summary Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="p-4">
          <div className="text-center">
            <p className="text-2xl font-bold text-gray-900">{totalBuyers}</p>
            <p className="text-sm text-gray-600">Total Buyers</p>
          </div>
        </Card>
        <Card className="p-4">
          <div className="text-center">
            <p className="text-2xl font-bold text-green-600">{activeBuyers}</p>
            <p className="text-sm text-gray-600">Active Buyers</p>
          </div>
        </Card>
        <Card className="p-4">
          <div className="text-center">
            <p className="text-2xl font-bold text-red-600">{formatCurrency(totalOutstanding)}</p>
            <p className="text-sm text-gray-600">Outstanding Balance</p>
          </div>
        </Card>
      </div>

      {/* Filters */}
      <Card className="p-4">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <Input
            placeholder="Search buyers..."
            value={filters.search}
            onChange={e => handleFilterChange('search', e.target.value)}
          />
          <Select
            options={statusOptions}
            value={filters.isActive}
            onChange={value => handleFilterChange('isActive', value)}
            placeholder="Filter by status"
          />
          <Select
            options={buyerTypeOptions}
            value={filters.buyerType}
            onChange={value => handleFilterChange('buyerType', value)}
            placeholder="Filter by type"
          />
          <Button variant="outline" onClick={clearFilters}>Clear All Filters</Button>
        </div>
      </Card>

      {/* Bulk Actions */}
      {selectedRows.length > 0 && (
        <Card className="p-4">
          <div className="flex items-center justify-between">
            <span className="text-sm text-gray-600">
              {selectedRows.length} buyer(s) selected
            </span>
            <div className="flex items-center space-x-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => handleBulkAction('export')}
              >
                Export
              </Button>

              <Button
                variant="outline"
                size="sm"
                onClick={() => handleBulkAction('credit-check')}
              >
                Credit Check
              </Button>
            </div>
          </div>
        </Card>
      )}

      {/* Table */}
      <Card>
        <Table
          data={filteredBuyers}
          columns={columns}
          loading={loading}
          sortable
          pagination
          pageSize={pageSize}
          currentPage={currentPage}
          onPageChange={handlePageChange}
          onPageSizeChange={handlePageSizeChange}
          selectable
          selectedRows={selectedRows}
          onRowSelect={setSelectedRows}
          onRowClick={row => navigate(`/buyers/${row.id}`)}
          emptyMessage="No buyers found. Add your first buyer to get started."
        />
      </Card>

      {/* Receivables Analysis */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="p-6">
          <h3 className="text-lg font-medium text-gray-900 mb-4">
            Receivables Status
          </h3>
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-600">Outstanding</span>
              <div className="flex items-center space-x-2">
                <div className="w-24 bg-gray-200 rounded-full h-2">
                  <div
                    className="bg-red-500 h-2 rounded-full"
                    style={{ width: `${(filteredBuyers.length || 0) > 0 ? (outstandingCount / filteredBuyers.length) * 100 : 0}%` }}
                  ></div>
                </div>
                <span className="text-sm font-medium">{outstandingCount}</span>
              </div>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-600">Paid Up</span>
              <div className="flex items-center space-x-2">
                <div className="w-24 bg-gray-200 rounded-full h-2">
                  <div
                    className="bg-green-500 h-2 rounded-full"
                    style={{ width: `${(filteredBuyers.length || 0) > 0 ? (paidUpCount / filteredBuyers.length) * 100 : 0}%` }}
                  ></div>
                </div>
                <span className="text-sm font-medium">{paidUpCount}</span>
              </div>
            </div>
          </div>
        </Card>

        <Card className="p-6">
          <h3 className="text-lg font-medium text-gray-900 mb-4">
            Top Buyers by Outstanding Balance
          </h3>
          <div className="space-y-3">
            {buyersWithOutstanding
              .sort((a, b) => (b.outstanding || 0) - (a.outstanding || 0))
              .slice(0, 5)
              .map(buyer => (
                <div
                  key={buyer.id}
                  className="flex items-center justify-between p-3 bg-gray-50 rounded-lg"
                >
                  <div>
                    <p className="text-sm font-medium text-gray-900">
                      {buyer.name}
                    </p>
                    <p className="text-xs text-gray-500">{buyer.buyerType}</p>
                  </div>
                  <div className="text-right">
                    <p
                      className={`text-sm font-semibold ${buyer.outstanding > 0 ? 'text-red-600' : 'text-green-600'}`}
                    >
                      {formatCurrency(buyer.outstanding)}
                    </p>
                    <Button
                      variant="outline"
                      size="xs"
                      className="mt-1"
                      onClick={() => navigate(`/buyers/${buyer.id}`)}
                    >
                      View
                    </Button>
                  </div>
                </div>
              ))}
          </div>
        </Card>
      </div>

      {/* Delete Confirmation Modal */}
      <ConfirmModal
        isOpen={deleteModal.isOpen}
        onClose={handleDeleteCancel}
        onConfirm={handleDeleteConfirm}
        title="Delete Buyer"
        message={`Are you sure you want to delete "${deleteModal.buyer?.name}"? This action cannot be undone.`}
        confirmText="Delete"
        cancelText="Cancel"
        variant="danger"
      />
    </div>
  );
};

export default CustomerListPage;
