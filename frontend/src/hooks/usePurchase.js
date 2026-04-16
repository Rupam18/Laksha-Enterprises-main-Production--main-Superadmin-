/**
 * Custom hook for Purchase data management
 * Encapsulates all purchase-related operations and state management
 */

import { useState, useEffect, useCallback } from 'react';
import { useToast } from '../contexts/ToastContext';
import { useLoading } from '../contexts/LoadingContext';
import purchaseApi from '../services/api/purchaseApi';
import { mapPurchaseDtoToModel } from '../types/purchase';
import { ApiResponseHandler } from '../services/apiUtils';

const usePurchase = () => {
  const { showSuccess, showError } = useToast();
  const { setLoading } = useLoading();

  const [purchases, setPurchases] = useState([]);
  const [currentPurchase, setCurrentPurchase] = useState(null);
  const [filters, setFilters] = useState({
    vendor: '',
    company: '',
    status: '',
    dateFrom: '',
    dateTo: '',
    search: '',
  });
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 10,
    total: 0,
    totalPages: 0,
  });

  // Backend-integrated list loader with pagination and simple filters mapping
  const buildSearchCriteria = useCallback(() => {
    const criteria = {
      page: pagination.page - 1, // backend is 0-based
      size: pagination.limit,
      sortBy: 'purchaseDate',
      sortDirection: 'desc',
    };
    if (filters.vendor) criteria.vendorId = filters.vendor;
    if (filters.company) criteria.companyName = filters.company;
    if (filters.status) criteria.paymentStatus = filters.status.toUpperCase();
    if (filters.dateFrom) criteria.startDate = filters.dateFrom;
    if (filters.dateTo) criteria.endDate = filters.dateTo;
    if (filters.search) criteria.query = filters.search;
    return criteria;
  }, [filters, pagination.limit, pagination.page]);

  // Load purchases with pagination and filters
  const loadPurchases = useCallback(
    async (page = 1, customFilters = null, customPageSize = null) => {
      setLoading('purchases', true, 'Loading purchases...');

      // Use filters from parameter or current state
      const activeFilters = customFilters || filters;

      // Update internal filter state if custom filters are provided
      if (customFilters) {
        setFilters(customFilters);
      }

      // Use custom page size if provided, otherwise use current pagination limit
      const pageSize = customPageSize || pagination.limit;

      // Build search criteria with current filters
      const criteria = {
        page: page - 1, // backend is 0-based
        size: pageSize,
        sortBy: 'purchaseDate',
        sortDirection: 'desc',
      };

      if (activeFilters.vendor) criteria.vendorId = activeFilters.vendor;
      if (activeFilters.status)
        criteria.paymentStatus = activeFilters.status.toUpperCase();
      if (activeFilters.search) criteria.query = activeFilters.search;

      // Note: Company filtering will be handled client-side since backend doesn't support it

      // Handle date range filters
      if (activeFilters.dateRange) {
        const now = new Date();
        const today = new Date(
          now.getFullYear(),
          now.getMonth(),
          now.getDate()
        );

        switch (activeFilters.dateRange) {
          case 'today':
            criteria.startDate = today.toISOString().split('T')[0];
            criteria.endDate = today.toISOString().split('T')[0];
            break;
          case 'week':
            const weekAgo = new Date(today.getTime() - 7 * 24 * 60 * 60 * 1000);
            criteria.startDate = weekAgo.toISOString().split('T')[0];
            criteria.endDate = today.toISOString().split('T')[0];
            break;
          case 'month':
            const monthAgo = new Date(
              today.getFullYear(),
              today.getMonth() - 1,
              today.getDate()
            );
            criteria.startDate = monthAgo.toISOString().split('T')[0];
            criteria.endDate = today.toISOString().split('T')[0];
            break;
          case 'quarter':
            const quarterAgo = new Date(
              today.getFullYear(),
              today.getMonth() - 3,
              today.getDate()
            );
            criteria.startDate = quarterAgo.toISOString().split('T')[0];
            criteria.endDate = today.toISOString().split('T')[0];
            break;
        }
      }

      try {
        console.log('Loading purchases with criteria:', criteria);
        console.log('API call parameters:', {
          page: criteria.page,
          size: criteria.size,
          sortBy: criteria.sortBy,
          sortDirection: criteria.sortDirection,
          vendorId: criteria.vendorId,
          paymentStatus: criteria.paymentStatus,
          query: criteria.query,
          startDate: criteria.startDate,
          endDate: criteria.endDate,
        });
        const response = await purchaseApi.listPaginated(criteria);
        const items = response.data || [];
        let mapped = items.map(mapPurchaseDtoToModel);

        // Apply client-side company filtering if needed
        if (activeFilters.company) {
          const companyFilter = activeFilters.company.toLowerCase();
          mapped = mapped.filter(
            purchase =>
              purchase.companyName &&
              purchase.companyName.toLowerCase().includes(companyFilter)
          );
          console.log(
            `Client-side company filtering: "${activeFilters.company}" -> ${mapped.length} results`
          );
        }

        setPurchases(mapped);

        if (response.pagination) {
          setPagination(prev => ({
            ...prev,
            page: (response.pagination.page ?? 0) + 1,
            limit: response.pagination.size ?? prev.limit,
            total: response.pagination.totalElements ?? items.length,
            totalPages: response.pagination.totalPages ?? 1,
          }));
        }
      } catch (error) {
        console.error('Purchase API error:', error);
        // Fallback: try without filters if the backend doesn't support them
        if (Object.keys(criteria).length > 4) {
          // More than just page, size, sortBy, sortDirection
          console.log('Trying fallback without filters...');
          try {
            const fallbackCriteria = {
              page: criteria.page,
              size: criteria.size,
              sortBy: criteria.sortBy,
              sortDirection: criteria.sortDirection,
            };
            const fallbackResponse =
              await purchaseApi.listPaginated(fallbackCriteria);
            const fallbackItems = fallbackResponse.data || [];
            const fallbackMapped = fallbackItems.map(mapPurchaseDtoToModel);

            // Apply client-side filtering as fallback
            let filteredItems = fallbackMapped;
            if (criteria.query) {
              const searchTerm = criteria.query.toLowerCase();
              filteredItems = filteredItems.filter(
                purchase =>
                  String(purchase.id).toLowerCase().includes(searchTerm) ||
                  (purchase.companyName &&
                    purchase.companyName.toLowerCase().includes(searchTerm)) ||
                  (purchase.sourceFarm &&
                    purchase.sourceFarm.toLowerCase().includes(searchTerm)) ||
                  (purchase.vehicleNumber &&
                    purchase.vehicleNumber.toLowerCase().includes(searchTerm))
              );
            }
            if (criteria.vendorId) {
              filteredItems = filteredItems.filter(
                purchase =>
                  String(purchase.vendorId) === String(criteria.vendorId)
              );
            }
            if (activeFilters.company) {
              const companyFilter = activeFilters.company.toLowerCase();
              filteredItems = filteredItems.filter(
                purchase =>
                  purchase.companyName &&
                  purchase.companyName.toLowerCase().includes(companyFilter)
              );
            }
            if (criteria.paymentStatus) {
              filteredItems = filteredItems.filter(
                purchase =>
                  String(purchase.paymentStatus).toUpperCase() ===
                  criteria.paymentStatus.toUpperCase()
              );
            }

            setPurchases(filteredItems);
            setPagination(prev => ({
              ...prev,
              page: (fallbackResponse.pagination?.page ?? 0) + 1,
              limit: fallbackResponse.pagination?.size ?? prev.limit,
              total: filteredItems.length,
              totalPages: Math.ceil(filteredItems.length / prev.limit),
            }));
            return;
          } catch (fallbackError) {
            console.error('Fallback also failed:', fallbackError);
          }
        }
        showError(`Failed to load purchases: ${error.message}`);
      } finally {
        setLoading('purchases', false);
      }
    },
    [filters, pagination.limit, setLoading, showError]
  );

  const setPage = useCallback(
    page => {
      setPagination(prev => ({ ...prev, page }));
      // Trigger reload with new page
      loadPurchases(page);
    },
    [loadPurchases]
  );

  const setPageSize = useCallback(
    limit => {
      setPagination(prev => ({ ...prev, limit, page: 1 }));
      // Trigger reload with new page size, reset to page 1
      loadPurchases(1, null, limit);
    },
    [loadPurchases]
  );

  // Load single purchase by ID
  const loadPurchase = useCallback(
    async id => {
      setLoading('purchase', true, 'Loading purchase details...');
      try {
        const response = await purchaseApi.getById(id);
        const data = ApiResponseHandler.extractData(response);
        const mapped = mapPurchaseDtoToModel(data);
        setCurrentPurchase(mapped);
        return mapped;
      } catch (error) {
        showError(`Failed to load purchase: ${error.message}`);
        throw error;
      } finally {
        setLoading('purchase', false);
      }
    },
    [setLoading, showError]
  );

  // Create new purchase
  const createPurchase = useCallback(
    async purchaseData => {
      setLoading('create-purchase', true, 'Creating purchase...');
      try {
        const response = await purchaseApi.create(purchaseData);
        ApiResponseHandler.extractData(response);
        showSuccess('Purchase created successfully');
        await loadPurchases(pagination.page);
        return response;
      } catch (error) {
        showError(`Failed to create purchase: ${error.message}`);
        throw error;
      } finally {
        setLoading('create-purchase', false);
      }
    },
    [loadPurchases, pagination.page, setLoading, showSuccess, showError]
  );

  // Update existing purchase
  const updatePurchase = useCallback(
    async (id, purchaseData) => {
      setLoading('update-purchase', true, 'Updating purchase...');
      try {
        const response = await purchaseApi.update(id, purchaseData);
        const updated = ApiResponseHandler.extractData(response);
        if (currentPurchase && String(currentPurchase.id) === String(id)) {
          setCurrentPurchase(updated);
        }
        showSuccess('Purchase updated successfully');
        await loadPurchases(pagination.page);
        return updated;
      } catch (error) {
        showError(`Failed to update purchase: ${error.message}`);
        throw error;
      } finally {
        setLoading('update-purchase', false);
      }
    },
    [
      currentPurchase,
      loadPurchases,
      pagination.page,
      setLoading,
      showSuccess,
      showError,
    ]
  );

  // Delete purchase
  const deletePurchase = useCallback(
    async id => {
      setLoading('delete-purchase', true, 'Deleting purchase...');
      try {
        await purchaseApi.remove(id);
        showSuccess('Purchase deleted successfully');
        await loadPurchases(pagination.page);
      } catch (error) {
        showError(`Failed to delete purchase: ${error.message}`);
        throw error;
      } finally {
        setLoading('delete-purchase', false);
      }
    },
    [loadPurchases, pagination.page, setLoading, showSuccess, showError]
  );

  // Update purchase status (not supported by backend explicitly yet)
  const updatePurchaseStatus = useCallback(async () => {
    showError('Updating purchase status is not supported yet.');
  }, [showError]);

  // Get purchase statistics (can be implemented using backend reports later)
  const getPurchaseStats = useCallback(async () => {
    return null;
  }, []);

  // Update filters
  const updateFilters = useCallback(newFilters => {
    setFilters(prev => ({ ...prev, ...newFilters }));
    setPagination(prev => ({ ...prev, page: 1 })); // Reset to first page
  }, []);

  // Clear filters
  const clearFilters = useCallback(() => {
    setFilters({
      vendor: '',
      company: '',
      status: '',
      dateFrom: '',
      dateTo: '',
      search: '',
    });
    setPagination(prev => ({ ...prev, page: 1 }));
  }, []);

  // Load purchases when filters or pagination changes
  useEffect(() => {
    loadPurchases(pagination.page);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filters]);

  return {
    // State
    purchases,
    currentPurchase,
    filters,
    pagination,

    // Actions
    loadPurchases,
    setPage,
    setPageSize,
    loadPurchase,
    createPurchase,
    updatePurchase,
    deletePurchase,
    updatePurchaseStatus,

    // Utilities
    getPurchaseStats,
    updateFilters,
    clearFilters,

    // Computed
    hasFilters: Object.values(filters).some(value => value !== ''),
    isEmpty: purchases.length === 0,
    isFiltered: Object.values(filters).some(value => value !== ''),
  };
};

export default usePurchase;
