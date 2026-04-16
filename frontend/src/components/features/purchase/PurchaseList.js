import React, { useState, useEffect, useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import PropTypes from 'prop-types';
import { useNavigate } from 'react-router-dom';
import {
  Table,
  Button,
  Input,
  Select,
  Card,
  LoadingSpinner,
} from '../../common';
import { SearchableSelect } from '../../forms';
import vendorApi from '../../../services/api/vendorApi';

const PurchaseList = ({
  purchases = [],
  loading = false,
  onEdit,
  onDelete,
  onView,
  className = '',
  // server pagination props
  server = false,
  page = 1,
  pageSize: externalPageSize,
  total = 0,
  onPageChange,
  onPageSizeChange,
  reload,
}) => {
  const navigate = useNavigate();
  const [filteredPurchases, setFilteredPurchases] = useState(purchases);
  const [filters, setFilters] = useState({
    search: '',
    vendor: '',
    company: '',
    status: '',
    dateRange: '',
    page: page || 1,
    pageSize: externalPageSize || 10,
  });
  const [searchParams, setSearchParams] = useSearchParams();
  const [vendorOptions, setVendorOptions] = useState([]);
  const [vendorLoading, setVendorLoading] = useState(false);

  // KPI calculations based on current dataset (server or client filtered)
  const dataForKpis = server ? purchases : filteredPurchases;
  const kpis = useMemo(() => {
    const totalPurchase = (dataForKpis || []).reduce((sum, p) => sum + Number(p.totalAmount || 0), 0);
    const totalPaid = (dataForKpis || []).reduce((sum, p) => sum + Number(p.paidAmount || 0), 0);
    const outstanding = totalPurchase - totalPaid;
    return { totalPurchase, totalPaid, outstanding };
  }, [dataForKpis]);

  // Align with backend enum PaymentStatus { PAID, PARTIAL, PENDING }
  const statusOptions = [
    { value: '', label: 'All Status' },
    { value: 'PAID', label: 'Paid' },
    { value: 'PARTIAL', label: 'Partial' },
    { value: 'PENDING', label: 'Pending' },
  ];

  const dateRangeOptions = [
    { value: '', label: 'All Time' },
    { value: 'today', label: 'Today' },
    { value: 'week', label: 'This Week' },
    { value: 'month', label: 'This Month' },
    { value: 'quarter', label: 'This Quarter' },
  ];

  // Load vendors from API
  useEffect(() => {
    const loadVendors = async () => {
      setVendorLoading(true);
      try {
        const response = await vendorApi.getAllVendors({ page: 0, size: 1000 });
        // Unwrap possible shapes: {data:[...]}, {data:{content:[...]}}, {responseData:[...]}
        let vendors = Array.isArray(response?.data)
          ? response.data
          : Array.isArray(response?.data?.content)
            ? response.data.content
            : Array.isArray(response?.responseData)
              ? response.responseData
              : [];
        
        const options = [
          { value: '', label: 'All Vendors' },
          ...vendors.map(vendor => ({
            value: vendor.id,
            label: vendor.name,
          })),
        ];
        setVendorOptions(options);
      } catch (error) {
        console.error('Failed to load vendors:', error);
        // Fallback to mock vendor options - India/Maharashtra specific
        const mockVendorOptions = [
          { value: '', label: 'All Vendors' },
          { value: 1, label: 'Green Valley Poultry Farm' },
          { value: 2, label: 'Sunrise Chicken Co.' },
          { value: 3, label: 'Mountain View Farms' },
          { value: 4, label: 'Coastal Poultry Supply' },
        ];
        setVendorOptions(mockVendorOptions);
      } finally {
        setVendorLoading(false);
      }
    };

    loadVendors();
  }, []);

  // Initialize from URL
  useEffect(() => {
    const urlSearch = searchParams.get('search') || '';
    const urlVendor = searchParams.get('vendor') || '';
    const urlCompany = searchParams.get('company') || '';
    const urlStatus = searchParams.get('status') || '';
    const urlDateRange = searchParams.get('dateRange') || '';
    const urlPage = parseInt(searchParams.get('page') || '1', 10);
    const urlPageSize = parseInt(searchParams.get('pageSize') || '10', 10);
    
    // Validate URL parameters to prevent [object Object] issues
    const cleanSearch = typeof urlSearch === 'string' ? urlSearch : '';
    const cleanVendor = typeof urlVendor === 'string' ? urlVendor : '';
    const cleanCompany = typeof urlCompany === 'string' ? urlCompany : '';
    const cleanStatus = typeof urlStatus === 'string' ? urlStatus : '';
    const cleanDateRange = typeof urlDateRange === 'string' ? urlDateRange : '';
    
    console.log('Initializing filters from URL:', {
      search: cleanSearch,
      vendor: cleanVendor,
      company: cleanCompany,
      status: cleanStatus,
      dateRange: cleanDateRange
    });
    
    setFilters(prev => ({
      ...prev,
      search: cleanSearch,
      vendor: cleanVendor,
      company: cleanCompany,
      status: cleanStatus,
      dateRange: cleanDateRange,
      page: isNaN(urlPage) ? 1 : urlPage,
      pageSize: isNaN(urlPageSize) ? 10 : urlPageSize,
    }));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Sync to URL
  useEffect(() => {
    const params = new URLSearchParams();
    
    // Only add string values to prevent [object Object] issues
    if (filters.search && typeof filters.search === 'string') {
      params.set('search', filters.search);
    }
    if (filters.vendor && typeof filters.vendor === 'string') {
      params.set('vendor', filters.vendor);
    }
    if (filters.company && typeof filters.company === 'string') {
      params.set('company', filters.company);
    }
    if (filters.status && typeof filters.status === 'string') {
      params.set('status', filters.status);
    }
    if (filters.dateRange && typeof filters.dateRange === 'string') {
      params.set('dateRange', filters.dateRange);
    }
    if (filters.page && Number(filters.page) > 1) {
      params.set('page', String(filters.page));
    }
    if (filters.pageSize && Number(filters.pageSize) !== 10) {
      params.set('pageSize', String(filters.pageSize));
    }
    
    const newQs = params.toString();
    if (newQs !== searchParams.toString()) {
      setSearchParams(params);
    }
  }, [filters, setSearchParams, searchParams]);

  // Filter purchases based on current filters
  useEffect(() => {
    if (server) {
      // For server-side filtering, just set filtered purchases to current purchases
      // The actual filtering is handled by the backend via the reload function
      setFilteredPurchases(purchases);
    } else {
      // Client-side filtering
      let filtered = [...purchases];

      // Search filter
      if (filters.search) {
        const term = String(filters.search ?? '').toLowerCase();
        filtered = filtered.filter(purchase => {
          const idStr = String(purchase?.id ?? '').toLowerCase();
          const companyStr = String(purchase?.companyName ?? '').toLowerCase();
          const sourceStr = String(purchase?.sourceFarm ?? '').toLowerCase();
          const vehicleStr = String(purchase?.vehicleNumber ?? '').toLowerCase();
          return (
            idStr.includes(term) || companyStr.includes(term) || sourceStr.includes(term) || vehicleStr.includes(term)
          );
        });
      }

      // Vendor filter
      if (filters.vendor) {
        filtered = filtered.filter(
          purchase => String(purchase.vendorId) === String(filters.vendor)
        );
      }

      // Company filter
      if (filters.company) {
        const companyTerm = filters.company.toLowerCase();
        filtered = filtered.filter(purchase => 
          purchase.companyName && 
          purchase.companyName.toLowerCase().includes(companyTerm)
        );
      }

      // Status filter
      if (filters.status) {
        const want = String(filters.status).toUpperCase();
        filtered = filtered.filter(purchase => String(purchase.paymentStatus).toUpperCase() === want);
      }

      // Date range filter (simplified)
      if (filters.dateRange) {
        const now = new Date();
        const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());

        filtered = filtered.filter(purchase => {
          const purchaseDate = purchase?.purchaseDate ? new Date(purchase.purchaseDate) : null;
          if (!purchaseDate || isNaN(purchaseDate.getTime())) return false;

          switch (filters.dateRange) {
            case 'today':
              return purchaseDate >= today;
            case 'week':
              const weekAgo = new Date(today.getTime() - 7 * 24 * 60 * 60 * 1000);
              return purchaseDate >= weekAgo;
            case 'month':
              const monthAgo = new Date(
                today.getFullYear(),
                today.getMonth() - 1,
                today.getDate()
              );
              return purchaseDate >= monthAgo;
            case 'quarter':
              const quarterAgo = new Date(
                today.getFullYear(),
                today.getMonth() - 3,
                today.getDate()
              );
              return purchaseDate >= quarterAgo;
            default:
              return true;
          }
        });
      }

      setFilteredPurchases(filtered);
    }
  }, [purchases, filters, server]);

  const handleFilterChange = (key, value) => {
    console.log(`Filter change: ${key} = ${value} (type: ${typeof value})`);
    console.log('Current filters before change:', filters);
    const newFilters = { ...filters, [key]: value };
    console.log('New filters after change:', newFilters);
    setFilters(newFilters);
    
    // For server-side filtering, trigger reload immediately
    if (server && reload) {
      console.log('Triggering reload with filters:', newFilters);
      reload(1, newFilters); // Reset to page 1 when filtering
    }
  };

  const clearFilters = () => {
    const clearedFilters = {
      search: '',
      vendor: '',
      company: '',
      status: '',
      dateRange: '',
      page: 1,
      pageSize: filters.pageSize,
    };
    setFilters(clearedFilters);
    
    // For server-side filtering, trigger reload immediately
    if (server && reload) {
      console.log('Clearing filters and reloading');
      reload(1, clearedFilters);
    }
  };

  const formatCurrency = amount => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      minimumFractionDigits: 0,
      maximumFractionDigits: 2,
    }).format(amount || 0);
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
      month: '2-digit',
      day: '2-digit'
    });
  };

  const getPaymentStatusBadge = status => {
    const statusClasses = {
      completed: 'bg-green-100 text-green-800',
      partial: 'bg-yellow-100 text-yellow-800',
      pending: 'bg-red-100 text-red-800',
      overdue: 'bg-red-200 text-red-900',
    };

    const statusLabels = {
      completed: 'Paid',
      partial: 'Partial',
      pending: 'Pending',
      overdue: 'Overdue',
    };

    return (
      <span
        className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${statusClasses[status] || 'bg-gray-100 text-gray-800'}`}
      >
        {statusLabels[status] || status}
      </span>
    );
  };

  const columns = [
    {
      key: 'id',
      title: 'Purchase ID',
      render: (value, row) => (
        <button
          onClick={() =>
            onView ? onView(row) : navigate(`/purchases/${row.id}`)
          }
          className="text-[#601e00] hover:text-black font-medium"
        >
          {value}
        </button>
      ),
    },
    {
      key: 'purchaseDate',
      title: 'Date',
      render: value => formatDate(value),
    },
    {
      key: 'companyName',
      title: 'Company',
      render: value => (
        <div className="text-sm text-gray-900">{value}</div>
      ),
    },
    {
      key: 'vendorName',
      title: 'Vendor',
      render: value => (
        <div className="text-sm text-gray-900">{value || '-'}</div>
      ),
    },
    {
      key: 'vehicleNumber',
      title: 'Vehicle No.',
    },
    {
      key: 'quantity',
      title: 'Quantity',
      render: value => `${Number(value || 0).toLocaleString()} birds`,
    },
    {
      key: 'totalWeight',
      title: 'Weight',
      render: value => `${value} kg`,
    },
    {
      key: 'ratePerUnit',
      title: 'Rate',
      render: value => formatCurrency(value),
    },
    {
      key: 'totalAmount',
      title: 'Total',
      render: value => formatCurrency(value),
    },
    {
      key: 'paidAmount',
      title: 'Paid',
      render: value => formatCurrency(value || 0),
    },
    {
      key: 'balanceAmount',
      title: 'Balance',
      render: (value, row) => {
        const balance = (row.totalAmount || 0) - (row.paidAmount || 0);
        return (
          <span
            className={
              balance > 0 ? 'text-red-600 font-medium' : 'text-green-600'
            }
          >
            {formatCurrency(balance)}
          </span>
        );
      },
    },
    {
      key: 'paymentStatus',
      title: 'Payment Status',
      render: value => getPaymentStatusBadge(value),
    },
    {
      key: 'actions',
      title: 'Actions',
      sortable: false,
      render: (_, row) => (
        <div className="flex items-center space-x-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() =>
              onEdit ? onEdit(row) : navigate(`/purchases/${row.id}/edit`)
            }
          >
            Edit
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() =>
              onView ? onView(row) : navigate(`/purchases/${row.id}`)
            }
          >
            View
          </Button>
          {onDelete && (
            <Button variant="danger" size="sm" onClick={() => onDelete(row)}>
              Delete
            </Button>
          )}
        </div>
      ),
    },
  ];

  if (loading) {
    return (
      <Card className={className}>
        <div className="flex justify-center py-8">
          <LoadingSpinner size="lg" text="Loading purchases..." />
        </div>
      </Card>
    );
  }

  return (
    <Card className={className}>
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-6">
        <div>
          <h2 className="text-lg font-medium text-gray-900">Purchases</h2>
          <p className="mt-1 text-sm text-gray-500">
            Manage your poultry purchases and track inventory
          </p>
        </div>
        <div className="mt-4 sm:mt-0">
          <Button variant="primary" onClick={() => navigate('/purchases/new')}>
            New Purchase
          </Button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        <div className="bg-[#fff7e0] border border-[#fdbd0a] rounded-lg p-4 shadow-sm">
          <div className="text-sm text-gray-600">Total Purchase</div>
          <div className="mt-1 text-2xl font-semibold text-[#601e00]">{formatCurrency(kpis.totalPurchase)}</div>
        </div>
        <div className="bg-[#ecfdf5] border border-green-300 rounded-lg p-4 shadow-sm">
          <div className="text-sm text-gray-600">Total Paid</div>
          <div className="mt-1 text-2xl font-semibold text-green-700">{formatCurrency(kpis.totalPaid)}</div>
        </div>
        <div className="bg-[#fef2f2] border border-red-300 rounded-lg p-4 shadow-sm">
          <div className="text-sm text-gray-600">Outstanding Balance</div>
          <div className="mt-1 text-2xl font-semibold text-red-700">{formatCurrency(kpis.outstanding)}</div>
        </div>
      </div>

      {/* Filters */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-4 mb-6">
        <Input
          placeholder="Search purchases..."
          value={filters.search}
          onChange={e => handleFilterChange('search', e.target.value)}
        />

        <div className="lg:col-span-2">
          <SearchableSelect
            placeholder={vendorLoading ? "Loading vendors..." : "Select vendor"}
            options={vendorOptions}
            value={filters.vendor}
            onChange={value => handleFilterChange('vendor', value)}
            loading={vendorLoading}
            disabled={vendorLoading}
          />
        </div>

        <Input
          placeholder="Filter by company..."
          value={filters.company}
          onChange={e => handleFilterChange('company', e.target.value)}
        />

        <Select
          placeholder="Select status"
          options={statusOptions}
          value={filters.status}
          onChange={value => handleFilterChange('status', value)}
        />

        <Select
          placeholder="Select date range"
          options={dateRangeOptions}
          value={filters.dateRange}
          onChange={value => handleFilterChange('dateRange', value)}
        />
      </div>

      {/* Clear Filters */}
      {(filters.search ||
        filters.vendor ||
        filters.company ||
        filters.status ||
        filters.dateRange) && (
        <div className="mb-4">
          <Button variant="outline" size="sm" onClick={clearFilters}>
            Clear Filters
          </Button>
          <span className="ml-2 text-sm text-gray-500">
            Showing {filteredPurchases.length} of {purchases.length} purchases
          </span>
        </div>
      )}

      {/* Table */}
      <Table
        data={server ? purchases : filteredPurchases}
        columns={columns}
        loading={loading}
        emptyMessage="No purchases found. Create your first purchase to get started."
        pagination={true}
        pageSize={filters.pageSize}
        initialPage={filters.page}
        currentPage={server ? page : undefined}
        serverPaginated={server}
        totalCount={server ? total : undefined}
        onPageChange={(p) => {
          setFilters(prev => ({ ...prev, page: p }));
          if (server && onPageChange) onPageChange(p);
        }}
        onPageSizeChange={(s) => {
          setFilters(prev => ({ ...prev, pageSize: s, page: 1 }));
          if (server && onPageSizeChange) onPageSizeChange(s);
        }}
        sortable={true}
      />
    </Card>
  );
};

PurchaseList.propTypes = {
  purchases: PropTypes.arrayOf(
    PropTypes.shape({
      id: PropTypes.string.isRequired,
      purchaseDate: PropTypes.string.isRequired,
      vendorId: PropTypes.string.isRequired,
      vendorName: PropTypes.string.isRequired,
      sourceFarm: PropTypes.string.isRequired,
      quantity: PropTypes.number.isRequired,
      totalWeight: PropTypes.number.isRequired,
      totalAmount: PropTypes.number.isRequired,
      status: PropTypes.string.isRequired,
    })
  ),
  loading: PropTypes.bool,
  onEdit: PropTypes.func,
  onDelete: PropTypes.func,
  onView: PropTypes.func,
  className: PropTypes.string,
};

export default PurchaseList;
