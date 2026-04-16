/**
 * Custom hook for Customer data management
 * Encapsulates all customer-related operations and state management
 */

import { useState, useEffect, useCallback } from 'react';
import { useToast } from '../contexts/ToastContext';
import { useLoading } from '../contexts/LoadingContext';
import customerApi from '../services/api/customerApi';

const useCustomer = () => {
  const { showSuccess, showError } = useToast();
  const { setLoading } = useLoading();

  const [customers, setCustomers] = useState([]);
  const [allCustomers, setAllCustomers] = useState([]); // raw list from backend (non-paginated controller)
  const [currentCustomer, setCurrentCustomer] = useState(null);
  const [filters, setFilters] = useState({
    search: '',
    isActive: '', // '', true, false
    buyerType: '', // '', 'RETAILER', 'WHOLESALER'
  });
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 10,
    total: 0,
    totalPages: 0,
  });

  // Removed static mock data: always use backend data

  // Removed mock sales history

  // Removed simulate delay

  // Removed client-side filter over mock data

  // Load customers: backend returns a simple list; we cache and paginate/filter client-side
  const loadCustomers = useCallback(
    async (page = 1) => {
      setLoading('customers', true, 'Loading customers...');

      try {
        // Fetch from backend, applying server-side pagination and filters
        const response = await customerApi.getAll({ 
          buyerType: filters.buyerType,
          page: page - 1, // Spring Data JPA pages are 0-indexed
          size: pagination.limit
        });
        const payload = response?.responseData ?? response;
        const list = Array.isArray(payload)
          ? payload
          : Array.isArray(payload?.data)
          ? payload.data
          : Array.isArray(payload?.content)
          ? payload.content
          : [];

        // cache full list
        setAllCustomers(list);

        // apply client-side filters
        const searched = (filters.search || '').trim().toLowerCase();
        let filtered = list.filter(c => {
          const matchesSearch = !searched
            || c?.name?.toLowerCase().includes(searched)
            || c?.email?.toLowerCase().includes(searched)
            || c?.phone?.toString().includes(searched)
            || c?.contactPerson?.toLowerCase().includes(searched)
            || c?.address?.toLowerCase().includes(searched)
            || c?.gstNumber?.toLowerCase().includes(searched);
          const matchesActive = filters.isActive === '' || c?.isActive === filters.isActive;
          const matchesType = !filters.buyerType || c?.buyerType === filters.buyerType;
          return matchesSearch && matchesActive && matchesType;
        });

        // expose FULL filtered list to UI components
        // Components with tables can handle pagination themselves.
        setCustomers(filtered);
        
        // If the backend actually returned a Page object with total property, use it. Otherwise calculate locally.
        const totalElements = payload?.totalElements !== undefined ? payload.totalElements : filtered.length;
        
        setPagination(prev => ({
          ...prev,
          page,
          total: totalElements,
          totalPages: payload?.totalPages !== undefined ? payload.totalPages : Math.ceil(filtered.length / prev.limit),
        }));
      } catch (error) {
        console.error('Error loading customers:', error);
        showError(`Failed to load customers: ${error.message}`);
        setCustomers([]);
      } finally {
        setLoading('customers', false);
      }
    },
    [filters, pagination.limit, setLoading, showError]
  );

  // Auto-reload customers when filters change
  useEffect(() => {
    loadCustomers(1);
  }, [filters, loadCustomers]);

  // Load single customer by ID from backend
  const loadCustomer = useCallback(
    async id => {
      setLoading('customer', true, 'Loading customer details...');

      try {
        const resp = await customerApi.getById(id);
        const customer = resp?.responseData || resp?.data || resp;
        setCurrentCustomer(customer);
        return customer;
      } catch (error) {
        showError(`Failed to load customer: ${error.message}`);
        throw error;
      } finally {
        setLoading('customer', false);
      }
    },
    [setLoading, showError]
  );

  // Create new customer
  const createCustomer = useCallback(
    async customerData => {
      setLoading('create-customer', true, 'Creating customer...');

      try {
        // Map form data to backend CustomerDTO
        const payload = {
          name: customerData.name,
          contactPerson: customerData.contactPerson,
          phone: customerData.phone,
          email: customerData.email,
          address: customerData.address,
          gstNumber: customerData.gstNumber,
          paymentTerms: customerData.paymentTerms,
          buyerType: customerData.buyerType,
          isActive:
            customerData.isActive !== undefined
              ? customerData.isActive
              : customerData.status !== undefined
              ? customerData.status
              : true,
          outstandingOpeningBalance: Number(customerData.outstandingOpeningBalance || 0),
        };

        const response = await customerApi.create(payload);
        showSuccess('Customer created successfully');
        await loadCustomers(pagination.page);
        return response;
      } catch (error) {
        console.error('Error creating customer:', error);
        showError(`Failed to create customer: ${error.message}`);
        throw error;
      } finally {
        setLoading('create-customer', false);
      }
    },
    [loadCustomers, pagination.page, setLoading, showSuccess, showError]
  );

  // Update existing customer
  const updateCustomer = useCallback(
    async (id, customerData) => {
      setLoading('update-customer', true, 'Updating customer...');

      try {
        const payload = {
          name: customerData.name,
          contactPerson: customerData.contactPerson,
          phone: customerData.phone,
          email: customerData.email,
          address: customerData.address,
          gstNumber: customerData.gstNumber,
          paymentTerms: customerData.paymentTerms,
          buyerType: customerData.buyerType,
          isActive:
            customerData.isActive !== undefined
              ? customerData.isActive
              : customerData.status !== undefined
              ? customerData.status
              : true,
          outstandingOpeningBalance: Number(customerData.outstandingOpeningBalance || 0),
        };

        const response = await customerApi.update(id, payload);

        if (currentCustomer && currentCustomer.id === parseInt(id)) {
          setCurrentCustomer(response);
        }

        showSuccess('Customer updated successfully');
        await loadCustomers(pagination.page);

        return response;
      } catch (error) {
        showError(`Failed to update customer: ${error.message}`);
        throw error;
      } finally {
        setLoading('update-customer', false);
      }
    },
    [
      currentCustomer,
      loadCustomers,
      pagination.page,
      setLoading,
      showSuccess,
      showError,
    ]
  );

  // Delete customer (backend)
  const deleteCustomer = useCallback(
    async id => {
      setLoading('delete-customer', true, 'Deleting customer...');

      try {
        await customerApi.delete(id);
        showSuccess('Customer deleted successfully');
        await loadCustomers(pagination.page);
      } catch (error) {
        showError(`Failed to delete customer: ${error.message}`);
        throw error;
      } finally {
        setLoading('delete-customer', false);
      }
    },
    [loadCustomers, pagination.page, setLoading, showSuccess, showError]
  );

  // Update customer active status (backend)
  const updateCustomerStatus = useCallback(
    async (id, isActive) => {
      setLoading('update-status', true, 'Updating status...');

      try {
        const response = await customerApi.patch(id, { isActive });
        if (currentCustomer && currentCustomer.id === parseInt(id)) {
          setCurrentCustomer(response);
        }
        showSuccess(`Customer status updated`);
        await loadCustomers(pagination.page);
      } catch (error) {
        showError(`Failed to update status: ${error.message}`);
        throw error;
      } finally {
        setLoading('update-status', false);
      }
    },
    [currentCustomer, loadCustomers, pagination.page, setLoading, showSuccess, showError]
  );

  // Get customer sales history
  // Removed getCustomerSalesHistory mock

  // Update customer balance (for payments/receivables)
  // Removed updateCustomerBalance mock

  // Check credit limit
  // Removed checkCreditLimit mock

  // Get customer statistics
  // Removed getCustomerStats mock

  // Get overdue customers
  // Removed getOverdueCustomers mock

  // Update filters
  const updateFilters = useCallback(newFilters => {
    console.log('updateFilters called with:', newFilters);
    setFilters(prev => {
      const updated = { ...prev, ...newFilters };
      console.log('Updated filters:', updated);
      return updated;
    });
    setPagination(prev => ({ ...prev, page: 1 })); // Reset to first page
  }, []);

  // Clear filters
  const clearFilters = useCallback(() => {
    setFilters({
      search: '',
      isActive: '',
      buyerType: '',
    });
    setPagination(prev => ({ ...prev, page: 1 }));
  }, []);

  // Load customers when filters change
  useEffect(() => {
    loadCustomers(1);
  }, [filters]); // Only depend on filters, not loadCustomers to avoid infinite loop

  return {
    // State
    customers,
    currentCustomer,
    filters,
    pagination,

    // Actions
    loadCustomers,
    loadCustomer,
    createCustomer,
    updateCustomer,
    deleteCustomer,
    updateCustomerStatus,

    // Utilities
    
    updateFilters,
    clearFilters,

    // Computed
    hasFilters: Object.values(filters).some(value => value !== ''),
    isEmpty: customers.length === 0,
    isFiltered: Object.values(filters).some(value => value !== ''),
  };
};

export default useCustomer;
