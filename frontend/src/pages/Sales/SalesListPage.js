import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import {
  Table,
  Button,
  Input,
  Select,
  Card,
  LoadingSpinner,
  Modal,
} from '../../components/common';
import { SearchableSelect } from '../../components/forms';
import { ConfirmModal } from '../../components/common/Modal';
import salesApi from '../../services/api/salesApi';
import retailSalesApi from '../../services/api/retailSalesApi';
import useSales from '../../hooks/useSales';
import useCustomer from '../../hooks/useCustomer';
import vehicleApi from '../../services/api/vehicleApi';

const SalesListPage = () => {
  const navigate = useNavigate();
  const { sales, loading, loadSales, deleteSale, updateFilters, clearFilters, hasFilters, filters, summaryStats } = useSales();
  const [searchParams, setSearchParams] = useSearchParams();
  const { customers, loadCustomers } = useCustomer();
  const [vehicleIdToNumber, setVehicleIdToNumber] = useState({});
  const [selectedRows, setSelectedRows] = useState([]);
  const [showNewSaleModal, setShowNewSaleModal] = useState(false);
  const [confirm, setConfirm] = useState({ open: false, sale: null });

  // Load data on component mount
  useEffect(() => {
    // Initialize filters from URL on first mount
    const urlSearch = searchParams.get('search') || '';
    const urlSource = searchParams.get('source') || 'all';
    const urlStatus = searchParams.get('status') || '';
    const urlCustomer = searchParams.get('customer') || '';
    const urlDate = searchParams.get('dateRange') || '';
    const urlPage = parseInt(searchParams.get('page') || '1', 10);
    const urlPageSize = parseInt(searchParams.get('pageSize') || '20', 10);

    // Ensure URL parameters are strings to prevent [object Object] issues
    const safeSearch = typeof urlSearch === 'string' ? urlSearch : '';
    const safeSource = typeof urlSource === 'string' ? urlSource : 'all';
    const safeStatus = typeof urlStatus === 'string' ? urlStatus : '';
    const safeCustomer = typeof urlCustomer === 'string' ? urlCustomer : '';
    const safeDate = typeof urlDate === 'string' ? urlDate : '';

    updateFilters({
      search: safeSearch,
      source: safeSource,
      status: safeStatus,
      customer: safeCustomer,
      dateRange: safeDate,
      page: isNaN(urlPage) ? 1 : urlPage,
      pageSize: isNaN(urlPageSize) ? 20 : urlPageSize,
    });

    loadCustomers();
    
    // Manually load sales data once after setting initial filters
    // Use a longer delay to ensure filters are properly set
    const timeoutId = setTimeout(() => {
      console.log('📞 Manual loadSales call from SalesListPage');
      loadSales();
    }, 200);
    
    // Cleanup timeout on unmount
    return () => clearTimeout(timeoutId);
    
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [loadCustomers]);

  // Cleanup effect to prevent memory leaks
  useEffect(() => {
    return () => {
      // Clear any pending timeouts or operations when component unmounts
      console.log('🧹 SalesListPage cleanup');
    };
  }, []);

  // Load vehicles once to map id -> vehicleNumber (for wholesale sales rows)
  useEffect(() => {
    const fetchVehicles = async () => {
      try {
        const resp = await vehicleApi.getAll();
        const list = resp?.data || resp?.responseData || [];
        const map = {};
        (Array.isArray(list) ? list : []).forEach(v => { if (v?.id != null) map[String(v.id)] = v.vehicleNumber || ''; });
        setVehicleIdToNumber(map);
      } catch (e) {
        setVehicleIdToNumber({});
      }
    };
    fetchVehicles();
  }, []);

  // Sync filters to URL
  useEffect(() => {
    const params = new URLSearchParams();
    if (filters.search && typeof filters.search === 'string') params.set('search', filters.search);
    if (filters.source && filters.source !== 'all' && typeof filters.source === 'string') params.set('source', filters.source);
    if (filters.status && typeof filters.status === 'string') params.set('status', filters.status);
    if (filters.customer && typeof filters.customer === 'string') params.set('customer', filters.customer);
    if (filters.dateRange && typeof filters.dateRange === 'string') params.set('dateRange', filters.dateRange);
    if (filters.page && Number(filters.page) > 1) params.set('page', String(filters.page));
    if (filters.pageSize && Number(filters.pageSize) !== 20) params.set('pageSize', String(filters.pageSize));
    const newQs = params.toString();
    if (newQs !== searchParams.toString()) setSearchParams(params);
  }, [filters, setSearchParams, searchParams]);

  const statusOptions = [
    { value: '', label: 'All Statuses' },
    { value: 'pending', label: 'Pending' },
    { value: 'paid', label: 'Paid' },
    { value: 'partial', label: 'Partial' },
    { value: 'overdue', label: 'Overdue' },
    { value: 'refunded', label: 'Refunded' },
  ];

  // Transform customers data for dropdown
  const customerOptions = [
    { value: '', label: 'All Buyers' },
    ...customers.map(customer => ({
      value: customer.id,
      label: customer.name,
    }))
  ];

  const dateRangeOptions = [
    { value: '', label: 'All Time' },
    { value: 'today', label: 'Today' },
    { value: 'week', label: 'This Week' },
    { value: 'month', label: 'This Month' },
    { value: 'quarter', label: 'This Quarter' },
  ];

  const sourceOptions = [
    { value: 'all', label: 'All Sales' },
    { value: 'wholesale', label: 'Wholesale Only' },
    { value: 'retail', label: 'Retail Only' },
  ];


  const getSourceBadge = src => {
    const isRetail = String(src).toLowerCase() === 'retail';
    const cls = isRetail ? 'bg-pink-100 text-pink-800' : 'bg-indigo-100 text-indigo-800';
    const label = isRetail ? 'Retail' : 'Wholesale';
    return (
      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${cls}`}>
        {label}
      </span>
    );
  };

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
        className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${statusClasses[status]}`}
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
      refunded: 'bg-gray-100 text-gray-800',
    };

    return (
      <span
        className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${statusClasses[status]}`}
      >
        {status.charAt(0).toUpperCase() + status.slice(1)}
      </span>
    );
  };


  const formatCurrency = amount => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 2,
    }).format(amount ?? 0);
  };

  const formatDate = value => {
    if (!value) return '-';
    let d = null;
    if (Array.isArray(value)) {
      const [y, m, day, hh = 0, mm = 0, ss = 0] = value;
      if (y && m && day) d = new Date(y, m - 1, day, hh, mm, ss);
    } else if (typeof value === 'string' || value instanceof Date) {
      d = new Date(value);
      if (isNaN(d)) {
        // try stripping timezone milliseconds
        try {
          const trimmed = String(value).replace(/Z$/, '').replace(/\..*$/, '');
          d = new Date(trimmed);
        } catch (_) {}
      }
    }
    
    if (d && !isNaN(d)) {
      // Return in DD/MM/YYYY format
      const day = String(d.getDate()).padStart(2, '0');
      const month = String(d.getMonth() + 1).padStart(2, '0');
      const year = d.getFullYear();
      return `${day}/${month}/${year}`;
    }
    return '-';
  };

  const columns = [
    {
      key: 'date',
      title: 'Date',
      sortable: true,
      render: value => formatDate(value),
    },
    {
      key: 'customer',
      title: 'Buyer',
      sortable: true,
      render: (_, row) => {
        const match = customers.find(c => String(c.id) === String(row.customerId));
        return match?.name || row.customer || '-';
      },
    },
    {
      key: 'source',
      title: 'Type',
      sortable: true,
      render: value => getSourceBadge(value || 'wholesale'),
    },
    {
      key: 'quantity',
      title: 'Quantity',
      sortable: true,
      render: value => value != null ? `${Number(value).toLocaleString()}` : 'NA',
    },
    {
      key: 'totalWeight',
      title: 'Weight',
      sortable: true,
      render: (value, row) => {
        // Show weight for both wholesale and retail sales
        return value != null ? `${Number(value).toFixed(2)} kg` : 'NA';
      },
    },
    {
      key: 'paperRate',
      title: 'Paper Rate',
      sortable: true,
      render: (value, row) => {
        const isRetail = String(row.source || '').toLowerCase() === 'retail';
        return isRetail && value != null ? formatCurrency(value) : 'NA';
      },
    },
    {
      key: 'minusRate',
      title: 'Minus',
      sortable: true,
      render: (value, row) => {
        const isRetail = String(row.source || '').toLowerCase() === 'retail';
        return isRetail && value != null ? formatCurrency(value) : 'NA';
      },
    },
    {
      key: 'actualRate',
      title: 'Actual Rate',
      sortable: true,
      render: (value, row) => {
        // Show actual rate for both wholesale and retail sales
        return value != null ? formatCurrency(value) : 'NA';
      },
    },
    {
      key: 'amount',
      title: 'Amount',
      sortable: true,
      render: (value, row) => {
        const isRetail = String(row.source || '').toLowerCase() === 'retail';
        return isRetail && value != null ? (
          <span className="font-semibold text-blue-600">{formatCurrency(value)}</span>
        ) : 'NA';
      },
    },
    {
      key: 'lifRate',
      title: 'LIF Rate',
      sortable: true,
      render: (value) => value != null ? formatCurrency(value) : 'NA',
    },
    {
      key: 'lifAmount',
      title: 'LIF Amount',
      sortable: true,
      render: (value, row) => {
        const isRetail = String(row.source || '').toLowerCase() === 'retail';
        return isRetail && value != null ? formatCurrency(value) : 'NA';
      },
    },
    {
      key: 'difference',
      title: 'Diff',
      sortable: true,
      render: (value, row) => {
        const isRetail = String(row.source || '').toLowerCase() === 'retail';
        return isRetail && value != null ? (
          <span className={Number(value) >= 0 ? 'text-green-700 font-semibold' : 'text-red-700 font-semibold'}>
            {formatCurrency(value)}
          </span>
        ) : 'NA';
      },
    },
    {
      key: 'profit',
      title: 'Profit',
      sortable: true,
      render: (value, row) => {
        const isRetail = String(row.source || '').toLowerCase() === 'retail';
        if (isRetail) {
          // For retail, profit = difference
          const profitValue = row.difference || 0;
          return (
            <span className={Number(profitValue) >= 0 ? 'text-green-700 font-semibold' : 'text-red-700 font-semibold'}>
              {formatCurrency(profitValue)}
            </span>
          );
        } else {
          // For wholesale, use original profit
          return value != null ? (
            <span className={Number(value) >= 0 ? 'text-green-700 font-semibold' : 'text-red-700 font-semibold'}>
              {formatCurrency(value)}
            </span>
          ) : 'NA';
        }
      },
    },
    {
      key: 'totalAmount',
      title: 'Total Amount',
      sortable: true,
      render: (value) => <span className="font-semibold">{value != null ? formatCurrency(value) : 'NA'}</span>,
    },
    {
      key: 'status',
      title: 'Status',
      sortable: true,
      render: value => getStatusBadge(value),
    },
    {
      key: 'paymentStatus',
      title: 'Payment',
      sortable: true,
      render: value => getPaymentStatusBadge(value),
    },
    {
      key: 'actions',
      title: 'Actions',
      render: (_, row) => (
        <div className="flex items-center space-x-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => {
              if (row.source === 'retail') {
                navigate(`/sales/retail/${row.id}`);
              } else {
                navigate(`/sales/${row.id}`);
              }
            }}
          >
            View
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={(e) => {
              e.stopPropagation();
              if (row.source === 'retail') {
                navigate(`/sales/retail/${row.id}/edit`);
              } else {
                navigate(`/sales/${row.id}/edit`);
              }
            }}
          >
            Edit
          </Button>
          <Button
            variant="danger"
            size="sm"
            onClick={(e) => {
              e.stopPropagation();
              setConfirm({ open: true, sale: row, action: 'delete' });
            }}
          >
            Delete
          </Button>
        </div>
      ),
    },
  ];

  const handleFilterChange = (key, value) => {
    console.log(`Sales filter change: ${key} = ${value} (type: ${typeof value})`);
    console.log('Current filters before change:', filters);
    
    // Check if the value actually changed to prevent unnecessary updates
    if (filters[key] === value) {
      console.log('📞 Filter value unchanged, skipping update');
      return;
    }
    
    const newFilters = { ...filters, [key]: value };
    console.log('New filters after change:', newFilters);
    updateFilters(newFilters);
  };

  const handleBulkAction = async (action) => {
    if (action === 'export') {
      try {
        // Build filters from current UI filters
        const filterParams = {};
        if (filters.source && filters.source !== 'all') filterParams.source = filters.source;
        if (filters.status) filterParams.paymentStatus = filters.status.toUpperCase();
        if (filters.customer) filterParams.customerId = filters.customer;
        if (filters.dateRange) filterParams.dateRange = filters.dateRange;

        // Default to CSV format for better compatibility
        const format = 'csv';
        filterParams.format = format;

        console.log('Exporting sales with filters:', filterParams);

        // Use service method if available
        if (salesApi.exportSales) {
          const blob = await salesApi.exportSales(format, filterParams);
          
          // Create download link
          const url = window.URL.createObjectURL(blob);
          const link = document.createElement('a');
          link.href = url;
          link.download = `sales_export_${new Date().toISOString().split('T')[0]}.${format === 'excel' ? 'xlsx' : 'csv'}`;
          document.body.appendChild(link);
          link.click();
          document.body.removeChild(link);
          window.URL.revokeObjectURL(url);
          
          console.log('Sales export completed successfully');
        } else {
          // Fallback to direct API call using reports export endpoint
          const params = new URLSearchParams();
          params.append('reportType', 'sales');
          params.append('format', format);
          
          if (filterParams.source && filterParams.source !== 'all') params.append('source', filterParams.source);
          if (filterParams.paymentStatus) params.append('paymentStatus', filterParams.paymentStatus);
          if (filterParams.customerId) params.append('customerId', filterParams.customerId);
          if (filterParams.dateRange) params.append('dateRange', filterParams.dateRange);
          
          // Use the correct reports export endpoint
          let endpoint;
          switch (format.toLowerCase()) {
            case 'csv':
              endpoint = '/api/reports/export/csv';
              break;
            case 'pdf':
              endpoint = '/api/reports/export/pdf';
              break;
            case 'excel':
            default:
              endpoint = '/api/reports/export/excel';
              break;
          }
          
          const resp = await fetch(`${endpoint}?${params.toString()}`, { 
            credentials: 'include',
            headers: {
              'Accept': 'application/octet-stream, text/csv, application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
            }
          });
          
          if (!resp.ok) {
            throw new Error(`Export failed: ${resp.status} ${resp.statusText}`);
          }
          
          const blob = await resp.blob();
          const url = window.URL.createObjectURL(blob);
          const link = document.createElement('a');
          link.href = url;
          link.download = `sales_export_${new Date().toISOString().split('T')[0]}.${format === 'excel' ? 'xlsx' : 'csv'}`;
          document.body.appendChild(link);
          link.click();
          document.body.removeChild(link);
          window.URL.revokeObjectURL(url);
        }
      } catch (e) {
        console.error('Export failed:', e);
        alert(`Export failed: ${e.message || 'Unknown error'}. Please try again.`);
      }
      return;
    }
    console.log(`Bulk action: ${action}`, selectedRows);
  };

  // Use sales from hook (already filtered for table display)
  const filteredSales = sales;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Sales</h1>
          <p className="mt-2 text-gray-600">
            Manage your poultry sales and track profit margins
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="primary" onClick={() => setShowNewSaleModal(true)}>
            New Sale
          </Button>
          <Button variant="outline" onClick={() => navigate('/sales/daily')}>
            Daily Retail Sales
          </Button>
        </div>
      </div>

      {/* Sales Summary */}
      <Card className="p-6">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <div className="text-center">
            <div className="text-sm font-medium text-gray-600 mb-2">Total Records</div>
            <div className="text-2xl font-bold text-gray-900">{summaryStats.totalRecords}</div>
          </div>
          <div className="text-center">
            <div className="text-sm font-medium text-gray-600 mb-2">Total Amount</div>
            <div className="text-2xl font-bold text-blue-600">{formatCurrency(summaryStats.totalAmount)}</div>
          </div>
          <div className="text-center">
            <div className="text-sm font-medium text-gray-600 mb-2">Total Paid</div>
            <div className="text-2xl font-bold text-green-600">{formatCurrency(summaryStats.totalPaid)}</div>
          </div>
          <div className="text-center">
            <div className="text-sm font-medium text-gray-600 mb-2">Total Balance</div>
            <div className="text-2xl font-bold text-orange-600">{formatCurrency(summaryStats.totalBalance)}</div>
          </div>
        </div>
      </Card>

      {/* Filters */}
      <Card className="p-6">
        <div className="space-y-4">
          {/* Main Filter Row */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="lg:col-span-1">
              <label className="block text-sm font-medium text-gray-700 mb-1">Sale Type</label>
              <Select
                options={sourceOptions}
                value={filters.source}
                onChange={value => handleFilterChange('source', value)}
                placeholder="All Sales"
              />
            </div>
            <div className="lg:col-span-1">
              <label className="block text-sm font-medium text-gray-700 mb-1">Payment Status</label>
              <Select
                options={statusOptions}
                value={filters.status}
                onChange={value => handleFilterChange('status', value)}
                placeholder="All Statuses"
              />
            </div>
            <div className="lg:col-span-1">
              <label className="block text-sm font-medium text-gray-700 mb-1">Buyer</label>
              <SearchableSelect
                options={customerOptions}
                value={filters.customer}
                onChange={value => handleFilterChange('customer', value)}
                placeholder="All Buyers"
                searchable
              />
            </div>
            <div className="lg:col-span-1">
              <label className="block text-sm font-medium text-gray-700 mb-1">Date Range</label>
              <Select
                options={dateRangeOptions}
                value={filters.dateRange}
                onChange={value => handleFilterChange('dateRange', value)}
                placeholder="All Time"
              />
            </div>
          </div>
          
          {/* Action Row */}
          <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-gray-200">
            <div className="text-sm text-gray-600">
              💡 <span className="font-medium">Tip:</span> Use Sale Type to switch between Wholesale and Retail
            </div>
            <Button variant="outline" size="sm" onClick={() => clearFilters()}>
              Clear All Filters
            </Button>
          </div>
        </div>
      </Card>

      {/* Bulk Actions */}
      {selectedRows.length > 0 && (
        <Card className="p-4">
          <div className="flex items-center justify-between">
            <span className="text-sm text-gray-600">
              {selectedRows.length} sale(s) selected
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
                onClick={() => handleBulkAction('invoice')}
              >
                Generate Invoice
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => handleBulkAction('delete')}
              >
                Delete
              </Button>
            </div>
          </div>
        </Card>
      )}

      {/* Table */}
      <Card>
        <Table
          data={filteredSales}
          columns={columns}
          loading={loading}
          sortable
          pagination
          pageSize={filters.pageSize || 20}
          initialPage={filters.page || 1}
          onPageChange={(p) => updateFilters({ page: p })}
          onPageSizeChange={(s) => updateFilters({ pageSize: s, page: 1 })}
          selectable
          selectedRows={selectedRows}
          onRowSelect={setSelectedRows}
          keyField="uniqueKey"
          onRowClick={row => {
            if (row.source === 'retail') {
              navigate(`/sales/retail/${row.id}`);
            } else {
              navigate(`/sales/${row.id}`);
            }
          }}
          emptyMessage="No sales found. Create your first sale to get started."
        />
      </Card>

      <ConfirmModal
        isOpen={confirm.open}
        onClose={() => setConfirm({ open: false, sale: null, action: null })}
        title={confirm.action === 'delete' ? 'Delete Sale' : 'Mark as Paid'}
        message={
          confirm.sale 
            ? confirm.action === 'delete' 
              ? `Are you sure you want to delete sale #${confirm.sale.id}? This action cannot be undone.`
              : `Mark sale #${confirm.sale.id} as fully paid?`
            : ''
        }
        confirmText={confirm.action === 'delete' ? 'Yes, Delete' : 'Yes, Mark Paid'}
        onConfirm={async () => {
          if (!confirm.sale) return;
          try {
            if (confirm.action === 'delete') {
              await deleteSale(confirm.sale.id, confirm.sale.source);
            } else {
              // Mark as paid - use correct API based on source
              if (confirm.sale.source === 'retail') {
                const resp = await retailSalesApi.getById(confirm.sale.id);
                const dto = resp?.data || resp;
                await retailSalesApi.update(confirm.sale.id, { ...dto, paidAmount: dto.saleAmount, balanceAmount: 0, paymentStatus: 'PAID' });
              } else {
                const resp = await salesApi.getById(confirm.sale.id);
                const dto = resp?.data || resp;
                await salesApi.update(confirm.sale.id, { ...dto, paidAmount: dto.saleAmount, balanceAmount: 0, paymentStatus: 'PAID' });
              }
            }
            setConfirm({ open: false, sale: null, action: null });
            await loadSales();
          } catch (e) {
            setConfirm({ open: false, sale: null, action: null });
          }
        }}
      />

      {/* New Sale Type Picker */}
      <Modal
        isOpen={showNewSaleModal}
        onClose={() => setShowNewSaleModal(false)}
        title="Create New Sale"
        size="sm"
      >
        <div className="space-y-4">
          <p className="text-sm text-gray-600">Choose the sale type to continue.</p>
          <div className="grid grid-cols-1 gap-3">
            <Button onClick={() => { setShowNewSaleModal(false); navigate('/sales/new'); }}>
              Wholesale Sale
            </Button>
            <Button variant="secondary" onClick={() => { setShowNewSaleModal(false); navigate('/sales/new-retail'); }}>
              Retail Sale
            </Button>
          </div>
        </div>
      </Modal>

    </div>
  );
};

export default SalesListPage;
