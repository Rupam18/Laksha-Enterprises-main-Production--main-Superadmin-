import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import {
  Table,
  Button,
  Input,
  Select,
  Card,
} from '../../components/common';
import { SearchableSelect } from '../../components/forms';
import vendorApi from '../../services/api/vendorApi';
import httpClient from '../../services/httpClient';
import { API_ENDPOINTS } from '../../services/apiEndpoints';

const VendorListPage = () => {
  const navigate = useNavigate();
  const [vendors, setVendors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({
    search: '',
    status: '',
    paymentStatus: '',
    page: 1,
    pageSize: 10,
  });
  const [selectedRows, setSelectedRows] = useState([]);
  const [searchParams, setSearchParams] = useSearchParams();

  // Ensure vendors is always an array
  const safeVendors = Array.isArray(vendors) ? vendors : [];
  
  // Debug logging
  console.log('Vendors state:', vendors, 'Safe vendors:', safeVendors);

  // Load vendors from API
  useEffect(() => {
    // Initialize filters from URL
    const urlSearch = searchParams.get('search') || '';
    const urlStatus = searchParams.get('status') || '';
    const urlPage = parseInt(searchParams.get('page') || '1', 10);
    const urlPageSize = parseInt(searchParams.get('pageSize') || '10', 10);
    
    // Ensure URL parameters are strings to prevent [object Object] issues
    const safeSearch = typeof urlSearch === 'string' ? urlSearch : '';
    const safeStatus = typeof urlStatus === 'string' ? urlStatus : '';
    
    setFilters(prev => ({
      ...prev,
      search: safeSearch,
      status: safeStatus,
      page: isNaN(urlPage) ? 1 : urlPage,
      pageSize: isNaN(urlPageSize) ? 10 : urlPageSize,
    }));

    const fetchVendors = async () => {
      setLoading(true);
      try {
        // Use getAllVendors which unwraps ApiResponse and returns { success, data }
        const response = await vendorApi.getAllVendors({ page: 0, size: 1000 });
        const list = Array.isArray(response?.data)
          ? response.data
          : Array.isArray(response?.data?.content)
            ? response.data.content
            : Array.isArray(response?.responseData)
              ? response.responseData
              : [];
        // Fetch purchase summaries per vendor to compute outstanding
        const summaries = await Promise.all(
          list.map(async v => {
            try {
              const resp = await httpClient.get(API_ENDPOINTS.PURCHASES.VENDOR_SUMMARY(v.id));
              const s = resp?.responseData || resp?.data || {};
              return {
                id: v.id,
                totalAmount: s.totalAmount ?? 0,
                paidAmount: s.paidAmount ?? 0,
                outstandingAmount: s.outstandingAmount ?? Math.max(0, (s.totalAmount ?? 0) - (s.paidAmount ?? 0)),
              };
            } catch {
              return { id: v.id, totalAmount: 0, paidAmount: 0, outstandingAmount: 0 };
            }
          })
        );
        const merged = list.map(v => {
          const s = summaries.find(x => x.id === v.id) || {};
          return { ...v, totalPurchases: s.totalAmount, outstandingBalance: s.outstandingAmount };
        });
        setVendors(merged);
      } catch (error) {
        console.error('Failed to load vendors:', error);
        // Provide fallback mock data for development - India/Maharashtra specific
        const mockVendors = [
          {
            id: 1,
            name: 'Green Valley Poultry Farm',
            contactPerson: 'John Smith',
            phone: '+91-9876543210',
            address: '123 Farm Road, Green Valley, Pune, Maharashtra 411001',
            gstNumber: 'GST123456789',
            paymentTerms: '30 days',
            createdAt: '2025-09-10T11:28:04.087286',
            updatedAt: '2025-09-10T11:28:04.087286'
          },
          {
            id: 2,
            name: 'Sunrise Chicken Co.',
            contactPerson: 'Sarah Johnson',
            phone: '+91-9876543211',
            address: '456 Poultry Lane, Sunrise City, Mumbai, Maharashtra 400001',
            gstNumber: 'GST987654321',
            paymentTerms: '15 days',
            createdAt: '2025-09-10T11:28:04.096003',
            updatedAt: '2025-09-10T11:28:04.096003'
          },
          {
            id: 3,
            name: 'Mountain View Farms',
            contactPerson: 'Mike Wilson',
            phone: '+91-9876543212',
            address: '789 Mountain Road, Nashik, Maharashtra 422001',
            gstNumber: 'GST456789123',
            paymentTerms: '45 days',
            createdAt: '2025-09-10T11:28:04.103514',
            updatedAt: '2025-09-10T11:28:04.103514'
          },
          {
            id: 4,
            name: 'Coastal Poultry Supply',
            contactPerson: 'Lisa Brown',
            phone: '+91-9876543213',
            address: '321 Ocean Drive, Thane, Maharashtra 400601',
            gstNumber: 'GST789123456',
            paymentTerms: '30 days',
            createdAt: '2025-09-10T11:28:04.111789',
            updatedAt: '2025-09-10T11:28:04.111789'
          }
        ];
        setVendors(mockVendors);
      } finally {
        setLoading(false);
      }
    };

    fetchVendors();
  }, []);

  // Sync filters to URL
  useEffect(() => {
    const params = new URLSearchParams();
    if (filters.search && typeof filters.search === 'string') params.set('search', filters.search);
    if (filters.status && typeof filters.status === 'string') params.set('status', filters.status);
    if (filters.page && Number(filters.page) > 1) params.set('page', String(filters.page));
    if (filters.pageSize && Number(filters.pageSize) !== 10) params.set('pageSize', String(filters.pageSize));
    const newQs = params.toString();
    if (newQs !== searchParams.toString()) setSearchParams(params);
  }, [filters, setSearchParams, searchParams]);

  const statusOptions = [
    { value: '', label: 'All Statuses' },
    { value: 'active', label: 'Active' },
    { value: 'inactive', label: 'Inactive' },
  ];



  const formatCurrency = amount => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      minimumFractionDigits: 0,
      maximumFractionDigits: 2,
    }).format(amount || 0);
  };


  const columns = [
    {
      key: 'name',
      title: 'Vendor Name',
      sortable: true,
      render: (value, row) => (
        <div>
          <span className="font-medium text-[#601e00] hover:text-black cursor-pointer">
            {value}
          </span>
          {/* Hide vendor ID per requirement */}
        </div>
      ),
    },
    {
      key: 'contactPerson',
      title: 'Contact Person',
      render: (value, row) => (
        <div>
          <div className="text-sm text-gray-900">{value}</div>
          <div className="text-xs text-gray-500">{row.phone}</div>
        </div>
      ),
    },
    {
      key: 'address',
      title: 'Address',
      render: value => (
        <div className="text-sm text-gray-600 max-w-xs truncate" title={value}>
          {value}
        </div>
      ),
    },
    {
      key: 'gstNumber',
      title: 'GST Number',
      render: value => (
        <span className="text-sm font-mono text-gray-600">{value || 'N/A'}</span>
      ),
    },
    {
      key: 'paymentTerms',
      title: 'Payment Terms',
      render: value => <span className="text-sm text-gray-600">{value || 'N/A'}</span>,
    },
    {
      key: 'createdAt',
      title: 'Created',
      sortable: true,
      render: value => {
        const format = (v) => {
          if (!v) return 'N/A';
          if (Array.isArray(v)) {
            const [y, mo=1, d=1] = v; const dt = new Date(y, mo-1, d);
            return isNaN(dt.getTime()) ? 'N/A' : dt.toLocaleDateString('en-IN');
          }
          const dt = new Date(String(v));
          return isNaN(dt.getTime()) ? 'N/A' : dt.toLocaleDateString('en-IN');
        };
        return (
          <span className="text-sm text-gray-600">{format(value)}</span>
        );
      },
    },
    {
      key: 'actions',
      title: 'Actions',
      render: (_, row) => (
        <div className="flex items-center space-x-2">
          <Button
            variant="outline"
            size="sm"
            onClick={(e) => { e.stopPropagation(); navigate(`/vendors/${row.id}`); }}
          >
            View
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={(e) => { e.stopPropagation(); navigate(`/vendors/${row.id}/edit`); }}
          >
            Edit
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={(e) => { e.stopPropagation(); handleDeleteVendor(row.id); }}
            className="text-red-600 hover:text-red-800"
          >
            Delete
          </Button>
        </div>
      ),
    },
  ];

  const handleFilterChange = (key, value) => {
    setFilters(prev => ({ ...prev, [key]: value }));
  };

  const handleDeleteVendor = async (vendorId) => {
    if (window.confirm('Are you sure you want to delete this vendor?')) {
      try {
        await vendorApi.delete(vendorId);
        // Refresh the vendor list
        const response = await vendorApi.getAllVendors({ page: 0, size: 1000 });
        const list = Array.isArray(response?.data)
          ? response.data
          : Array.isArray(response?.data?.content)
            ? response.data.content
            : Array.isArray(response?.responseData)
              ? response.responseData
              : [];
        setVendors(list);
      } catch (error) {
        console.error('Failed to delete vendor:', error);
        alert('Failed to delete vendor. Please try again.');
      }
    }
  };

  const handleBulkAction = action => {
    console.log(`Bulk action: ${action}`, selectedRows);
    // Implement bulk actions here
  };

  const filteredVendors = safeVendors.filter(vendor => {
    if (filters.search) {
      const searchTerm = String(filters.search).toLowerCase();
      if (
        !vendor.name.toLowerCase().includes(searchTerm) &&
        !vendor.contactPerson.toLowerCase().includes(searchTerm) &&
        !vendor.phone.includes(searchTerm) &&
        !vendor.address.toLowerCase().includes(searchTerm) &&
        !vendor.gstNumber.toLowerCase().includes(searchTerm)
      ) {
        return false;
      }
    }
    if (filters.status) {
      // For now, we'll consider all vendors as active since backend doesn't have isActive field
      // You can add this field to the backend if needed
      if (filters.status === 'inactive') return false;
    }
    return true;
  });

  // Apply client-side pagination
  const startIndex = (filters.page - 1) * filters.pageSize;
  const pageItems = filteredVendors.slice(startIndex, startIndex + filters.pageSize);

  // Calculate summary statistics
  const totalVendors = filteredVendors.length;
  const activeVendors = filteredVendors.length; // All vendors are considered active for now
  const totalOutstanding = filteredVendors.reduce((sum, vendor) => sum + (vendor.outstandingBalance || 0), 0);
  const inactiveVendors = 0; // No inactive vendors for now

  // Calculate payment status distribution
  const paymentStatusDistribution = {
    current: filteredVendors.filter(vendor => (vendor.outstandingBalance || 0) === 0).length,
    overdue: filteredVendors.filter(vendor => (vendor.outstandingBalance || 0) > 0).length,
    paidUp: filteredVendors.filter(vendor => (vendor.outstandingBalance || 0) === 0).length
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Vendors</h1>
          <p className="mt-2 text-gray-600">
            Manage your poultry suppliers and track outstanding payments
          </p>
        </div>
        <Button variant="primary" onClick={() => navigate('/vendors/new')}>
          New Vendor
        </Button>
      </div>

      {/* Summary Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card className="p-4">
          <div className="text-center">
            <p className="text-2xl font-bold text-gray-900">{totalVendors}</p>
            <p className="text-sm text-gray-600">Total Vendors</p>
          </div>
        </Card>
        <Card className="p-4">
          <div className="text-center">
            <p className="text-2xl font-bold text-green-600">{activeVendors}</p>
            <p className="text-sm text-gray-600">Active Vendors</p>
          </div>
        </Card>
        <Card className="p-4">
          <div className="text-center">
            <p className="text-2xl font-bold text-red-600">
              {formatCurrency(totalOutstanding)}
            </p>
            <p className="text-sm text-gray-600">Outstanding Balance</p>
          </div>
        </Card>
        <Card className="p-4">
          <div className="text-center">
            <p className="text-2xl font-bold text-orange-600">
              {inactiveVendors}
            </p>
            <p className="text-sm text-gray-600">Inactive Vendors</p>
          </div>
        </Card>
      </div>

      {/* Filters */}
      <Card className="p-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Input
            placeholder="Search vendors..."
            value={filters.search}
            onChange={e => handleFilterChange('search', e.target.value)}
          />
          <Select
            options={statusOptions}
            value={filters.status}
            onChange={value => handleFilterChange('status', value)}
            placeholder="Filter by status"
          />
        </div>
      </Card>

      {/* Bulk Actions */}
      {selectedRows.length > 0 && (
        <Card className="p-4">
          <div className="flex items-center justify-between">
            <span className="text-sm text-gray-600">
              {selectedRows.length} vendor(s) selected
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
                onClick={() => handleBulkAction('payment-reminder')}
              >
                Send Payment Reminder
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => handleBulkAction('deactivate')}
              >
                Deactivate
              </Button>
            </div>
          </div>
        </Card>
      )}

      {/* Table */}
      <Card>
        <Table
          data={pageItems}
          columns={columns}
          loading={loading}
          sortable
          pagination
          pageSize={filters.pageSize}
          initialPage={filters.page}
          onPageChange={(p) => setFilters(prev => ({ ...prev, page: p }))}
          onPageSizeChange={(s) => setFilters(prev => ({ ...prev, pageSize: s, page: 1 }))}
          selectable
          selectedRows={selectedRows}
          onRowSelect={setSelectedRows}
          onRowClick={row => navigate(`/vendors/${row.id}`)}
          emptyMessage="No vendors found. Add your first vendor to get started."
        />
      </Card>

      {/* Outstanding Payments Analysis */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="p-6">
          <h3 className="text-lg font-medium text-gray-900 mb-4">
            Payment Status Distribution
          </h3>
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-600">Current Payments</span>
              <div className="flex items-center space-x-2">
                <div className="w-24 bg-gray-200 rounded-full h-2">
                  <div
                    className="bg-green-500 h-2 rounded-full"
                    style={{
                      width: `${totalVendors > 0 ? (paymentStatusDistribution.current / totalVendors) * 100 : 0}%`,
                    }}
                  ></div>
                </div>
                <span className="text-sm font-medium">
                  {paymentStatusDistribution.current}
                </span>
              </div>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-600">Overdue Payments</span>
              <div className="flex items-center space-x-2">
                <div className="w-24 bg-gray-200 rounded-full h-2">
                  <div
                    className="bg-red-500 h-2 rounded-full"
                    style={{
                      width: `${totalVendors > 0 ? (paymentStatusDistribution.overdue / totalVendors) * 100 : 0}%`,
                    }}
                  ></div>
                </div>
                <span className="text-sm font-medium">
                  {paymentStatusDistribution.overdue}
                </span>
              </div>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-600">Paid Up</span>
              <div className="flex items-center space-x-2">
                <div className="w-24 bg-gray-200 rounded-full h-2">
                  <div
                    className="bg-[#fdbd0a] h-2 rounded-full"
                    style={{
                      width: `${totalVendors > 0 ? (paymentStatusDistribution.paidUp / totalVendors) * 100 : 0}%`,
                    }}
                  ></div>
                </div>
                <span className="text-sm font-medium">
                  {paymentStatusDistribution.paidUp}
                </span>
              </div>
            </div>
          </div>
        </Card>

        <Card className="p-6">
          <h3 className="text-lg font-medium text-gray-900 mb-4">
            Top Vendors by Outstanding Balance
          </h3>
          <div className="space-y-3">
            {filteredVendors
              .sort((a, b) => b.outstandingBalance - a.outstandingBalance)
              .slice(0, 5)
              .map(vendor => (
                <div
                  key={vendor.id}
                  className="flex items-center justify-between p-3 bg-gray-50 rounded-lg"
                >
                  <div>
                    <p className="text-sm font-medium text-gray-900">
                      {vendor.name}
                    </p>
                    <p className="text-xs text-gray-500">{vendor.id}</p>
                  </div>
                  <div className="text-right">
                    <p
                      className={`text-sm font-semibold ${vendor.outstandingBalance > 0 ? 'text-red-600' : 'text-green-600'}`}
                    >
                      {formatCurrency(vendor.outstandingBalance)}
                    </p>
                    <p className="text-xs text-gray-500">
                      {vendor.paymentStatus}
                    </p>
                  </div>
                </div>
              ))}
          </div>
        </Card>
      </div>
    </div>
  );
};

export default VendorListPage;
