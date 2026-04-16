/**
 * Custom hook for Sales data management
 * Encapsulates all sales-related operations and state management
 */

import { useState, useEffect, useCallback, useRef } from 'react';
import { useToast } from '../contexts/ToastContext';
import { useLoading } from '../contexts/LoadingContext';
import salesApi from '../services/api/salesApi';
import retailSalesApi from '../services/api/retailSalesApi';

const useSales = () => {
  const { showSuccess, showError } = useToast();
  const { setLoading } = useLoading();

  const [sales, setSales] = useState([]);
  const [currentSale, setCurrentSale] = useState(null);
  const [filters, setFilters] = useState({
    search: '',
    dateFrom: '',
    dateTo: '',
    customerId: '',
    paymentStatus: '',
    source: 'all',
    page: 1,
    pageSize: 20,
  });
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 20,
    total: 0,
    totalPages: 0,
  });
  const [summaryStats, setSummaryStats] = useState({
    totalRecords: 0,
    totalAmount: 0,
    totalPaid: 0,
    totalBalance: 0,
  });
  
  const loadCallCounter = useRef(0);
  const currentSalesRef = useRef([]);
  const loadingRef = useRef(false); // Prevent concurrent loads
  const lastLoadTime = useRef(0); // Debounce mechanism

  // Use backend-only data; no mocks

  // Remove simulate delay


  // Client-side filter helper over fetched list
  const clientFilter = useCallback((list) => {
    let filtered = Array.isArray(list) ? [...list] : [];
    const search = String(filters.search || '').toLowerCase();
    if (search) {
      filtered = filtered.filter(s =>
        String(s.customer || '').toLowerCase().includes(search) ||
        String(s.id || '').includes(search) ||
        String(s.vehicleNumber || '').toLowerCase().includes(search)
      );
    }
    if (filters.customer && filters.customer !== '') {
      filtered = filtered.filter(s => String(s.customerId) === String(filters.customer));
    }
    if (filters.status) {
      filtered = filtered.filter(s => String(s.paymentStatus).toLowerCase() === String(filters.status).toLowerCase());
    }
    if (filters.dateRange) {
      const now = new Date();
      const start = new Date(0);
      if (filters.dateRange === 'today') start.setTime(new Date().setHours(0,0,0,0));
      else if (filters.dateRange === 'week') start.setTime(now.getTime() - 7*24*60*60*1000);
      else if (filters.dateRange === 'month') start.setTime(now.getTime() - 30*24*60*60*1000);
      else if (filters.dateRange === 'quarter') start.setTime(now.getTime() - 90*24*60*60*1000);
      filtered = filtered.filter(s => {
        const d = new Date(s.date || s.saleDate);
        return d >= start && d <= now;
      });
    }
    return filtered;
  }, [filters]);

  // Load sales with server-side filtering when possible
  const loadSales = useCallback(
    async (page = 1, customFilters = null) => {
      // Prevent concurrent loads and debounce rapid calls
      const now = Date.now();
      if (loadingRef.current) {
        console.log('🚫 LOAD SALES SKIPPED - Already loading');
        return;
      }
      
      // Debounce: prevent calls within 100ms of each other
      if (now - lastLoadTime.current < 100) {
        console.log('🚫 LOAD SALES DEBOUNCED - Too soon after last call');
        return;
      }
      
      loadingRef.current = true;
      lastLoadTime.current = now;
      loadCallCounter.current += 1;
      const loadId = Date.now();
      const callNumber = loadCallCounter.current;
      
      // Use filters from parameter or current state
      const activeFilters = customFilters || filters;
      
      console.log(`🔄 LOAD SALES START [${loadId}] - Call #${callNumber} - Page: ${page}, Filters:`, activeFilters);
      setLoading('sales', true, 'Loading sales...');
      
      // Update internal filter state if custom filters are provided
      if (customFilters) {
        setFilters(customFilters);
      }

      try {
        // Backend doesn't have search endpoint for sales, so use client-side filtering only
        let wholesaleData = [];
        let retailData = [];
        
        // Fetch data based on source filter
        if (activeFilters.source === 'all') {
          // Fetch both wholesale and retail
          const [wholesaleResp, retailResp] = await Promise.all([
            salesApi.getAll(),
            retailSalesApi.getAll()
          ]);
          
          const toArray = (resp) => Array.isArray(resp?.data) ? resp.data : Array.isArray(resp) ? resp : (resp?.content || []);
          wholesaleData = toArray(wholesaleResp);
          retailData = toArray(retailResp);
          
        } else if (activeFilters.source === 'wholesale') {
          // Fetch only wholesale
          const wholesaleResp = await salesApi.getAll();
          const toArray = (resp) => Array.isArray(resp?.data) ? resp.data : Array.isArray(resp) ? resp : (resp?.content || []);
          wholesaleData = toArray(wholesaleResp);
          retailData = []; // Explicitly empty
          
        } else if (activeFilters.source === 'retail') {
          // Fetch only retail
          const retailResp = await retailSalesApi.getAll();
          const toArray = (resp) => Array.isArray(resp?.data) ? resp.data : Array.isArray(resp) ? resp : (resp?.content || []);
          wholesaleData = []; // Explicitly empty
          retailData = toArray(retailResp);
        }

        console.log('🔍 RAW DATA ANALYSIS:', {
          activeFilters,
          wholesaleCount: wholesaleData.length,
          retailCount: retailData.length,
          wholesaleIds: wholesaleData.map(s => s.id),
          retailIds: retailData.map(s => s.id),
          wholesaleSample: wholesaleData.slice(0, 2),
          retailSample: retailData.slice(0, 2)
        });

        const normalizeWholesale = (s, index) => {
          const quantity = Number(s.quantity || 0);
          const ratePerUnit = Number(s.ratePerUnit || 0);
          const totalWeight = Number(s.totalWeight || 0);
          const saleAmount = Number(s.saleAmount != null ? s.saleAmount : (totalWeight * ratePerUnit));
          const paidAmount = Number(s.paidAmount || 0);
          // Normalize date: backend uses LocalDateTime and sometimes array; accept any
          const normalizeDate = (v) => {
            if (!v) return null;
            if (Array.isArray(v)) {
              const [y, m, d, hh = 0, mm = 0, ss = 0] = v;
              if (y && m && d) return new Date(y, m - 1, d, hh, mm, ss).toISOString();
              return null;
            }
            return String(v);
          };
          const saleDate = normalizeDate(s.saleDate);
          // Stable unique key generation to prevent React key conflicts
          return {
            id: s.id,
            uniqueKey: `wholesale-${s.id}`, // Stable unique key based on source and ID
            source: 'wholesale',
            customerId: s.customerId,
            customerName: s.customerName,
            customer: s.customerName || String(s.customerId || ''),
            saleDate,
            date: saleDate,
            quantity,
            totalWeight,
            ratePerUnit,
            actualRate: s.actualRate,
            profit: s.profit,
            unitPrice: ratePerUnit,
            totalAmount: saleAmount,
            saleAmount,
            paidAmount,
            balanceAmount: Math.max(saleAmount - paidAmount, 0),
            status: (s.status || 'completed').toString().toLowerCase(),
            paymentStatus: (s.paymentStatus || 'PENDING').toString().toLowerCase(),
            vehicleId: s.vehicleId,
            vehicleNumber: s.vehicleNumber,
          };
        };

        const normalizeRetail = (r, index) => {
          const quantity = r.quantity != null ? Number(r.quantity) : null;
          const totalWeight = r.totalWeight != null ? Number(r.totalWeight) : null;
          const paperRate = r.paperRate != null ? Number(r.paperRate) : null;
          const minusRate = r.minusRate != null ? Number(r.minusRate) : null;
          const lifRate = r.lifRate != null ? Number(r.lifRate) : null;
          // As requested: retail pricing uses minusRate × weight
          const ratePerUnit = minusRate != null ? minusRate : null;
          const saleAmount = r.saleAmount != null ? Number(r.saleAmount) : (
            (totalWeight != null && ratePerUnit != null) ? totalWeight * ratePerUnit : null
          );
          const paidAmount = r.paidAmount != null ? Number(r.paidAmount) : null;
          const profit = (saleAmount != null && lifRate != null && totalWeight != null) ? (saleAmount - (lifRate * totalWeight)) : (r.profit != null ? Number(r.profit) : null);
          const normalizeDate = (v) => {
            if (!v) return null;
            if (Array.isArray(v)) {
              const [y, m, d, hh = 0, mm = 0, ss = 0] = v;
              if (y && m && d) return new Date(y, m - 1, d, hh, mm, ss).toISOString();
              return null;
            }
            return String(v);
          };
          const saleDate = normalizeDate(r.saleDate);
          // Stable unique key generation to prevent React key conflicts
          return {
            id: r.id,
            uniqueKey: `retail-${r.id}`, // Stable unique key based on source and ID
            source: 'retail',
            customerId: r.customerId,
            customerName: r.customerName,
            customer: r.customerName || String(r.customerId || ''),
            saleDate,
            date: saleDate,
            quantity,
            totalWeight,
            ratePerUnit,
            unitPrice: ratePerUnit,
            totalAmount: saleAmount,
            saleAmount,
            paidAmount,
            balanceAmount: (saleAmount != null && paidAmount != null) ? Math.max(saleAmount - paidAmount, 0) : null,
            costPrice: null,
            profit,
            profitMargin: null,
            status: 'completed',
            paymentStatus: (r.paymentStatus || 'PENDING').toString().toLowerCase(),
            vehicleId: null,
            vehicleNumber: null,
            paperRate,
            minusRate,
            lifRate,
            // New calculated fields
            actualRate: r.actualRate,
            amount: r.amount,
            lifAmount: r.lifAmount,
            difference: r.difference,
          };
        };

        const normalizedWholesale = wholesaleData.map((item, index) => normalizeWholesale(item, index));
        const normalizedRetail = retailData.map((item, index) => normalizeRetail(item, index));
        
        console.log('🔍 NORMALIZED DATA ANALYSIS:', {
          normalizedWholesaleCount: normalizedWholesale.length,
          normalizedRetailCount: normalizedRetail.length,
          normalizedWholesaleIds: normalizedWholesale.map(s => `${s.id}-${s.source}`),
          normalizedRetailIds: normalizedRetail.map(s => `${s.id}-${s.source}`)
        });
        
        const normalized = [
          ...normalizedWholesale,
          ...normalizedRetail,
        ];
        
        // Enhanced deduplication logic using uniqueKey
        const seenUniqueKeys = new Set();
        const uniqueSales = [];
        const duplicates = [];
        
        normalized.forEach(current => {
          // Use the uniqueKey for deduplication
          if (seenUniqueKeys.has(current.uniqueKey)) {
            duplicates.push({ 
              type: 'exact_duplicate', 
              key: current.uniqueKey, 
              record: current 
            });
            return;
          }
          
          seenUniqueKeys.add(current.uniqueKey);
          uniqueSales.push(current);
        });
        
        console.log('🔍 ENHANCED DEDUPLICATION ANALYSIS:', {
          totalNormalized: normalized.length,
          totalUnique: uniqueSales.length,
          duplicatesCount: duplicates.length,
          uniqueIds: uniqueSales.map(s => `${s.id}-${s.source}`),
          duplicatesByType: duplicates.reduce((acc, d) => {
            acc[d.type] = (acc[d.type] || 0) + 1;
            return acc;
          }, {}),
          duplicateKeys: duplicates.map(d => d.key)
        });
        
        if (duplicates.length > 0) {
          console.warn('⚠️ DUPLICATES FOUND AND REMOVED:', {
            duplicatesCount: duplicates.length,
            duplicatesByType: duplicates.reduce((acc, d) => {
              acc[d.type] = (acc[d.type] || 0) + 1;
              return acc;
            }, {}),
            duplicates: duplicates.slice(0, 5), // Show first 5 duplicates
            totalNormalized: normalized.length,
            totalUnique: uniqueSales.length
          });
        }
        
        const list = uniqueSales;
        
        // Calculate summary statistics from ALL data (before filtering)
        const allDataStats = {
          totalRecords: list.length,
          totalAmount: list.reduce((sum, sale) => sum + Number(sale.totalAmount || sale.saleAmount || 0), 0),
          totalPaid: list.reduce((sum, sale) => sum + Number(sale.paidAmount || 0), 0),
          totalBalance: list.reduce((sum, sale) => {
            const saleAmount = Number(sale.saleAmount || sale.totalAmount || 0);
            const paidAmount = Number(sale.paidAmount || 0);
            return sum + (saleAmount - paidAmount);
          }, 0),
        };
        
        // Always use client-side filtering since backend doesn't support search
        const filtered = clientFilter(list);
        const pageSize = activeFilters.pageSize || pagination.limit;
        const currentPage = activeFilters.page || page;
        const startIndex = (currentPage - 1) * pageSize;
        const pageItems = filtered.slice(startIndex, startIndex + pageSize);
        
        console.log(`📊 SALES PROCESSED [${loadId}]:`, {
          originalCount: normalized.length,
          uniqueCount: list.length,
          filtered: filtered.length,
          pageItems: pageItems.length,
          activeFilters,
          duplicatesRemoved: normalized.length - list.length,
          sampleIds: filtered.slice(0, 5).map(s => `${s.id}-${s.source}`)
        });
        
        // Set all filtered sales for the Table component to handle pagination internally
        console.log(`✅ SETTING SALES DATA [${loadId}] - Count: ${filtered.length}`);
        
        // Final validation to ensure no duplicates in the final dataset
        const finalIds = filtered.map(s => s.uniqueKey);
        const finalDuplicateCheck = finalIds.filter((id, index) => finalIds.indexOf(id) !== index);
        
        console.log('🔍 FINAL DATA BEFORE setSales:', {
          filteredCount: filtered.length,
          filteredIds: filtered.map(s => `${s.id}-${s.source}`),
          uniqueKeys: filtered.map(s => s.uniqueKey),
          finalDuplicates: finalDuplicateCheck,
          currentSalesCount: currentSalesRef.current.length,
          currentSalesIds: currentSalesRef.current.map(s => `${s.id}-${s.source}`),
          sampleRecords: filtered.slice(0, 3)
        });
        
        if (finalDuplicateCheck.length > 0) {
          console.error('🚨 CRITICAL: Final dataset still contains duplicates!', {
            duplicateKeys: finalDuplicateCheck,
            affectedRecords: filtered.filter(s => finalDuplicateCheck.includes(s.uniqueKey))
          });
        }
        
        // Update ref and state
        currentSalesRef.current = filtered;
        setSales(filtered);
        setSummaryStats(allDataStats);
        setPagination(prev => ({
          ...prev,
          page: currentPage,
          limit: pageSize,
          total: filtered.length,
          totalPages: Math.ceil(filtered.length / pageSize),
        }));
        console.log(`🏁 LOAD SALES COMPLETE [${loadId}]`);
      } catch (error) {
        console.error(`❌ LOAD SALES ERROR [${loadId}]:`, error);
        showError(`Failed to load sales: ${error.message}`);
        setSales([]);
      } finally {
        setLoading('sales', false);
        loadingRef.current = false; // Reset loading flag
        console.log(`🔚 LOAD SALES FINALLY [${loadId}]`);
      }
    },
    [filters, pagination.limit, clientFilter, setLoading, showError]
  );

  // Load single sale by ID
  const loadSale = useCallback(
    async id => {
      setLoading('sale', true, 'Loading sale details...');

      try {
        const response = await salesApi.getById(id);
        const dto = response && response.data ? response.data : response;
        const normalizeDate = v => {
          if (!v) return null;
          if (Array.isArray(v)) {
            const [y, m, d, hh = 0, mm = 0, ss = 0] = v;
            if (y && m && d) return new Date(y, m - 1, d, hh, mm, ss).toISOString().slice(0,19);
            return null;
          }
          return String(v);
        };
        const normalized = {
          id: dto.id,
          customerId: dto.customerId,
          saleDate: normalizeDate(dto.saleDate),
          quantity: dto.quantity,
          ratePerUnit: dto.ratePerUnit,
          actualRate: dto.actualRate,
          profit: dto.profit,
          totalWeight: dto.totalWeight,
          avgWeightPerItem: dto.avgWeightPerItem,
          mortalityCount: dto.mortalityCount,
          saleAmount: dto.saleAmount,
          paymentStatus: dto.paymentStatus,
          vehicleId: dto.vehicleId,
          invoiceNumber: dto.invoiceNumber,
          notes: dto.notes,
        };
        setCurrentSale(normalized);
        return normalized;
      } catch (error) {
        console.error('Error loading sale:', error);
        showError(`Failed to load sale: ${error.message}`);
        setCurrentSale(null);
        throw error;
      } finally {
        setLoading('sale', false);
      }
    },
    [setLoading, showError]
  );

  // Create new sale
  const createSale = useCallback(
    async saleData => {
      setLoading('create-sale', true, 'Creating sale...');

      try {
        // Build payload matching backend SaleDTO and derive payment fields
        const qtyNum = Number(saleData.quantity) || 0;
        const weightNum = Number(saleData.totalWeight) || 0;
        const rateNum = Number(saleData.ratePerUnit) || 0;
        const computedTotal = weightNum * rateNum; // weight-based total
        const initialPaid = Number(saleData.initialPaymentAmount || 0);
        let derivedStatus = saleData.paymentStatus;
        if (initialPaid > 0) {
          if (initialPaid >= computedTotal) derivedStatus = 'PAID';
          else derivedStatus = 'PARTIAL';
        } else if (!derivedStatus) {
          derivedStatus = 'PENDING';
        }
        const inferredAvg = saleData.avgWeightPerItem
          ? Number(saleData.avgWeightPerItem)
          : qtyNum > 0 && weightNum > 0
          ? weightNum / qtyNum
          : undefined;

        const toLocalDateTime = (value) => {
          if (!value) return null;
          if (/^\d{4}-\d{2}-\d{2}$/.test(value)) return `${value}T00:00:00`;
          try {
            const d = new Date(value);
            if (!isNaN(d.getTime())) {
              return new Date(d.getTime() - d.getTimezoneOffset() * 60000)
                .toISOString()
                .slice(0, 19);
            }
          } catch (_) {}
          return String(value).replace(/Z$/, '').replace(/\.\d{3}Z?$/, '');
        };

        const salePayload = {
          saleDate: toLocalDateTime(saleData.saleDate),
          customerId: saleData.customerId,
          vehicleId: saleData.vehicleId ? Number(saleData.vehicleId) : undefined,
          quantity: qtyNum,
          totalWeight: weightNum || null,
          avgWeightPerItem: inferredAvg ?? null,
          ratePerUnit: rateNum,
          actualRate: saleData.actualRate ? Number(saleData.actualRate) : undefined,
          mortalityCount: saleData.mortalityCount
            ? Number(saleData.mortalityCount)
            : 0,
          saleAmount: computedTotal,
          paidAmount: initialPaid > 0 ? initialPaid : undefined,
          balanceAmount: initialPaid > 0 ? Math.max(computedTotal - initialPaid, 0) : undefined,
          paymentStatus: derivedStatus,
        };

        const response = await salesApi.create(salePayload);
        showSuccess('Sale created successfully');
        await loadSales(pagination.page);
        return response;
      } catch (error) {
        console.error('Error creating sale:', error);
        showError(`Failed to create sale: ${error.message}`);
        throw error;
      } finally {
        setLoading('create-sale', false);
      }
    },
    [
      loadSales,
      pagination.page,
      setLoading,
      showSuccess,
      showError,
    ]
  );

  // Update existing sale
  const updateSale = useCallback(
    async (id, saleData) => {
      setLoading('update-sale', true, 'Updating sale...');

      try {
        const current = currentSale;
        const qty = saleData.quantity ?? current?.quantity ?? 0;
        const weight = saleData.totalWeight ?? current?.totalWeight ?? 0;
        const rate = saleData.ratePerUnit ?? current?.ratePerUnit ?? 0;
        const computedTotal = Number(weight) * Number(rate); // weight-based total
        const initialPaid = Number(saleData.initialPaymentAmount || 0);
        let derivedStatus = saleData.paymentStatus ?? current?.paymentStatus;
        if (!isNaN(initialPaid) && initialPaid > 0) {
          if (initialPaid >= computedTotal) derivedStatus = 'PAID';
          else derivedStatus = 'PARTIAL';
        }

        const toLocalDateTime2 = (value) => {
          if (!value) return null;
          if (/^\d{4}-\d{2}-\d{2}$/.test(value)) return `${value}T00:00:00`;
          try {
            const d = new Date(value);
            if (!isNaN(d.getTime())) {
              return new Date(d.getTime() - d.getTimezoneOffset() * 60000)
                .toISOString()
                .slice(0, 19);
            }
          } catch (_) {}
          return String(value).replace(/Z$/, '').replace(/\.\d{3}Z?$/, '');
        };

        const salePayload = {
          saleDate: saleData.saleDate
            ? toLocalDateTime2(saleData.saleDate)
            : current?.saleDate || null,
          customerId: saleData.customerId ?? current?.customerId,
          vehicleId: saleData.vehicleId !== undefined ? Number(saleData.vehicleId) : current?.vehicleId,
          quantity: Number(qty),
          totalWeight:
            saleData.totalWeight !== undefined
              ? Number(saleData.totalWeight)
              : current?.totalWeight ?? null,
          avgWeightPerItem:
            saleData.avgWeightPerItem !== undefined
              ? Number(saleData.avgWeightPerItem)
              : (Number(qty) > 0 && Number(weight) > 0)
              ? Number(weight) / Number(qty)
              : (current?.avgWeightPerItem ?? null),
          ratePerUnit: Number(rate),
          actualRate: saleData.actualRate !== undefined ? Number(saleData.actualRate) : current?.actualRate,
          mortalityCount:
            saleData.mortalityCount !== undefined
              ? Number(saleData.mortalityCount)
              : current?.mortalityCount ?? 0,
          saleAmount: computedTotal,
          paidAmount: initialPaid > 0 ? initialPaid : undefined,
          balanceAmount: initialPaid > 0 ? Math.max(computedTotal - initialPaid, 0) : undefined,
          paymentStatus: derivedStatus,
        };

        const response = await salesApi.update(id, salePayload);
        
        if (currentSale && currentSale.id === parseInt(id)) {
          setCurrentSale({ ...current, ...salePayload });
        }

        showSuccess('Sale updated successfully');
        await loadSales(pagination.page);
        return response;
      } catch (error) {
        console.error('Error updating sale:', error);
        showError(`Failed to update sale: ${error.message}`);
        throw error;
      } finally {
        setLoading('update-sale', false);
      }
    },
    [
      currentSale,
      loadSales,
      pagination.page,
      setLoading,
      showSuccess,
      showError,
    ]
  );

  // Delete sale
  const deleteSale = useCallback(
    async (id, source = 'wholesale') => {
      setLoading('delete-sale', true, 'Deleting sale...');

      try {
        // Check the source and call the appropriate API
        if (source === 'retail') {
          await retailSalesApi.delete(id);
        } else {
          await salesApi.delete(id);
        }
        showSuccess('Sale deleted successfully');
        await loadSales(pagination.page);
      } catch (error) {
        console.error('Error deleting sale:', error);
        showError(`Failed to delete sale: ${error.message}`);
        throw error;
      } finally {
        setLoading('delete-sale', false);
      }
    },
    [loadSales, pagination.page, setLoading, showSuccess, showError]
  );

  // Removed mock-based update functions (status/payment) since backend endpoints are not defined

  // Get sales statistics (computed over currently loaded page)
  const getSalesStats = useCallback(async () => {
    try {
      const list = Array.isArray(sales) ? sales : [];
      const stats = {
        total: list.length,
        totalRevenue: list.reduce((sum, s) => sum + (s.saleAmount || 0), 0),
        totalQuantity: list.reduce((sum, s) => sum + (s.quantity || 0), 0),
        averageRate:
          list.length > 0
            ? list.reduce((sum, s) => sum + (s.ratePerUnit || 0), 0) / list.length
            : 0,
        paymentBreakdown: {
          PAID: list.filter(s => String(s.paymentStatus).toUpperCase() === 'PAID').length,
          PARTIAL: list.filter(s => String(s.paymentStatus).toUpperCase() === 'PARTIAL').length,
          PENDING: list.filter(s => String(s.paymentStatus).toUpperCase() === 'PENDING').length,
        },
      };
      return stats;
    } catch (error) {
      showError(`Failed to calculate statistics: ${error.message}`);
      return null;
    }
  }, [sales, showError]);

  // Get top customers by revenue (computed over currently loaded page)
  const getTopCustomers = useCallback(async (limit = 5) => {
    try {
      const list = Array.isArray(sales) ? sales : [];
      const customerStats = list.reduce((acc, s) => {
        const key = s.customerId;
        if (!acc[key]) {
          acc[key] = {
            customerId: s.customerId,
            customerName: s.customerName,
            totalSales: 0,
            totalRevenue: 0,
            salesCount: 0,
          };
        }
        acc[key].totalSales += (s.quantity || 0);
        acc[key].totalRevenue += (s.saleAmount || 0);
        acc[key].salesCount += 1;
        return acc;
      }, {});

      return Object.values(customerStats)
        .sort((a, b) => b.totalRevenue - a.totalRevenue)
        .slice(0, limit);
    } catch (error) {
      showError(`Failed to get top customers: ${error.message}`);
      return [];
    }
  }, [sales, showError]);

  // Update filters
  const updateFilters = useCallback(newFilters => {
    const isPageChange = Object.keys(newFilters).every(key => ['page', 'pageSize'].includes(key));
    console.log('🔄 UPDATE FILTERS CALLED:', {
      newFilters,
      isPageChange,
      currentFilters: filters,
      timestamp: new Date().toISOString()
    });
    
    setFilters(prev => ({ ...prev, ...newFilters }));
    
    // Only reset to page 1 if filters other than 'page' or 'pageSize' are changed
    if (!isPageChange) {
      console.log('📄 Resetting to page 1 (filter change)');
      setPagination(prev => ({ ...prev, page: 1 })); // Reset to first page only for filter changes
    } else if (newFilters.page) {
      console.log('📄 Updating pagination page to:', newFilters.page);
      setPagination(prev => ({ ...prev, page: newFilters.page })); // Update pagination page
    }
  }, [filters]);

  // Clear filters
  const clearFilters = useCallback(() => {
    const clearedFilters = {
      search: '',
      dateFrom: '',
      dateTo: '',
      customerId: '',
      paymentStatus: '',
      source: 'all',
      page: 1,
      pageSize: 20,
    };
    console.log('Clearing filters:', clearedFilters);
    setFilters(clearedFilters);
    setPagination(prev => ({ ...prev, page: 1 }));
    // Trigger reload with cleared filters
    loadSales();
  }, [loadSales]);

  // DISABLED useEffect to prevent automatic loading
  // We'll only load data manually when needed

  // Debug function to check for duplicates in current sales data
  const checkForDuplicates = useCallback(() => {
    const currentSales = sales;
    const ids = currentSales.map(s => s.id);
    const uniqueKeys = currentSales.map(s => s.uniqueKey);
    const sources = currentSales.map(s => s.source);
    
    const duplicateIds = ids.filter((id, index) => ids.indexOf(id) !== index);
    const duplicateKeys = uniqueKeys.filter((key, index) => uniqueKeys.indexOf(key) !== index);
    
    const report = {
      totalRecords: currentSales.length,
      uniqueIds: [...new Set(ids)].length,
      uniqueKeys: [...new Set(uniqueKeys)].length,
      duplicateIds: duplicateIds,
      duplicateKeys: duplicateKeys,
      sourceBreakdown: sources.reduce((acc, source) => {
        acc[source] = (acc[source] || 0) + 1;
        return acc;
      }, {}),
      hasDuplicates: duplicateIds.length > 0 || duplicateKeys.length > 0,
      sampleDuplicates: currentSales.filter(s => 
        duplicateIds.includes(s.id) || duplicateKeys.includes(s.uniqueKey)
      ).slice(0, 5)
    };
    
    console.log('🔍 DUPLICATE CHECK REPORT:', report);
    
    // Make this available globally for debugging
    if (typeof window !== 'undefined') {
      window.salesDuplicateReport = report;
      window.salesData = currentSales;
    }
    
    return report;
  }, [sales]);

  // Auto-reload data when filters change (except pagination)
  useEffect(() => {
    const { page, pageSize, ...nonPaginationFilters } = filters;
    const hasNonPaginationFilters = Object.values(nonPaginationFilters).some(value => value !== '' && value !== 'all');
    
    // Only reload if we have meaningful filter changes
    if (hasNonPaginationFilters || filters.source !== 'all') {
      console.log('🔄 Auto-reloading sales due to filter change:', filters);
      const timeoutId = setTimeout(() => {
        loadSales();
      }, 100);
      
      return () => clearTimeout(timeoutId);
    }
  }, [filters.search, filters.source, filters.status, filters.customer, filters.dateRange, loadSales]);

  return {
    // State
    sales,
    currentSale,
    filters,
    pagination,
    summaryStats,

    // Actions
    loadSales,
    loadSale,
    createSale,
    updateSale,
    deleteSale,

    // Utilities
    getSalesStats,
    getTopCustomers,
    updateFilters,
    clearFilters,
    checkForDuplicates, // Debug utility

    // Computed
    hasFilters: Object.values(filters).some(value => value !== ''),
    isEmpty: sales.length === 0,
    isFiltered: Object.values(filters).some(value => value !== ''),
  };
};

export default useSales;
