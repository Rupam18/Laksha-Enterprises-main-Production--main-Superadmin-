/**
 * Custom hook for Vendor data management
 * Encapsulates all vendor-related operations and state management
 */

import { useState, useEffect, useCallback } from 'react';
import { useToast } from '../contexts/ToastContext';
import { useLoading } from '../contexts/LoadingContext';

const useVendor = () => {
  const { showSuccess, showError } = useToast();
  const { setLoading } = useLoading();

  const [vendors, setVendors] = useState([]);
  const [currentVendor, setCurrentVendor] = useState(null);
  const [filters, setFilters] = useState({
    name: '',
    status: '',
    search: '',
  });
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 10,
    total: 0,
    totalPages: 0,
  });

  // Mock data for demonstration
  const mockVendors = [
    {
      id: 1,
      name: 'Farm Supply Co',
      email: 'contact@farmsupply.com',
      phone: '+1234567890',
      address: {
        street: '123 Farm Road',
        city: 'Rural County',
        state: 'State',
        zipCode: '12345',
        country: 'Country',
      },
      contactPerson: 'John Smith',
      taxId: 'TAX123456',
      outstandingBalance: 1500,
      totalPurchases: 25000,
      purchaseCount: 15,
      status: 'active',
      paymentTerms: 'Net 30',
      notes: 'Reliable supplier for feed and equipment',
      createdAt: '2024-01-01T00:00:00Z',
      updatedAt: '2024-01-15T10:00:00Z',
    },
    {
      id: 2,
      name: 'Poultry Equipment Ltd',
      email: 'sales@poultryequip.com',
      phone: '+1987654321',
      address: {
        street: '456 Industrial Ave',
        city: 'Equipment City',
        state: 'State',
        zipCode: '54321',
        country: 'Country',
      },
      contactPerson: 'Jane Doe',
      taxId: 'TAX654321',
      outstandingBalance: 2250,
      totalPurchases: 18000,
      purchaseCount: 8,
      status: 'active',
      paymentTerms: 'Net 15',
      notes: 'Specialized in poultry equipment and maintenance',
      createdAt: '2024-01-05T00:00:00Z',
      updatedAt: '2024-01-16T14:30:00Z',
    },
    {
      id: 3,
      name: 'Local Hatchery',
      email: 'orders@localhatchery.com',
      phone: '+1122334455',
      address: {
        street: '789 Hatchery Lane',
        city: 'Poultry Town',
        state: 'State',
        zipCode: '67890',
        country: 'Country',
      },
      contactPerson: 'Bob Johnson',
      taxId: 'TAX789012',
      outstandingBalance: 0,
      totalPurchases: 12000,
      purchaseCount: 6,
      status: 'active',
      paymentTerms: 'Cash on Delivery',
      notes: 'Quality chicks and young birds',
      createdAt: '2024-01-10T00:00:00Z',
      updatedAt: '2024-01-17T09:15:00Z',
    },
  ];

  // Mock purchase history for vendors
  const mockPurchaseHistory = {
    1: [
      {
        id: 1,
        date: '2024-01-15',
        amount: 2550,
        status: 'completed',
        notes: 'Regular feed order',
      },
      {
        id: 4,
        date: '2024-01-10',
        amount: 1200,
        status: 'completed',
        notes: 'Equipment purchase',
      },
    ],
    2: [
      {
        id: 2,
        date: '2024-01-16',
        amount: 2250,
        status: 'pending',
        notes: 'Equipment maintenance',
      },
    ],
    3: [
      {
        id: 3,
        date: '2024-01-17',
        amount: 3000,
        status: 'completed',
        notes: 'New batch of chicks',
      },
    ],
  };

  // Simulate API delay
  const simulateApiDelay = (ms = 1000) =>
    new Promise(resolve => setTimeout(resolve, ms));

  // Filter vendors based on current filters
  const getFilteredVendors = useCallback(() => {
    let filtered = [...mockVendors];

    if (filters.name) {
      const nameTerm = String(filters.name).toLowerCase();
      filtered = filtered.filter(vendor =>
        vendor.name.toLowerCase().includes(nameTerm)
      );
    }

    if (filters.status) {
      filtered = filtered.filter(vendor => vendor.status === filters.status);
    }

    if (filters.search) {
      const searchTerm = String(filters.search).toLowerCase();
      filtered = filtered.filter(
        vendor =>
          vendor.name.toLowerCase().includes(searchTerm) ||
          vendor.email.toLowerCase().includes(searchTerm) ||
          vendor.phone.includes(searchTerm) ||
          vendor.contactPerson.toLowerCase().includes(searchTerm)
      );
    }

    return filtered;
  }, [filters]);

  // Load vendors with pagination
  const loadVendors = useCallback(
    async (page = 1) => {
      setLoading('vendors', true, 'Loading vendors...');

      try {
        await simulateApiDelay();

        const filtered = getFilteredVendors();
        const startIndex = (page - 1) * pagination.limit;
        const endIndex = startIndex + pagination.limit;
        const paginatedData = filtered.slice(startIndex, endIndex);

        setVendors(paginatedData);
        setPagination(prev => ({
          ...prev,
          page,
          total: filtered.length,
          totalPages: Math.ceil(filtered.length / prev.limit),
        }));
      } catch (error) {
        showError(`Failed to load vendors: ${error.message}`);
      } finally {
        setLoading('vendors', false);
      }
    },
    [filters, pagination.limit, getFilteredVendors, setLoading, showError]
  );

  // Load single vendor by ID
  const loadVendor = useCallback(
    async id => {
      setLoading('vendor', true, 'Loading vendor details...');

      try {
        await simulateApiDelay(500);

        const vendor = mockVendors.find(v => v.id === parseInt(id));
        if (!vendor) {
          throw new Error('Vendor not found');
        }

        setCurrentVendor(vendor);
        return vendor;
      } catch (error) {
        showError(`Failed to load vendor: ${error.message}`);
        throw error;
      } finally {
        setLoading('vendor', false);
      }
    },
    [setLoading, showError]
  );

  // Create new vendor
  const createVendor = useCallback(
    async vendorData => {
      setLoading('create-vendor', true, 'Creating vendor...');

      try {
        await simulateApiDelay();

        const newVendor = {
          ...vendorData,
          id: Math.max(...mockVendors.map(v => v.id)) + 1,
          outstandingBalance: 0,
          totalPurchases: 0,
          purchaseCount: 0,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        };

        // In real implementation, this would be an API call
        mockVendors.push(newVendor);

        showSuccess('Vendor created successfully');
        await loadVendors(pagination.page);

        return newVendor;
      } catch (error) {
        showError(`Failed to create vendor: ${error.message}`);
        throw error;
      } finally {
        setLoading('create-vendor', false);
      }
    },
    [loadVendors, pagination.page, setLoading, showSuccess, showError]
  );

  // Update existing vendor
  const updateVendor = useCallback(
    async (id, vendorData) => {
      setLoading('update-vendor', true, 'Updating vendor...');

      try {
        await simulateApiDelay();

        const index = mockVendors.findIndex(v => v.id === parseInt(id));
        if (index === -1) {
          throw new Error('Vendor not found');
        }

        const updatedVendor = {
          ...mockVendors[index],
          ...vendorData,
          updatedAt: new Date().toISOString(),
        };

        mockVendors[index] = updatedVendor;

        if (currentVendor && currentVendor.id === parseInt(id)) {
          setCurrentVendor(updatedVendor);
        }

        showSuccess('Vendor updated successfully');
        await loadVendors(pagination.page);

        return updatedVendor;
      } catch (error) {
        showError(`Failed to update vendor: ${error.message}`);
        throw error;
      } finally {
        setLoading('update-vendor', false);
      }
    },
    [
      currentVendor,
      loadVendors,
      pagination.page,
      setLoading,
      showSuccess,
      showError,
    ]
  );

  // Delete vendor
  const deleteVendor = useCallback(
    async id => {
      setLoading('delete-vendor', true, 'Deleting vendor...');

      try {
        await simulateApiDelay();

        const index = mockVendors.findIndex(v => v.id === parseInt(id));
        if (index === -1) {
          throw new Error('Vendor not found');
        }

        // Check if vendor has outstanding balance
        if (mockVendors[index].outstandingBalance > 0) {
          throw new Error('Cannot delete vendor with outstanding balance');
        }

        mockVendors.splice(index, 1);

        showSuccess('Vendor deleted successfully');
        await loadVendors(pagination.page);
      } catch (error) {
        showError(`Failed to delete vendor: ${error.message}`);
        throw error;
      } finally {
        setLoading('delete-vendor', false);
      }
    },
    [loadVendors, pagination.page, setLoading, showSuccess, showError]
  );

  // Update vendor status
  const updateVendorStatus = useCallback(
    async (id, status) => {
      setLoading('update-status', true, 'Updating status...');

      try {
        await simulateApiDelay(500);

        const index = mockVendors.findIndex(v => v.id === parseInt(id));
        if (index === -1) {
          throw new Error('Vendor not found');
        }

        mockVendors[index] = {
          ...mockVendors[index],
          status,
          updatedAt: new Date().toISOString(),
        };

        showSuccess(`Vendor status updated to ${status}`);
        await loadVendors(pagination.page);
      } catch (error) {
        showError(`Failed to update status: ${error.message}`);
        throw error;
      } finally {
        setLoading('update-status', false);
      }
    },
    [loadVendors, pagination.page, setLoading, showSuccess, showError]
  );

  // Get vendor purchase history
  const getVendorPurchaseHistory = useCallback(
    async vendorId => {
      setLoading('purchase-history', true, 'Loading purchase history...');

      try {
        await simulateApiDelay(500);

        const history = mockPurchaseHistory[vendorId] || [];
        return history;
      } catch (error) {
        showError(`Failed to load purchase history: ${error.message}`);
        return [];
      } finally {
        setLoading('purchase-history', false);
      }
    },
    [setLoading, showError]
  );

  // Update vendor balance (for payments)
  const updateVendorBalance = useCallback(
    async (id, paymentAmount, type = 'payment') => {
      setLoading('update-balance', true, 'Updating balance...');

      try {
        await simulateApiDelay(500);

        const index = mockVendors.findIndex(v => v.id === parseInt(id));
        if (index === -1) {
          throw new Error('Vendor not found');
        }

        const currentBalance = mockVendors[index].outstandingBalance;
        let newBalance;

        if (type === 'payment') {
          newBalance = Math.max(0, currentBalance - paymentAmount);
        } else if (type === 'purchase') {
          newBalance = currentBalance + paymentAmount;
        } else {
          throw new Error('Invalid balance update type');
        }

        mockVendors[index] = {
          ...mockVendors[index],
          outstandingBalance: newBalance,
          updatedAt: new Date().toISOString(),
        };

        showSuccess(`Vendor balance updated successfully`);
        await loadVendors(pagination.page);

        return mockVendors[index];
      } catch (error) {
        showError(`Failed to update balance: ${error.message}`);
        throw error;
      } finally {
        setLoading('update-balance', false);
      }
    },
    [loadVendors, pagination.page, setLoading, showSuccess, showError]
  );

  // Get vendor statistics
  const getVendorStats = useCallback(async () => {
    try {
      const filtered = getFilteredVendors();

      const stats = {
        total: filtered.length,
        totalOutstanding: filtered.reduce(
          (sum, v) => sum + v.outstandingBalance,
          0
        ),
        totalPurchases: filtered.reduce((sum, v) => sum + v.totalPurchases, 0),
        averagePurchaseValue:
          filtered.length > 0
            ? filtered.reduce((sum, v) => sum + v.totalPurchases, 0) /
              filtered.reduce((sum, v) => sum + v.purchaseCount, 0)
            : 0,
        statusBreakdown: {
          active: filtered.filter(v => v.status === 'active').length,
          inactive: filtered.filter(v => v.status === 'inactive').length,
          suspended: filtered.filter(v => v.status === 'suspended').length,
        },
        topVendors: filtered
          .sort((a, b) => b.totalPurchases - a.totalPurchases)
          .slice(0, 5)
          .map(v => ({
            id: v.id,
            name: v.name,
            totalPurchases: v.totalPurchases,
            outstandingBalance: v.outstandingBalance,
          })),
      };

      return stats;
    } catch (error) {
      showError(`Failed to calculate statistics: ${error.message}`);
      return null;
    }
  }, [getFilteredVendors, showError]);

  // Update filters
  const updateFilters = useCallback(newFilters => {
    setFilters(prev => ({ ...prev, ...newFilters }));
    setPagination(prev => ({ ...prev, page: 1 })); // Reset to first page
  }, []);

  // Clear filters
  const clearFilters = useCallback(() => {
    setFilters({
      name: '',
      status: '',
      search: '',
    });
    setPagination(prev => ({ ...prev, page: 1 }));
  }, []);

  // Load vendors when filters change
  useEffect(() => {
    loadVendors(pagination.page);
  }, [filters]); // Only depend on filters, not loadVendors to avoid infinite loop

  return {
    // State
    vendors,
    currentVendor,
    filters,
    pagination,

    // Actions
    loadVendors,
    loadVendor,
    createVendor,
    updateVendor,
    deleteVendor,
    updateVendorStatus,
    updateVendorBalance,

    // Utilities
    getVendorStats,
    getVendorPurchaseHistory,
    updateFilters,
    clearFilters,

    // Computed
    hasFilters: Object.values(filters).some(value => value !== ''),
    isEmpty: vendors.length === 0,
    isFiltered: Object.values(filters).some(value => value !== ''),
  };
};

export default useVendor;
