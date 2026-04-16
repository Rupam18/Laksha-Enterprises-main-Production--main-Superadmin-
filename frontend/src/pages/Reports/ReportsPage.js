import React, { useState, useEffect } from 'react';
import { Card, Button, LoadingSpinner, Select } from '../../components/common';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid, LineChart, Line, AreaChart, Area, ReferenceLine, Legend, PieChart, Pie, Cell } from 'recharts';
import { DatePicker } from '../../components/forms';
import httpClient from '../../services/httpClient';
import { API_ENDPOINTS } from '../../services/apiEndpoints';
import expenseApi from '../../services/api/expenseApi';
import purchaseApi from '../../services/api/purchaseApi';
import incomeApi from '../../services/api/incomeApi';
import customerApi from '../../services/api/customerApi';
import vendorApi from '../../services/api/vendorApi';
import vendorPaymentApi from '../../services/api/vendorPaymentApi';
import jsPDF from 'jspdf';
import 'jspdf-autotable';
import { 
  DollarSign, 
  TrendingUp, 
  TrendingDown, 
  Users, 
  ShoppingCart, 
  Package, 
  Clock, 
  BarChart3,
  PieChart as PieChartIcon,
  Store,
  Building2
} from 'lucide-react';

const ReportsPage = () => {
  const [loading, setLoading] = useState(true);
  const [reportData, setReportData] = useState(null);
  // Form state (what user is selecting)
  const [formFilters, setFormFilters] = useState(() => {
    const today = new Date();
    const firstDayOfMonth = new Date(today.getFullYear(), today.getMonth(), 1);
    const lastDayOfMonth = new Date(today.getFullYear(), today.getMonth() + 1, 0);
    
    return {
      dateRange: {
        startDate: firstDayOfMonth.toISOString().split('T')[0],
        endDate: lastDayOfMonth.toISOString().split('T')[0],
      },
      selectedReport: 'overview',
      granularity: 'custom',
      selectedVendor: '',
      selectedBuyerType: 'ALL',
      selectedCustomer: '',
      selectedSaleSource: 'all',
      outstandingFilter: 'all',
      selectedOutstandingVendor: '',
      selectedOutstandingBuyer: '',
    };
  });

  // Applied state (what's actually being used for data fetching)
  const [appliedFilters, setAppliedFilters] = useState(() => {
    const today = new Date();
    const firstDayOfMonth = new Date(today.getFullYear(), today.getMonth(), 1);
    const lastDayOfMonth = new Date(today.getFullYear(), today.getMonth() + 1, 0);
    
    return {
      dateRange: {
        startDate: firstDayOfMonth.toISOString().split('T')[0],
        endDate: lastDayOfMonth.toISOString().split('T')[0],
      },
      selectedReport: 'overview',
      granularity: 'custom',
      selectedVendor: '',
      selectedBuyerType: 'ALL',
      selectedCustomer: '',
      selectedSaleSource: 'all',
      outstandingFilter: 'all',
      selectedOutstandingVendor: '',
      selectedOutstandingBuyer: '',
    };
  });

  // Legacy state variables for backward compatibility (will be removed gradually)
  const dateRange = appliedFilters.dateRange;
  const selectedReport = appliedFilters.selectedReport;
  const granularity = appliedFilters.granularity;
  const selectedVendor = appliedFilters.selectedVendor;
  const selectedBuyerType = appliedFilters.selectedBuyerType;
  const selectedCustomer = appliedFilters.selectedCustomer;
  const selectedSaleSource = appliedFilters.selectedSaleSource;
  const outstandingFilter = appliedFilters.outstandingFilter;
  const selectedOutstandingVendor = appliedFilters.selectedOutstandingVendor;
  const selectedOutstandingBuyer = appliedFilters.selectedOutstandingBuyer;

  const [exportFormat, setExportFormat] = useState('excel');
  const [ledgerData, setLedgerData] = useState(null);

  // Handle form filter changes
  const handleFormFilterChange = (field, value) => {
    setFormFilters(prev => ({
      ...prev,
      [field]: value
    }));
  };

  // Handle date range changes in form
  const handleFormDateRangeChange = (field, value) => {
    setFormFilters(prev => ({
      ...prev,
      dateRange: {
        ...prev.dateRange,
        [field]: value
      }
    }));
  };

  // Submit filters - apply form filters to applied filters
  const handleSubmitFilters = () => {
    setAppliedFilters({ ...formFilters });
  };

  // Clear filters - reset form to default values but preserve report type
  const handleClearFilters = () => {
    const today = new Date();
    const firstDayOfMonth = new Date(today.getFullYear(), today.getMonth(), 1);
    const lastDayOfMonth = new Date(today.getFullYear(), today.getMonth() + 1, 0);
    
    const defaultFilters = {
      dateRange: {
        startDate: firstDayOfMonth.toISOString().split('T')[0],
        endDate: lastDayOfMonth.toISOString().split('T')[0],
      },
      selectedReport: formFilters.selectedReport, // Preserve current report type
      granularity: 'custom',
      selectedVendor: '',
      selectedBuyerType: 'ALL',
      selectedCustomer: '',
      selectedSaleSource: 'all',
      outstandingFilter: 'all',
      selectedOutstandingVendor: '',
      selectedOutstandingBuyer: '',
    };
    
    setFormFilters(defaultFilters);
  };
  const [loadingLedger, setLoadingLedger] = useState(false);
  const [vendors, setVendors] = useState([]);
  const [buyers, setBuyers] = useState([]);

  useEffect(() => {
    // Load vendor/buyer lists for filters
    (async()=>{
      try { const v = await vendorApi.getAll(); const arr = v?.data || v?.responseData || v || []; setVendors(Array.isArray(arr)?arr:[]);} catch{}
      try { const c = await customerApi.getAll(); const arr = c?.data || c?.responseData || c || []; setBuyers(Array.isArray(arr)?arr:[]);} catch{}
    })();
    const fetchReportData = async () => {
      setLoading(true);
      try {
        // Format dates without timezone to match backend LocalDateTime parsing
        const startDate = new Date(dateRange.startDate);
        const endDate = new Date(dateRange.endDate);
        const toLocalDateTime = (d) => new Date(d.getTime() - d.getTimezoneOffset() * 60000)
          .toISOString()
          .slice(0, 19);

        const params = {
          startDate: toLocalDateTime(startDate),
          endDate: toLocalDateTime(endDate),
          // Some endpoints expect 'start'/'end'
          start: toLocalDateTime(startDate),
          end: toLocalDateTime(endDate),
          type: selectedReport,
          granularity,
        };

        // Business summary from backend if available
        let data = {};
        try {
          const bsWrap = await httpClient.get(API_ENDPOINTS.REPORTS.BUSINESS_SUMMARY, { params });
          data = bsWrap?.responseData || bsWrap?.data || {};
        } catch {
          // fallback to dashboard endpoints
          try {
            const url = API_ENDPOINTS.REPORTS.DASHBOARD_DATE_RANGE || API_ENDPOINTS.REPORTS.DASHBOARD;
            const dataWrap = await httpClient.get(url, { params });
            data = dataWrap?.responseData || {};
          } catch {}
        }

        // Purchase trends will be calculated from filtered data
        let purchasesMonthlyTrend = [];
        // This will be populated in the main data fetching section

        // Calculate sales monthly trend from filtered data
        let salesMonthlyTrend = [];
        try {
          // We'll calculate this after we have the filtered sales data
          // This will be populated in the main data fetching section
        } catch (error) {
          console.error('Sales trend calculation failed:', error);
        }

        // Skipped fetching top customers (temporarily disabled)
        // Expect the backend to return fields; fallback to 0/[]
        // Fetch outstanding summaries (vendors/customers) for overview cards
        let vendorOutstanding = 0;
        let customerReceivables = 0;
        let wholesaleSalesAmount = 0;
        let retailSalesAmount = 0;
        let monthlyExpenses = 0;
        let purchaseTotalAmount = 0;
        let purchaseCount = 0;
        let purchasePaidAmount = 0;
        let purchaseOutstanding = 0;
        try {
          const voWrap = await httpClient.get(API_ENDPOINTS.REPORTS.VENDOR_OUTSTANDING, { params: { startDate: params.startDate, endDate: params.endDate } });
          const vo = voWrap?.responseData || voWrap?.data || {};
          vendorOutstanding = Number(vo.totalOutstanding || vo.total || vo.amount || 0);
        } catch {}
        try {
          const crWrap = await httpClient.get(API_ENDPOINTS.REPORTS.CUSTOMER_OUTSTANDING, { params: { startDate: params.startDate, endDate: params.endDate } });
          const cr = crWrap?.responseData || crWrap?.data || {};
          customerReceivables = Number(cr.totalOutstanding || cr.totalReceivables || cr.amount || 0);
        } catch {}

        // Detailed outstanding breakdowns (per vendor/customer)
        let vendorOutstandingList = [];
        let customerOutstandingList = [];
        try {
          const vListWrap = await httpClient.get(API_ENDPOINTS.REPORTS.VENDOR_OUTSTANDING, { params: { startDate: params.startDate, endDate: params.endDate } });
          const vList = vListWrap?.responseData || vListWrap?.data || vListWrap || [];
          if (Array.isArray(vList)) {
            vendorOutstandingList = vList.map(it => ({
              name: it.vendorName || it.name || `Vendor #${it.vendorId || it.id || ''}`,
              amount: Number(it.outstanding || it.amount || it.totalOutstanding || 0),
            }));
          } else if (vList && typeof vList === 'object') {
            // If API returns an object map of name -> amount
            vendorOutstandingList = Object.entries(vList).map(([name, amount]) => ({ name, amount: Number((amount && amount.total) || amount || 0) }));
          }
        } catch {}
        try {
          const cListWrap = await httpClient.get(API_ENDPOINTS.REPORTS.CUSTOMER_OUTSTANDING, { params: { startDate: params.startDate, endDate: params.endDate } });
          const cList = cListWrap?.responseData || cListWrap?.data || cListWrap || [];
          if (Array.isArray(cList)) {
            customerOutstandingList = cList.map(it => ({
              name: it.customerName || it.name || `Customer #${it.customerId || it.id || ''}`,
              amount: Number(it.outstanding || it.amount || it.totalOutstanding || 0),
            }));
          } else if (cList && typeof cList === 'object') {
            customerOutstandingList = Object.entries(cList).map(([name, amount]) => ({ name, amount: Number((amount && amount.total) || amount || 0) }));
          }
        } catch {}

        // Expenses summary for selected range
        let expensesByCategory = [];
        let expensesMonthlyTrend = [];
        try {
          const expWrap = await httpClient.get(API_ENDPOINTS.EXPENSES.SUMMARY, { params: { startDate: params.startDate, endDate: params.endDate, start: params.start, end: params.end } });
          const exp = expWrap?.responseData || expWrap?.data || {};
          monthlyExpenses = Number(exp.totalAmount || exp.totalExpenses || exp.amount || 0);
          const byCat = exp.byCategory || exp.categories || exp.categoryTotals || null;
          if (Array.isArray(byCat)) {
            expensesByCategory = byCat.map(c => ({ category: c.category || c.name || '', amount: Number(c.amount || c.total || 0), percentage: Number(c.percentage || 0) }));
          } else if (byCat && typeof byCat === 'object') {
            expensesByCategory = Object.entries(byCat).map(([k, v]) => ({ category: k, amount: Number((v && v.total) || v || 0), percentage: 0 }));
          }
        } catch {}

        // Try expense trend (grouped by granularity)
        try {
          const groupByMap = {
            'daily': 'day',
            'weekly': 'week', 
            'monthly': 'month',
            'yearly': 'year'
          };
          const groupBy = groupByMap[granularity] || 'month';
          const rep = await httpClient.get(API_ENDPOINTS.EXPENSES.REPORTS, { params: { startDate: params.startDate, endDate: params.endDate, start: params.start, end: params.end, groupBy } });
          const repData = rep?.responseData || rep?.data || [];
          if (Array.isArray(repData)) {
            expensesMonthlyTrend = repData.map(it => ({ period: it.month || it.period || it.day || it.week || it.year || '', amount: Number(it.amount || it.totalAmount || 0) }));
          }
        } catch {}

        // Fetch data directly from sales and purchase APIs with date filtering
        let summarySalesTotal = 0;
        let summaryOrderCount = 0;
        let summaryAvgOrder = 0;
        
        try {
          console.log('Fetching sales and purchase data directly from APIs...');
          
          // Fetch all sales and purchases data directly
          const [wholesaleResp, retailResp, purchaseResp] = await Promise.all([
            httpClient.get(API_ENDPOINTS.SALES.BASE).catch((error) => {
              console.error('Sales API failed:', error);
              return { data: [] };
            }),
            httpClient.get(API_ENDPOINTS.RETAIL_SALES.BASE).catch((error) => {
              console.error('Retail sales API failed:', error);
              return { data: [] };
            }),
            httpClient.get(API_ENDPOINTS.PURCHASES.BASE).catch((error) => {
              console.error('Purchases API failed:', error);
              return { data: [] };
            }),
          ]);

          // Extract data arrays
          const wholesaleList = wholesaleResp?.data || wholesaleResp?.responseData || [];
          const retailList = retailResp?.data || retailResp?.responseData || [];
          const purchaseList = purchaseResp?.data || purchaseResp?.responseData || [];

          console.log('Raw data fetched:', {
            wholesale: wholesaleList.length,
            retail: retailList.length,
            purchases: purchaseList.length
          });

          // Filter data by date range
          const startDate = new Date(dateRange.startDate);
          const endDate = new Date(dateRange.endDate);
          endDate.setHours(23, 59, 59, 999); // Include full end date

          const normalizeDate = (dateValue) => {
            if (!dateValue) return null;
            if (Array.isArray(dateValue)) {
              const [year, month, day] = dateValue;
              return new Date(year, month - 1, day);
            }
            return new Date(dateValue);
          };

          // Filter wholesale sales
          const filteredWholesale = wholesaleList.filter(sale => {
            const saleDate = normalizeDate(sale.saleDate);
            return saleDate && saleDate >= startDate && saleDate <= endDate;
          });

          // Filter retail sales
          const filteredRetail = retailList.filter(sale => {
            const saleDate = normalizeDate(sale.saleDate);
            return saleDate && saleDate >= startDate && saleDate <= endDate;
          });

          console.log('🔍 RETAIL SALES FILTERING:');
          console.log('- Total retail sales from API:', retailList.length);
          console.log('- Filtered retail sales (date range):', filteredRetail.length);
          console.log('- Date range filter:', { startDate, endDate });
          
          // Debug: Show all retail sales data to see what's being filtered out
          console.log('🔍 ALL RETAIL SALES FROM API:', retailList.map(sale => ({
            id: sale.id,
            saleDate: sale.saleDate,
            customerName: sale.customerName,
            saleAmount: sale.saleAmount,
            amount: sale.amount,
            totalAmount: sale.totalAmount,
            normalizedDate: normalizeDate(sale.saleDate),
            inDateRange: (() => {
              const saleDate = normalizeDate(sale.saleDate);
              return saleDate && saleDate >= startDate && saleDate <= endDate;
            })()
          })));
          
          // Check if Amin Dattanagar has any retail sales
          const aminRetailSales = filteredRetail.filter(sale => {
            const customerName = sale.customerName || sale.buyerName || '';
            return customerName.toUpperCase().includes('AMIN') && customerName.toUpperCase().includes('DATTANAGAR');
          });
          console.log('🔍 Amin Dattanagar retail sales found:', aminRetailSales.length);
          if (aminRetailSales.length > 0) {
            console.log('🔍 Amin retail sales details:', aminRetailSales);
            
            // Calculate total for Amin's retail sales
            const aminTotalSaleAmount = aminRetailSales.reduce((sum, sale) => sum + Number(sale.saleAmount || 0), 0);
            const aminTotalAmount = aminRetailSales.reduce((sum, sale) => sum + Number(sale.amount || 0), 0);
            console.log('🔍 Amin retail sales totals:', {
              usingSaleAmount: aminTotalSaleAmount,
              usingAmount: aminTotalAmount,
              expectedTotal: 103590
            });
          }
          
          // Also check by customer ID if we know Amin's ID
          const aminBuyerInfo = buyers.find(b => 
            (b.name && b.name.toUpperCase().includes('AMIN')) ||
            (b.customerName && b.customerName.toUpperCase().includes('AMIN'))
          );
          if (aminBuyerInfo) {
            const aminRetailSalesById = filteredRetail.filter(sale => 
              (sale.customerId === aminBuyerInfo.id) || (sale.buyerId === aminBuyerInfo.id)
            );
            console.log('🔍 Amin retail sales by ID:', aminRetailSalesById.length);
            if (aminRetailSalesById.length > 0) {
              console.log('🔍 Amin retail sales by ID details:', aminRetailSalesById);
              
              // Calculate total for Amin's retail sales by ID
              const aminTotalSaleAmountById = aminRetailSalesById.reduce((sum, sale) => sum + Number(sale.saleAmount || 0), 0);
              const aminTotalAmountById = aminRetailSalesById.reduce((sum, sale) => sum + Number(sale.amount || 0), 0);
              console.log('🔍 Amin retail sales by ID totals:', {
                usingSaleAmount: aminTotalSaleAmountById,
                usingAmount: aminTotalAmountById,
                expectedTotal: 103590
              });
            }
          }

          // Filter purchases
          const filteredPurchases = purchaseList.filter(purchase => {
            const purchaseDate = normalizeDate(purchase.purchaseDate);
            return purchaseDate && purchaseDate >= startDate && purchaseDate <= endDate;
          });

          console.log('Filtered data:', {
            wholesale: filteredWholesale.length,
            retail: filteredRetail.length,
            purchases: filteredPurchases.length
          });

          // Calculate wholesale sales totals
          wholesaleSalesAmount = filteredWholesale.reduce((sum, sale) => {
            return sum + Number(sale.saleAmount || sale.totalAmount || 0);
          }, 0);

          // Calculate retail sales totals (use same method as wholesale)
          retailSalesAmount = filteredRetail.reduce((sum, sale) => {
            // For retail sales, use saleAmount like wholesale sales for consistency
            const saleAmount = Number(sale.saleAmount || sale.totalAmount || 0);
            console.log(`🔍 Retail sale ${sale.id}: saleAmount=${sale.saleAmount}, amount=${sale.amount}, totalAmount=${sale.totalAmount}, using=${saleAmount}`);
            return sum + saleAmount;
          }, 0);
          
          console.log('🔍 RETAIL SALES TOTAL CALCULATION:');
          console.log('- Calculated retail sales total:', retailSalesAmount);
          console.log('- Expected total (from ledger): 103590');
          console.log('- Difference:', retailSalesAmount - 103590);
          
          // Also try calculating with 'amount' field to compare
          const retailSalesAmountUsingAmount = filteredRetail.reduce((sum, sale) => {
            return sum + Number(sale.amount || sale.totalAmount || 0);
          }, 0);
          console.log('- If using amount field instead:', retailSalesAmountUsingAmount);
          console.log('- Difference with amount field:', retailSalesAmountUsingAmount - 103590);

          // Calculate purchase totals
          purchaseTotalAmount = filteredPurchases.reduce((sum, purchase) => {
            return sum + Number(purchase.totalAmount || 0);
          }, 0);

          purchasePaidAmount = filteredPurchases.reduce((sum, purchase) => {
            return sum + Number(purchase.paidAmount || 0);
          }, 0);

          purchaseCount = filteredPurchases.length;
          purchaseOutstanding = purchaseTotalAmount - purchasePaidAmount;

          // Calculate vendor outstanding from filtered purchases (this is the unpaid amount)
          vendorOutstanding = purchaseOutstanding;

          // Calculate vendor outstanding breakdown by vendor using actual ledger balances
          const vendorOutstandingMap = {};
          
          // First, try to get actual vendor ledger balances
          try {
            console.log('Fetching actual vendor ledger balances for outstanding calculation...');
            
            // Get ALL vendor IDs from the vendors list, not just those with purchases in the date range
            const vendorIds = vendors.map(v => v.id).filter(Boolean);
            console.log('All vendor IDs from vendors list:', vendorIds);
            console.log('Total vendors in list:', vendors.length);
            
            // Check if A ONE TRADING is in the vendors list
            const aOneTrading = vendors.find(v => 
              (v.name && v.name.toUpperCase().includes('A ONE TRADING')) ||
              (v.vendorName && v.vendorName.toUpperCase().includes('A ONE TRADING'))
            );
            console.log('A ONE TRADING found in vendors list:', aOneTrading);
            
            // Fetch ledger balance for each vendor
            const vendorBalancePromises = vendorIds.map(async (vendorId) => {
              try {
                console.log(`Fetching ledger for vendor ID: ${vendorId}`);
                const possibleEndpoints = [
                  `/vendor-payments/vendor/${vendorId}/ledger`,
                  `/vendors/${vendorId}/ledger`,
                  `/vendor-payments/${vendorId}/ledger`,
                  `/vendors/${vendorId}`,
                  `/vendor-ledger/${vendorId}`
                ];
                
                // Add date range parameters for ledger calls
                const ledgerParams = {
                  startDate: `${dateRange.startDate}T00:00:00`,
                  endDate: `${dateRange.endDate}T23:59:59`
                };
                
                let response = null;
                let successfulEndpoint = null;
                for (const endpoint of possibleEndpoints) {
                  try {
                    console.log(`Trying endpoint for vendor ${vendorId}: ${endpoint} with params:`, ledgerParams);
                    // Only add params for ledger endpoints
                    const requestConfig = endpoint.includes('/ledger') ? { params: ledgerParams } : {};
                    response = await httpClient.get(endpoint, requestConfig);
                    if (response && (response.data || response.responseData)) {
                      successfulEndpoint = endpoint;
                      console.log(`Success! Vendor ${vendorId} data from ${endpoint}:`, response);
                      break;
                    }
                  } catch (e) {
                    console.log(`Failed endpoint for vendor ${vendorId}: ${endpoint}`, e.message);
                    continue;
                  }
                }
                
                if (response) {
                  const ledgerData = response?.responseData || response?.data || {};
                  console.log(`Ledger data for vendor ${vendorId}:`, ledgerData);
                  
                  // Try to get closing balance from ledger
                  let balance = 0;
                  if (typeof ledgerData.closingBalance !== 'undefined') {
                    balance = Number(ledgerData.closingBalance || 0);
                    console.log(`Using closingBalance for vendor ${vendorId}: ${balance}`);
                  } else if (typeof ledgerData.balance !== 'undefined') {
                    balance = Number(ledgerData.balance || 0);
                    console.log(`Using balance for vendor ${vendorId}: ${balance}`);
                  } else if (Array.isArray(ledgerData.entries) && ledgerData.entries.length > 0) {
                    // Get balance from last entry
                    const lastEntry = ledgerData.entries[ledgerData.entries.length - 1];
                    balance = Number(lastEntry.balance || lastEntry.runningBalance || lastEntry.currentBalance || 0);
                    console.log(`Using last entry balance for vendor ${vendorId}: ${balance}`, lastEntry);
                  }
                  
                  // Find vendor name from vendors list or purchases
                  const vendor = vendors.find(v => v.id === vendorId);
                  const vendorName = vendor?.name || vendor?.vendorName || 
                                   filteredPurchases.find(p => p.vendorId === vendorId)?.vendorName || 
                                   `Vendor ${vendorId}`;
                  
                  console.log(`Vendor ${vendorId} final result:`, {
                    vendorId,
                    name: vendorName,
                    balance: balance,
                    successfulEndpoint
                  });
                  
                  return {
                    vendorId,
                    name: vendorName,
                    balance: balance
                  };
                } else {
                  console.log(`No successful response for vendor ${vendorId}`);
                }
                
                return null;
              } catch (error) {
                console.error(`Error fetching ledger for vendor ${vendorId}:`, error);
                return null;
              }
            });
            
            const vendorBalances = await Promise.all(vendorBalancePromises);
            console.log('All vendor balances fetched:', vendorBalances);
            
            // Build vendor outstanding map from actual ledger balances (include ALL balances - positive, negative, and zero)
            vendorBalances.forEach(vendorBalance => {
              if (vendorBalance) {
                console.log(`Adding vendor to outstanding map:`, vendorBalance);
                vendorOutstandingMap[vendorBalance.vendorId] = {
                  name: vendorBalance.name,
                  amount: vendorBalance.balance
                };
              } else {
                console.log('Skipping null vendor balance');
              }
            });
            
            console.log('Final vendor outstanding map:', vendorOutstandingMap);
            
            // Ensure ALL vendors from the vendors list are included, even if ledger fetch failed
            vendors.forEach(vendor => {
              if (!vendorOutstandingMap[vendor.id]) {
                console.log(`Adding missing vendor ${vendor.id} (${vendor.name || vendor.vendorName}) with zero balance`);
                vendorOutstandingMap[vendor.id] = {
                  name: vendor.name || vendor.vendorName || `Vendor ${vendor.id}`,
                  amount: 0
                };
              }
            });
            
            console.log('Final vendor outstanding map after adding missing vendors:', vendorOutstandingMap);
            
            // Update total vendor outstanding from actual balances
            vendorOutstanding = Object.values(vendorOutstandingMap).reduce((sum, v) => sum + Number(v.amount || 0), 0);
            
            console.log('Updated vendor outstanding from ledger balances:', {
              totalOutstanding: vendorOutstanding,
              vendorCount: Object.keys(vendorOutstandingMap).length,
              individualBalances: Object.values(vendorOutstandingMap).map(v => ({ name: v.name, amount: v.amount }))
            });
            
          } catch (error) {
            console.error('Failed to fetch vendor ledger balances, falling back to purchase-based calculation:', error);
            
            // Fallback to original purchase-based calculation
            console.log('Using fallback calculation for vendors...');
            filteredPurchases.forEach(purchase => {
              const vendorId = purchase.vendorId;
              const vendorName = purchase.vendorName || `Vendor ${vendorId}`;
              const outstanding = (purchase.totalAmount || 0) - (purchase.paidAmount || 0);
              
              console.log(`Fallback: Processing purchase for vendor ${vendorId} (${vendorName}), outstanding: ${outstanding}`);
              
              if (!vendorOutstandingMap[vendorId]) {
                vendorOutstandingMap[vendorId] = { name: vendorName, amount: 0 };
              }
              vendorOutstandingMap[vendorId].amount += outstanding;
            });
            
            // Also ensure ALL vendors from the vendors list are included in fallback
            vendors.forEach(vendor => {
              if (!vendorOutstandingMap[vendor.id]) {
                console.log(`Fallback: Adding missing vendor ${vendor.id} (${vendor.name || vendor.vendorName}) with zero balance`);
                vendorOutstandingMap[vendor.id] = {
                  name: vendor.name || vendor.vendorName || `Vendor ${vendor.id}`,
                  amount: 0
                };
              }
            });
            
            console.log('Fallback vendor outstanding map:', vendorOutstandingMap);
          }
          
          // Include ALL vendors - positive, negative, and zero balances
          vendorOutstandingList = Object.values(vendorOutstandingMap);
          console.log('Final vendor outstanding list:', vendorOutstandingList);
          console.log('Vendor outstanding list length:', vendorOutstandingList.length);

          // For customer receivables, we need to get actual ledger balances
          // Calculate actual outstanding from customer ledgers, not just sales data
          const customerReceivablesMap = {};
          
          // Get ALL customer IDs from the buyers list, not just those with sales in the date range
          const customerIds = buyers.map(b => b.id).filter(Boolean);
          
          console.log('🔍 DEBUGGING CUSTOMER PROCESSING:');
          console.log('- Total buyers in list:', buyers.length);
          console.log('- Total customer IDs to process:', customerIds.length);
          console.log('- Date range:', { startDate: dateRange.startDate, endDate: dateRange.endDate });
          
          // Check if Amin Dattanagar is in the buyers list
          const aminInBuyers = buyers.find(b => 
            (b.name && b.name.toUpperCase().includes('AMIN')) ||
            (b.customerName && b.customerName.toUpperCase().includes('AMIN'))
          );
          console.log('🔍 Amin found in buyers list:', aminInBuyers);
          
          // Check if Amin's ID is in the customer IDs to process
          if (aminInBuyers) {
            const aminInCustomerIds = customerIds.includes(aminInBuyers.id);
            console.log('🔍 Amin ID in customerIds array:', aminInCustomerIds);
            console.log('🔍 Amin ID:', aminInBuyers.id);
            console.log('🔍 Customer IDs array:', customerIds);
          }
          
          // First, try to get actual customer ledger balances
          try {
            console.log('Fetching actual customer ledger balances for outstanding calculation...');
            console.log('All customer IDs from buyers list:', customerIds);
            console.log('Total customers in list:', buyers.length);
            
            // Debug: Check buyer types in the buyers list
            const buyerTypeBreakdown = buyers.reduce((acc, buyer) => {
              const type = buyer.buyerType || buyer.type || 'UNKNOWN';
              acc[type] = (acc[type] || 0) + 1;
              return acc;
            }, {});
            console.log('Buyer type breakdown:', buyerTypeBreakdown);
            
            // Check if SATYAM TRADERS is in the buyers list
            const satyamTraders = buyers.find(b => 
              (b.name && b.name.toUpperCase().includes('SATYAM TRADERS')) ||
              (b.customerName && b.customerName.toUpperCase().includes('SATYAM TRADERS'))
            );
            console.log('SATYAM TRADERS found in buyers list:', satyamTraders);
            
            // Check for Amin Dattanagar specifically
            const aminDattanagar = buyers.find(b => 
              (b.name && b.name.toUpperCase().includes('AMIN') && b.name.toUpperCase().includes('DATTANAGAR')) ||
              (b.customerName && b.customerName.toUpperCase().includes('AMIN') && b.customerName.toUpperCase().includes('DATTANAGAR'))
            );
            console.log('🔍 Amin Dattanagar found in buyers list:', aminDattanagar);
            
            if (aminDattanagar) {
              console.log('🔍 Amin Dattanagar details:', {
                id: aminDattanagar.id,
                name: aminDattanagar.name || aminDattanagar.customerName,
                buyerType: aminDattanagar.buyerType || aminDattanagar.type,
                isInCustomerIds: customerIds.includes(aminDattanagar.id)
              });
            } else {
              console.log('🔍 Available buyers:', buyers.map(b => ({
                id: b.id,
                name: b.name || b.customerName,
                buyerType: b.buyerType || b.type
              })));
            }
            
            // Fetch ledger balance for each customer
            const customerBalancePromises = customerIds.map(async (customerId) => {
              try {
                console.log(`🔍 Fetching ledger for customer ID: ${customerId}`);
                
                // Find customer info from buyers list for debugging
                const customerInfo = buyers.find(b => b.id === customerId);
                const debugCustomerName = customerInfo?.name || customerInfo?.customerName || `Customer ${customerId}`;
                const debugBuyerType = customerInfo?.buyerType || customerInfo?.type || 'UNKNOWN';
                
                console.log(`🔍 Customer ${customerId} info:`, {
                  name: debugCustomerName,
                  buyerType: debugBuyerType,
                  isRetail: debugBuyerType === 'RETAILER',
                  fullCustomerInfo: customerInfo
                });
                
                const possibleEndpoints = [
                  `/customers/${customerId}/ledger`,
                  `${API_ENDPOINTS.CUSTOMERS.BASE}/${customerId}/ledger`,
                  `/customer-payments/${customerId}/ledger`,
                  `/customers/${customerId}`,
                  `/customer-ledger/${customerId}`
                ];
                
                // Add date range parameters for ledger calls
                const ledgerParams = {
                  startDate: `${dateRange.startDate}T00:00:00`,
                  endDate: `${dateRange.endDate}T23:59:59`
                };
                
                console.log(`🔍 Date range for customer ${customerId}:`, {
                  originalStartDate: dateRange.startDate,
                  originalEndDate: dateRange.endDate,
                  formattedStartDate: ledgerParams.startDate,
                  formattedEndDate: ledgerParams.endDate
                });
                
                let response = null;
                let successfulEndpoint = null;
                for (const endpoint of possibleEndpoints) {
                  try {
                    console.log(`🔍 Trying endpoint for customer ${customerId}: ${endpoint} with params:`, ledgerParams);
                    // Only add params for ledger endpoints
                    const requestConfig = endpoint.includes('/ledger') ? { params: ledgerParams } : {};
                    console.log(`🔍 Request config:`, requestConfig);
                    
                    response = await httpClient.get(endpoint, requestConfig);
                    console.log(`✅ SUCCESS! Customer ${customerId} response from ${endpoint}:`, response);
                    
                    if (response && (response.data || response.responseData)) {
                      successfulEndpoint = endpoint;
                      console.log(`✅ Valid data received from ${endpoint} for customer ${customerId}`);
                      break;
                    } else {
                      console.log(`⚠️ No data in response from ${endpoint} for customer ${customerId}`);
                    }
                  } catch (e) {
                    console.error(`❌ Failed endpoint for customer ${customerId}: ${endpoint}`, e.message, e);
                    continue;
                  }
                }
                
                if (response) {
                  const ledgerData = response?.responseData || response?.data || {};
                  console.log(`Ledger data for customer ${customerId}:`, ledgerData);
                  
                  // Use the corrected closingBalance from backend API (now fixed)
                  let balance = Number(ledgerData.closingBalance || 0);
                  let balanceSource = 'closingBalance';
                  
                  console.log(`Using corrected API closingBalance for customer ${customerId}: ${balance}`);
                  
                  // Find customer name and buyer type from buyers list
                  const customer = buyers.find(b => b.id === customerId);
                  const ledgerCustomerName = customer?.name || customer?.customerName || `Customer ${customerId}`;
                  const ledgerBuyerType = customer?.buyerType || customer?.type || 'UNKNOWN';
                  
                  // Special debugging for Amin Dattanagar
                  if (ledgerCustomerName && ledgerCustomerName.toUpperCase().includes('AMIN') && ledgerCustomerName.toUpperCase().includes('DATTANAGAR')) {
                    console.log('🔍 AMIN DATTANAGAR LEDGER DEBUG:');
                    console.log('- Customer ID:', customerId);
                    console.log('- Customer Name:', ledgerCustomerName);
                    console.log('- Ledger Data:', ledgerData);
                    console.log('- Balance Source:', balanceSource);
                    console.log('- Final Balance:', balance);
                    console.log('- Expected Balance: 210900');
                    console.log('- Successful Endpoint:', successfulEndpoint);
                    console.log('- Date Range:', { startDate: ledgerParams.startDate, endDate: ledgerParams.endDate });
                  }
                  
                  console.log(`Customer ${customerId} final result:`, {
                    customerId,
                    name: ledgerCustomerName,
                    balance: balance,
                    buyerType: ledgerBuyerType,
                    successfulEndpoint
                  });
                  
                  return {
                    customerId,
                    name: ledgerCustomerName,
                    balance: balance,
                    buyerType: ledgerBuyerType,
                    type: ledgerBuyerType
                  };
                } else {
                  console.log(`No successful response for customer ${customerId}`);
                }
                
                return null;
              } catch (error) {
                console.error(`Error fetching ledger for customer ${customerId}:`, error);
                return null;
              }
            });
            
            const customerBalances = await Promise.all(customerBalancePromises);
            console.log('🔍 All customer balances fetched. Total customers:', customerIds.length);
            console.log('🔍 Successful responses:', customerBalances.filter(b => b !== null).length);
            console.log('🔍 Failed responses:', customerBalances.filter(b => b === null).length);
            console.log('🔍 Customer balances array:', customerBalances);
            
            // Debug: Track success/failure by buyer type
            const fetchResults = {
              successful: { RETAILER: 0, WHOLESALER: 0, UNKNOWN: 0 },
              failed: { RETAILER: 0, WHOLESALER: 0, UNKNOWN: 0 },
              details: []
            };
            
            customerBalances.forEach((result, index) => {
              const customerId = customerIds[index];
              const customerInfo = buyers.find(b => b.id === customerId);
              const resultBuyerType = customerInfo?.buyerType || customerInfo?.type || 'UNKNOWN';
              const resultCustomerName = customerInfo?.name || customerInfo?.customerName || `Customer ${customerId}`;
              
              if (result) {
                fetchResults.successful[resultBuyerType]++;
                fetchResults.details.push({
                  customerId,
                  name: resultCustomerName,
                  buyerType: resultBuyerType,
                  status: 'SUCCESS',
                  balance: result.balance
                });
              } else {
                fetchResults.failed[resultBuyerType]++;
                fetchResults.details.push({
                  customerId,
                  name: resultCustomerName,
                  buyerType: resultBuyerType,
                  status: 'FAILED',
                  balance: 0
                });
              }
            });
            
            console.log('📊 Customer ledger fetch results by buyer type:', fetchResults);
            console.log('📊 RETAILER customers - Success:', fetchResults.successful.RETAILER, 'Failed:', fetchResults.failed.RETAILER);
            console.log('📊 WHOLESALER customers - Success:', fetchResults.successful.WHOLESALER, 'Failed:', fetchResults.failed.WHOLESALER);
            
            // Check specifically for Amin Dattanagar in the results
            const aminResult = fetchResults.details.find(d => 
              d.name && d.name.toUpperCase().includes('AMIN') && d.name.toUpperCase().includes('DATTANAGAR')
            );
            if (aminResult) {
              console.log('🔍 AMIN DATTANAGAR LEDGER RESULT:', aminResult);
            } else {
              console.log('🔍 AMIN DATTANAGAR NOT FOUND in ledger results');
            }
            
            // Build customer receivables map from actual ledger balances (include ALL balances - positive, negative, and zero)
            let ledgerSuccessCount = 0;
            customerBalances.forEach(customerBalance => {
              if (customerBalance) {
                ledgerSuccessCount++;
                console.log(`✅ Adding customer to receivables map (LEDGER-BASED):`, customerBalance);
                customerReceivablesMap[customerBalance.customerId] = {
                  name: customerBalance.name,
                  amount: customerBalance.balance,
                  buyerType: customerBalance.buyerType,
                  type: customerBalance.type,
                  calculationMethod: 'LEDGER'
                };
              } else {
                console.log('⚠️ Skipping null customer balance');
              }
            });
            
            console.log(`📊 LEDGER SUCCESS RATE: ${ledgerSuccessCount}/${customerIds.length} customers`);
            console.log('Final customer receivables map (LEDGER-BASED):', customerReceivablesMap);
            
            // Ensure ALL customers from the buyers list are included, even if ledger fetch failed
            buyers.forEach(buyer => {
              if (!customerReceivablesMap[buyer.id]) {
                console.log(`Adding missing customer ${buyer.id} (${buyer.name || buyer.customerName}) with zero balance`);
                customerReceivablesMap[buyer.id] = {
                  name: buyer.name || buyer.customerName || `Customer ${buyer.id}`,
                  amount: 0,
                  buyerType: buyer.buyerType || buyer.type || 'UNKNOWN',
                  type: buyer.buyerType || buyer.type || 'UNKNOWN'
                };
              }
            });
            
            console.log('Final customer receivables map after adding missing customers:', customerReceivablesMap);
            
            // Debug: Check for specific customer mentioned by user (Amin Dattanagar)
            const aminCustomer = Object.values(customerReceivablesMap).find(c => 
              c.name && c.name.toUpperCase().includes('AMIN') && c.name.toUpperCase().includes('DATTANAGAR')
            );
            if (aminCustomer) {
              console.log('🔍 AMIN DATTANAGAR FOUND in receivables map:', aminCustomer);
              console.log('🔍 Expected: ₹2,10,900, Got: ₹' + aminCustomer.amount);
              if (Math.abs(aminCustomer.amount - 210900) > 1) {
                console.error('❌ AMIN DATTANAGAR BALANCE MISMATCH!');
                console.error('Expected: ₹2,10,900.00');
                console.error('Got: ₹' + aminCustomer.amount);
                console.error('Difference: ₹' + (aminCustomer.amount - 210900));
              } else {
                console.log('✅ AMIN DATTANAGAR balance matches expected amount!');
              }
            } else {
              console.error('❌ AMIN DATTANAGAR NOT FOUND in receivables map!');
              console.log('Available customers:', 
                Object.values(customerReceivablesMap).map(c => c.name)
              );
            }
            
          } catch (error) {
            console.error('❌ Failed to fetch customer ledger balances, falling back to sales-based calculation:', error);
            console.error('🔍 This means the outstanding calculation will be LESS ACCURATE!');
            
            // Fallback to original sales-based calculation
            console.log('🔄 Using fallback calculation for customers...');
            console.log('🔄 Processing wholesale sales:', filteredWholesale.length);
            console.log('🔄 Processing retail sales:', filteredRetail.length);
            
            // Create a map of customer IDs to buyer info from the buyers list
            const buyerInfoMap = {};
            buyers.forEach(buyer => {
              buyerInfoMap[buyer.id] = {
                name: buyer.name || buyer.customerName || `Customer ${buyer.id}`,
                buyerType: buyer.buyerType || buyer.type
              };
            });
            
            // Process wholesale sales
            filteredWholesale.forEach(sale => {
              const customerId = sale.customerId || sale.buyerId;
              const buyerInfo = buyerInfoMap[customerId];
              const customerName = buyerInfo?.name || sale.customerName || sale.buyerName || `Customer ${customerId}`;
              const buyerType = buyerInfo?.buyerType || sale.buyerType || 'WHOLESALER';
              const outstanding = (sale.saleAmount || sale.totalAmount || 0) - (sale.paidAmount || 0);
              
              console.log(`Fallback: Processing wholesale sale for customer ${customerId} (${customerName}), outstanding: ${outstanding}`);
              
              if (customerId) {
                if (!customerReceivablesMap[customerId]) {
                  customerReceivablesMap[customerId] = { 
                    name: customerName, 
                    amount: 0,
                    buyerType: buyerType,
                    type: buyerType
                  };
                }
                customerReceivablesMap[customerId].amount += outstanding;
              }
            });
            
            // Process retail sales
            console.log('🔄 RETAIL SALES FALLBACK PROCESSING:');
            console.log('🔄 Total retail sales to process:', filteredRetail.length);
            
            filteredRetail.forEach((sale, index) => {
              const customerId = sale.customerId || sale.buyerId;
              const buyerInfo = buyerInfoMap[customerId];
              const customerName = buyerInfo?.name || sale.customerName || sale.buyerName || `Customer ${customerId}`;
              const buyerType = buyerInfo?.buyerType || sale.buyerType || 'RETAILER';
              
              // For retail sales, use the same calculation method as wholesale sales
              // Both should use saleAmount for consistency
              const actualAmount = sale.saleAmount || sale.totalAmount || 0;
              const paidAmount = sale.paidAmount || 0;
              const outstanding = actualAmount - paidAmount;
              
              console.log(`🔄 Retail Sale ${index + 1}/${filteredRetail.length}:`, {
                saleId: sale.id,
                customerId: customerId,
                customerName: customerName,
                buyerType: buyerType,
                saleAmount: sale.saleAmount,
                amount: sale.amount,
                totalAmount: sale.totalAmount,
                paidAmount: sale.paidAmount,
                calculatedOutstanding: outstanding,
                saleDate: sale.saleDate
              });
              
              // Special debugging for Amin Dattanagar
              if (customerName && customerName.toUpperCase().includes('AMIN') && customerName.toUpperCase().includes('DATTANAGAR')) {
                console.log('🔍 AMIN DATTANAGAR RETAIL SALE FOUND:');
                console.log('- Sale ID:', sale.id);
                console.log('- Customer ID:', customerId);
                console.log('- Customer Name:', customerName);
                console.log('- Buyer Type:', buyerType);
                console.log('- Sale Amount (saleAmount):', sale.saleAmount);
                console.log('- Sale Amount (amount):', sale.amount);
                console.log('- Total Amount:', sale.totalAmount);
                console.log('- Paid Amount:', sale.paidAmount);
                console.log('- Outstanding for this sale:', outstanding);
                console.log('- Sale Date:', sale.saleDate);
                console.log('- Full sale object:', sale);
              }
              
              if (customerId) {
                if (!customerReceivablesMap[customerId]) {
                  customerReceivablesMap[customerId] = { 
                    name: customerName, 
                    amount: 0,
                    buyerType: buyerType,
                    type: buyerType,
                    calculationMethod: 'SALES_BASED_FALLBACK'
                  };
                  console.log(`🔄 Created new customer entry for ${customerName} (ID: ${customerId})`);
                }
                
                const previousAmount = customerReceivablesMap[customerId].amount;
                customerReceivablesMap[customerId].amount += outstanding;
                const newAmount = customerReceivablesMap[customerId].amount;
                
                console.log(`🔄 Updated ${customerName}: ${previousAmount} + ${outstanding} = ${newAmount}`);
                
                // Special tracking for Amin Dattanagar
                if (customerName && customerName.toUpperCase().includes('AMIN') && customerName.toUpperCase().includes('DATTANAGAR')) {
                  console.log('🔍 AMIN DATTANAGAR BALANCE UPDATE:');
                  console.log('- Previous balance:', previousAmount);
                  console.log('- Adding outstanding:', outstanding);
                  console.log('- New balance:', newAmount);
                }
              } else {
                console.log('⚠️ Retail sale has no customer ID:', sale);
              }
            });
            
            // Also ensure ALL customers from the buyers list are included in fallback
            buyers.forEach(buyer => {
              if (!customerReceivablesMap[buyer.id]) {
                console.log(`Fallback: Adding missing customer ${buyer.id} (${buyer.name || buyer.customerName}) with zero balance`);
                customerReceivablesMap[buyer.id] = {
                  name: buyer.name || buyer.customerName || `Customer ${buyer.id}`,
                  amount: 0,
                  buyerType: buyer.buyerType || buyer.type || 'UNKNOWN',
                  type: buyer.buyerType || buyer.type || 'UNKNOWN'
                };
              }
            });
            
            console.log('Fallback customer receivables map:', customerReceivablesMap);
          }
          
          // Include ALL customers - positive, negative, and zero balances
          customerOutstandingList = Object.values(customerReceivablesMap);
          console.log('📊 Final customer outstanding list:', customerOutstandingList);
          console.log('📊 Customer outstanding list length:', customerOutstandingList.length);
          console.log('📊 Customer names in final list:', customerOutstandingList.map(c => c.name));
          
          // Check if Amin is in the final list
          const aminInFinalList = customerOutstandingList.find(c => 
            c.name && c.name.toUpperCase().includes('AMIN')
          );
          console.log('🔍 Amin in final outstanding list:', aminInFinalList);
          
          // Calculate total customer receivables from actual ledger balances (ensure proper number conversion)
          customerReceivables = customerOutstandingList.reduce((sum, c) => sum + Number(c.amount || 0), 0);
          
          console.log('Updated customer receivables from ledger balances:', {
            totalReceivables: customerReceivables,
            customerCount: customerOutstandingList.length,
            individualBalances: customerOutstandingList.map(c => ({ 
              name: c.name, 
              amount: c.amount, 
              buyerType: c.buyerType 
            })),
            calculationBreakdown: {
              sumCheck: customerOutstandingList.reduce((sum, c, index) => {
                const amount = Number(c.amount || 0);
                console.log(`Customer ${index + 1}: ${c.name} (${c.buyerType}) = ${amount}`);
                return sum + amount;
              }, 0)
            },
            byBuyerType: {
              RETAILER: {
                count: customerOutstandingList.filter(c => c.buyerType === 'RETAILER').length,
                total: customerOutstandingList.filter(c => c.buyerType === 'RETAILER').reduce((sum, c) => sum + Number(c.amount || 0), 0),
                customers: customerOutstandingList.filter(c => c.buyerType === 'RETAILER').map(c => ({ name: c.name, amount: c.amount }))
              },
              WHOLESALER: {
                count: customerOutstandingList.filter(c => c.buyerType === 'WHOLESALER').length,
                total: customerOutstandingList.filter(c => c.buyerType === 'WHOLESALER').reduce((sum, c) => sum + Number(c.amount || 0), 0),
                customers: customerOutstandingList.filter(c => c.buyerType === 'WHOLESALER').map(c => ({ name: c.name, amount: c.amount }))
              },
              UNKNOWN: {
                count: customerOutstandingList.filter(c => !c.buyerType || c.buyerType === 'UNKNOWN').length,
                total: customerOutstandingList.filter(c => !c.buyerType || c.buyerType === 'UNKNOWN').reduce((sum, c) => sum + Number(c.amount || 0), 0),
                customers: customerOutstandingList.filter(c => !c.buyerType || c.buyerType === 'UNKNOWN').map(c => ({ name: c.name, amount: c.amount }))
              }
            }
          });
          
          // Specific check for user's mentioned amount (₹2,10,900)
          const expectedTotal = 210900;
          if (Math.abs(customerReceivables - expectedTotal) < 1) {
            console.log('✅ Customer receivables total matches expected amount!');
          } else {
            console.log(`❌ Customer receivables total mismatch. Expected: ₹${expectedTotal}, Got: ₹${customerReceivables}, Difference: ₹${customerReceivables - expectedTotal}`);
          }

          // Treat purchases total as expenses for the selected range
          monthlyExpenses = purchaseTotalAmount;

          // Compute combined sales totals
          summarySalesTotal = wholesaleSalesAmount + retailSalesAmount;
          summaryOrderCount = filteredWholesale.length + filteredRetail.length;
          summaryAvgOrder = summaryOrderCount > 0 ? (summarySalesTotal / summaryOrderCount) : 0;
          
          // Calculate trends based on selected granularity
          const calculateTrendByGranularity = (dataList, dateField, amountField) => {
            const trendData = {};
            dataList.forEach(item => {
              const date = normalizeDate(item[dateField]);
              if (date) {
                let periodKey;
                switch (granularity) {
                  case 'daily':
                    periodKey = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
                    break;
                  case 'weekly':
                    // Get week number of the year
                    const startOfYear = new Date(date.getFullYear(), 0, 1);
                    const weekNumber = Math.ceil(((date - startOfYear) / 86400000 + startOfYear.getDay() + 1) / 7);
                    periodKey = `${date.getFullYear()}-W${String(weekNumber).padStart(2, '0')}`;
                    break;
                  case 'yearly':
                    periodKey = `${date.getFullYear()}`;
                    break;
                  case 'monthly':
                  default:
                    periodKey = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
                    break;
                }
                if (!trendData[periodKey]) {
                  trendData[periodKey] = 0;
                }
                trendData[periodKey] += Number(item[amountField] || 0);
              }
            });
            return Object.keys(trendData).sort().map(period => ({
              period,
              amount: trendData[period]
            }));
          };

          // Calculate sales trend based on granularity
          const wholesaleTrend = calculateTrendByGranularity(filteredWholesale, 'saleDate', 'saleAmount');
          const retailTrend = calculateTrendByGranularity(filteredRetail, 'saleDate', 'saleAmount');
          console.log('Sales trends calculated with granularity', granularity, ':', { wholesaleTrend, retailTrend });
          
          // Combine wholesale and retail trends
          const combinedTrendMap = {};
          [...wholesaleTrend, ...retailTrend].forEach(item => {
            if (!combinedTrendMap[item.period]) {
              combinedTrendMap[item.period] = 0;
            }
            combinedTrendMap[item.period] += item.amount;
          });
          
          salesMonthlyTrend = Object.keys(combinedTrendMap).sort().map(period => ({
            period,
            amount: combinedTrendMap[period]
          }));

          // Calculate purchase trend based on granularity
          purchasesMonthlyTrend = calculateTrendByGranularity(filteredPurchases, 'purchaseDate', 'totalAmount');

          console.log('Computed totals from filtered data:', {
            wholesaleSalesAmount,
            retailSalesAmount,
            summarySalesTotal,
            summaryOrderCount,
            summaryAvgOrder,
            purchaseTotalAmount,
            purchaseCount,
            salesTrendPoints: salesMonthlyTrend.length,
            purchaseTrendPoints: purchasesMonthlyTrend.length
          });

        } catch (error) {
          console.error('Direct data fetching failed:', error);
        }

        const computedSalesTotal = wholesaleSalesAmount + retailSalesAmount;
        // Prefer summary-based orders/avg if present; if missing, derive from listings in range
        let computedOrders = (typeof summaryOrderCount !== 'undefined') ? summaryOrderCount : undefined;
        let computedAvgOrder = (typeof summaryAvgOrder !== 'undefined') ? summaryAvgOrder : undefined;
        if (typeof computedOrders === 'undefined') {
          try {
            const fetchAll = async (endpoint) => {
              const resp = await httpClient.get(endpoint);
              return resp?.responseData || resp?.data || resp || [];
            };
            const [wholesaleList, retailList] = await Promise.all([
              fetchAll(API_ENDPOINTS.SALES.BASE).catch((error) => {
                console.error('Sales list API failed:', error);
                return [];
              }),
              fetchAll(API_ENDPOINTS.RETAIL_SALES.BASE).catch((error) => {
                console.error('Retail sales list API failed:', error);
                return [];
              }),
            ]);
            const normalizeDate = (v) => {
              if (!v) return null;
              if (Array.isArray(v)) { const [y,m,d,hh=0,mm=0,ss=0] = v; if (y&&m&&d) return new Date(y,m-1,d,hh,mm,ss); return null; }
              const d = new Date(v); return isNaN(d.getTime()) ? null : d;
            };
            const start = new Date(dateRange.startDate);
            const end = new Date(dateRange.endDate);
            const all = [...(Array.isArray(wholesaleList)?wholesaleList:[]), ...(Array.isArray(retailList)?retailList:[])]
              .map(s => ({ ...s, _date: normalizeDate(s.saleDate) }))
              .filter(s => s._date && s._date >= start && s._date <= end);
            computedOrders = all.length;
            if (typeof computedAvgOrder === 'undefined' && computedOrders > 0) {
              const totalAmt = all.reduce((sum, it) => sum + Number(it.saleAmount || it.totalAmount || it.amount || 0), 0);
              computedAvgOrder = totalAmt / computedOrders;
            }
          } catch {}
        }
        if (typeof computedOrders === 'undefined') computedOrders = 0;
        if (typeof computedAvgOrder === 'undefined') computedAvgOrder = 0;

        setReportData({
          overview: {
            totalRevenue: Number(data.totalRevenue ?? data.revenue ?? 0),
            totalExpenses: Number(data.totalExpenses ?? monthlyExpenses ?? 0),
            netProfit: Number(data.netProfit ?? ((Number(data.totalRevenue ?? 0) - Number(monthlyExpenses || 0)) || 0)),
            profitMargin: Number(data.profitMargin ?? 0),
            // Show total sales COUNT in overview (not amount)
            totalSales: (typeof summaryOrderCount !== 'undefined') ? summaryOrderCount : (data.totalOrders ?? 0),
            totalPurchases: purchaseCount || data.totalPurchases || 0,
            totalCustomers: data.totalCustomers ?? data.customers ?? 0,
            totalVendors: data.totalVendors ?? data.vendors ?? 0,
            averageOrderValue: (typeof summaryAvgOrder !== 'undefined') ? summaryAvgOrder : (data.averageOrderValue ?? 0),
            vendorOutstanding,
            customerReceivables,
            wholesaleSalesAmount,
            retailSalesAmount,
            monthlyExpenses,
            purchaseTotalAmount,
            purchasePaidAmount,
            purchaseOutstanding,
          },
          purchases: {
            monthlyTrend: purchasesMonthlyTrend,
          },
          sales: {
            totalSales: (typeof summarySalesTotal !== 'undefined') ? summarySalesTotal : (data.salesTotal ?? computedSalesTotal),
            totalOrders: computedOrders || data.totalOrders || 0,
            averageOrderValue: computedAvgOrder || data.salesAverageOrderValue || 0,
            salesByCategory: [],
            dailySales: [],
            monthlyTrend: salesMonthlyTrend,
          },
          expenses: {
            totalExpenses: monthlyExpenses,
            expensesByCategory: expensesByCategory,
            monthlyExpenses: expensesMonthlyTrend,
          },
          profitability: {
            grossProfit: data.grossProfit ?? 0,
            grossProfitMargin: data.grossProfitMargin ?? 0,
            netProfit: data.netProfit ?? 0,
            netProfitMargin: data.netProfitMargin ?? 0,
            profitByProduct: Array.isArray(data.profitByProduct) ? data.profitByProduct : [],
            profitTrend: Array.isArray(data.profitTrend) ? data.profitTrend : [],
          },
          outstanding: {
            vendors: vendorOutstandingList,
            customers: customerOutstandingList,
          },
          inventory: {
            totalValue: data.inventoryValue ?? 0,
            totalItems: data.inventoryItems ?? 0,
            lowStockItems: data.lowStockItems ?? 0,
            outOfStockItems: data.outOfStockItems ?? 0,
            inventoryByCategory: Array.isArray(data.inventoryByCategory) ? data.inventoryByCategory : [],
          },
        });
      } catch (e) {
        setReportData({ overview: {}, sales: {}, expenses: {}, profitability: {}, inventory: {} });
      } finally {
        setLoading(false);
      }
    };

    console.log('Fetching report data with granularity:', granularity, 'dateRange:', dateRange, 'selectedReport:', selectedReport);
    fetchReportData();
  }, [appliedFilters]);



  // Reset selected customer when buyer type changes in applied filters
  useEffect(() => {
    if (appliedFilters.selectedBuyerType !== 'ALL' && appliedFilters.selectedCustomer) {
      // Check if the currently selected customer matches the selected buyer type
      const selectedBuyer = buyers.find(b => String(b.id) === String(appliedFilters.selectedCustomer));
      if (selectedBuyer) {
        const buyerType = selectedBuyer.buyerType || selectedBuyer.type;
        if (buyerType !== appliedFilters.selectedBuyerType) {
          // Reset customer in applied filters
          setAppliedFilters(prev => ({
            ...prev,
            selectedCustomer: ''
          }));
        }
      }
    }
  }, [appliedFilters.selectedBuyerType, buyers, appliedFilters.selectedCustomer]);

  // Fetch ledger entries when specific buyer/vendor is selected
  useEffect(() => {
    const fetchLedgerData = async () => {
      if (selectedOutstandingBuyer || selectedOutstandingVendor) {
        setLoadingLedger(true);
        try {
          let endpoint, entityId;
          let entries = [];
          
          if (selectedOutstandingBuyer) {
            endpoint = `${API_ENDPOINTS.CUSTOMERS.BASE}/${selectedOutstandingBuyer}/ledger`;
            entityId = selectedOutstandingBuyer;
            
            console.log('Fetching buyer ledger from endpoint:', endpoint);
            const response = await httpClient.get(endpoint);
            console.log('Buyer ledger response:', response);
            
            // Try multiple possible data structures
            entries = response?.data?.entries || response?.responseData?.entries || response?.entries || response?.data || response?.responseData || [];
            
            // If entries is not an array, try to extract it from different possible structures
            if (!Array.isArray(entries)) {
              entries = entries?.ledgerEntries || entries?.transactions || entries?.records || [];
            }
          } else {
            // Try multiple possible vendor endpoints (based on working vendor page)
            const possibleEndpoints = [
              `/vendor-payments/vendor/${selectedOutstandingVendor}/ledger`,
              API_ENDPOINTS.VENDORS.LEDGER(selectedOutstandingVendor),
              `${API_ENDPOINTS.VENDORS.BASE}/${selectedOutstandingVendor}/ledger`,
              `/vendors/${selectedOutstandingVendor}/ledger`,
              `/vendor-payments/${selectedOutstandingVendor}/ledger`,
              `/vendors/${selectedOutstandingVendor}`,
              `${API_ENDPOINTS.VENDORS.BASE}/${selectedOutstandingVendor}`,
              `/vendor-ledger/${selectedOutstandingVendor}`
            ];
            
            entityId = selectedOutstandingVendor;
            let response = null;
            
            for (const testEndpoint of possibleEndpoints) {
              try {
                console.log('Trying vendor endpoint:', testEndpoint);
                response = await httpClient.get(testEndpoint);
                console.log('Vendor response from', testEndpoint, ':', response);
                
                if (response && (response.data || response.responseData)) {
                  endpoint = testEndpoint;
                  break;
                }
              } catch (endpointError) {
                console.log('Endpoint failed:', testEndpoint, endpointError.message);
                continue;
              }
            }
            
            if (response) {
              // Try multiple possible data structures for vendor ledger
              entries = response?.responseData?.entries || 
                       response?.data?.entries || 
                       response?.entries || 
                       response?.data?.ledgerEntries ||
                       response?.responseData?.ledgerEntries ||
                       response?.data?.transactions ||
                       response?.responseData?.transactions ||
                       response?.data || 
                       response?.responseData || 
                       [];
              
              // If entries is not an array, try to extract it from different possible structures
              if (!Array.isArray(entries)) {
                entries = entries?.ledgerEntries || 
                         entries?.transactions || 
                         entries?.records || 
                         entries?.entries ||
                         [];
              }
              
              // If we got vendor details instead of ledger, try to extract ledger from it
              if (entries.length === 0 && response?.data) {
                const vendorData = response.data;
                entries = vendorData?.ledger || 
                         vendorData?.ledgerEntries || 
                         vendorData?.transactions || 
                         vendorData?.entries ||
                         [];
              }
            } else {
              console.error('No valid vendor ledger endpoint found');
              entries = [];
            }
          }
          
          console.log('Final extracted entries:', entries);
          console.log('API_ENDPOINTS.VENDORS.BASE:', API_ENDPOINTS.VENDORS?.BASE);
          console.log('Selected vendor ID:', selectedOutstandingVendor);
          
          // Transform entries to ensure consistent structure
          if (Array.isArray(entries) && entries.length > 0) {
            entries = entries.map(entry => {
              // Handle different possible field names and vendor-specific structure
              let debitAmount = 0;
              let creditAmount = 0;
              
              // For vendor ledger, handle specific transaction types
              if (entry.type === 'PURCHASE') {
                debitAmount = entry.debit || entry.amount || 0;
              } else if (entry.type === 'VENDOR_PAYMENT') {
                creditAmount = entry.credit || entry.amount || 0;
              } else if (entry.type === 'OPENING_BALANCE') {
                debitAmount = entry.debit || 0;
                creditAmount = entry.credit || 0;
              } else {
                // Fallback to direct debit/credit values
                debitAmount = entry.debit || entry.debitAmount || 0;
                creditAmount = entry.credit || entry.creditAmount || 0;
              }
              
              return {
                date: entry.date || entry.transactionDate || entry.entryDate,
                debit: debitAmount,
                credit: creditAmount,
                balance: entry.balance || entry.runningBalance || entry.currentBalance || 0,
                type: entry.type || entry.transactionType || '',
                description: entry.description || entry.notes || entry.particulars || '',
                // Keep original entry for reference
                originalEntry: entry
              };
            });
            console.log('Transformed entries:', entries);
          }
          
          // Filter entries by date range if specified
          let filteredEntries = entries;
          if (dateRange.startDate || dateRange.endDate) {
            const startDate = dateRange.startDate ? new Date(dateRange.startDate) : null;
            const endDate = dateRange.endDate ? new Date(dateRange.endDate) : null;
            
            filteredEntries = entries.filter(entry => {
              let entryDate;
              
              // Handle different date formats
              if (Array.isArray(entry.date)) {
                // Format: [year, month, day] or [year, month, day, hour, minute, second, nanosecond]
                entryDate = new Date(entry.date[0], entry.date[1] - 1, entry.date[2]);
              } else {
                entryDate = new Date(entry.date);
              }
              
              // Skip invalid dates
              if (isNaN(entryDate.getTime())) return false;
              
              if (startDate && entryDate < startDate) return false;
              if (endDate && entryDate > endDate) return false;
              return true;
            });
          }

          console.log('Setting ledger data with filtered entries:', filteredEntries);
          console.log('Entity type:', selectedOutstandingBuyer ? 'buyer' : 'vendor');
          
          setLedgerData({
            entries: filteredEntries,
            entityId,
            entityType: selectedOutstandingBuyer ? 'buyer' : 'vendor'
          });
        } catch (error) {
          console.error('Failed to fetch ledger data:', error);
          setLedgerData({ entries: [], entityId: null, entityType: null });
        } finally {
          setLoadingLedger(false);
        }
      } else {
        setLedgerData(null);
      }
    };

    fetchLedgerData();
  }, [selectedOutstandingBuyer, selectedOutstandingVendor, dateRange.startDate, dateRange.endDate]);

  const reportTypes = [
    { value: 'overview', label: 'Business Overview' },
    { value: 'sales', label: 'Sales Report' },
    { value: 'purchases', label: 'Purchase Report' },
    { value: 'outstanding', label: 'Outstanding Reports' },
  ];

  const formatCurrency = amount => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      minimumFractionDigits: 0,
      maximumFractionDigits: 2,
    }).format(amount || 0);
  };

  const formatDate = dateString => {
    return new Date(dateString).toLocaleDateString();
  };

  // Format period labels based on granularity
  const formatPeriodLabel = (period) => {
    if (!period) return '';
    
    switch (granularity) {
      case 'daily':
        // Format: YYYY-MM-DD -> DD/MM
        if (period.match(/^\d{4}-\d{2}-\d{2}$/)) {
          const [year, month, day] = period.split('-');
          return `${day}/${month}`;
        }
        return period;
      case 'weekly':
        // Format: YYYY-WXX -> Week XX
        if (period.match(/^\d{4}-W\d{2}$/)) {
          const weekNum = period.split('-W')[1];
          return `W${weekNum}`;
        }
        return period;
      case 'yearly':
        // Format: YYYY -> YYYY
        return period;
      case 'monthly':
      default:
        // Format: YYYY-MM -> MMM YYYY
        if (period.match(/^\d{4}-\d{2}$/)) {
          const [year, month] = period.split('-');
          const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
          return `${monthNames[parseInt(month) - 1]} ${year}`;
        }
        return period;
    }
  };

  const handleExport = async (format) => {
    try {
      const toLocal = (dStr) => {
        const d = new Date(dStr);
        return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0,19);
      };
      const startDate = toLocal(dateRange.startDate);
      const endDate = toLocal(dateRange.endDate);
      
      const params = new URLSearchParams({
        reportType: selectedReport,
        startDate: startDate,
        endDate: endDate
      });

      const endpoint = format === 'excel' 
        ? API_ENDPOINTS.REPORTS.EXPORT.EXCEL 
        : API_ENDPOINTS.REPORTS.EXPORT.PDF;

      const resp = await httpClient.get(`${endpoint}?${params}`, { responseType: 'blob' });

      // If httpClient returns axios response.data directly, resp is the blob already
      const blob = resp instanceof Blob ? resp : new Blob([resp], {
        type: format === 'excel' 
          ? 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
          : 'application/pdf'
      });
      
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `${selectedReport}_report_${dateRange.startDate}_to_${dateRange.endDate}.${format === 'excel' ? 'xlsx' : 'pdf'}`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
      
    } catch (error) {
      console.error('Export failed:', error);
      alert('Export failed. Please try again.');
    }
  };

  // Enhanced Excel export with colored headers and proper formatting
  const csvDownload = (rows, filename, reportType = '') => {
    if (!Array.isArray(rows) || rows.length === 0) { 
      alert('No data to export'); 
      return; 
    }
    
    const headers = Object.keys(rows[0]);
    
    // Create HTML table with colors for Excel compatibility
    let htmlContent = `
      <html>
        <head>
          <meta charset="utf-8">
          <style>
            table { 
              border-collapse: collapse; 
              width: 100%; 
              font-family: Arial, sans-serif; 
              font-size: 12px;
            }
            th { 
              background-color: ${reportType === 'sales' ? '#4CAF50' : '#2196F3'}; 
              color: white; 
              padding: 10px 8px; 
              text-align: left; 
              border: 1px solid #ddd;
              font-weight: bold;
              font-size: 13px;
            }
            td { 
              padding: 8px; 
              border: 1px solid #ddd; 
              text-align: left;
              vertical-align: top;
            }
            tr:nth-child(even) { background-color: #f9f9f9; }
            tr:hover { background-color: #f5f5f5; }
            .amount { 
              text-align: right; 
              font-weight: bold; 
              color: #2e7d32;
            }
            .date { 
              text-align: center; 
              font-weight: 500;
            }
            .status { 
              text-align: center; 
              font-weight: bold;
              text-transform: uppercase;
            }
            .header-title {
              color: ${reportType === 'sales' ? '#4CAF50' : '#2196F3'};
              font-size: 18px;
              font-weight: bold;
              margin-bottom: 15px;
              text-align: center;
            }
          </style>
        </head>
        <body>
          <div class="header-title">
            ${reportType.toUpperCase()} REPORT - ${new Date().toLocaleDateString('en-GB')}
          </div>
          <table>
            <thead>
              <tr>
    `;
    
    // Add colored headers
    headers.forEach(header => {
      htmlContent += `<th>${header}</th>`;
    });
    htmlContent += '</tr></thead><tbody>';
    
    // Add data rows with formatting
    rows.forEach(row => {
      htmlContent += '<tr>';
      headers.forEach(header => {
        const val = row[header] == null ? '' : String(row[header]);
        const isAmount = header.toLowerCase().includes('amount') || 
                        header.toLowerCase().includes('rate') || 
                        header.toLowerCase().includes('price') ||
                        header.toLowerCase().includes('weight');
        const isDate = header.toLowerCase().includes('date');
        const isStatus = header.toLowerCase().includes('status');
        
        let className = '';
        if (isAmount) className = 'amount';
        else if (isDate) className = 'date';
        else if (isStatus) className = 'status';
        
        htmlContent += `<td class="${className}">${val}</td>`;
      });
      htmlContent += '</tr>';
    });
    
    htmlContent += `
          </tbody>
        </table>
        <div style="margin-top: 20px; font-size: 11px; color: #666; text-align: center;">
          Generated on ${new Date().toLocaleString('en-GB')} | Total Records: ${rows.length}
        </div>
      </body>
    </html>`;
    
    // Create blob with HTML content for Excel
    const blob = new Blob([htmlContent], { 
      type: 'application/vnd.ms-excel;charset=utf-8;' 
    });
    
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    // Use .xls extension for Excel compatibility with colors
    a.download = filename.replace('.csv', '.xls');
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const toLocal = (dStr) => {
    const d = new Date(dStr);
    return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0,19);
  };



  const handleDownloadSales = async () => {
    try {
      const start = new Date(dateRange.startDate);
      const end = new Date(dateRange.endDate);
      
      // Fetch all required data
      const [wholesaleResp, retailResp, customersResp, vehiclesResp] = await Promise.all([
        httpClient.get(API_ENDPOINTS.SALES.BASE).catch(() => ({ data: [] })),
        httpClient.get(API_ENDPOINTS.RETAIL_SALES.BASE).catch(() => ({ data: [] })),
        customerApi.getAll().catch(() => ({ data: [] })),
        httpClient.get(API_ENDPOINTS.VEHICLES.BASE).catch(() => ({ data: [] }))
      ]);

      const wholesale = wholesaleResp?.data || wholesaleResp?.responseData || [];
      const retail = retailResp?.data || retailResp?.responseData || [];
      const customers = customersResp?.data || customersResp?.responseData || [];
      const vehicles = vehiclesResp?.data || vehiclesResp?.responseData || [];

      console.log('Fetched data:', { wholesale: wholesale.length, retail: retail.length, customers: customers.length, vehicles: vehicles.length });

      // Create lookup maps for names
      const customerMap = new Map();
      customers.forEach(c => {
        customerMap.set(String(c.id), c.name || c.customerName || `Customer ${c.id}`);
      });

      const vehicleMap = new Map();
      vehicles.forEach(v => {
        vehicleMap.set(String(v.id), v.vehicleNumber || v.number || `Vehicle ${v.id}`);
      });

      console.log('Created maps:', { customerMap: customerMap.size, vehicleMap: vehicleMap.size });

      const normalizeDate = (v) => {
        if (!v) return null;
        if (Array.isArray(v)) { 
          const [y,m,d,hh=0,mm=0,ss=0] = v; 
          if (y&&m&&d) return new Date(y,m-1,d,hh,mm,ss); 
          return null; 
        }
        const d = new Date(v); 
        return isNaN(d.getTime()) ? null : d;
      };

      // Filter sales by date range first
      const filteredWholesaleByDate = wholesale.filter(s => {
        const saleDate = normalizeDate(s.saleDate);
        return saleDate && saleDate >= start && saleDate <= end;
      });

      const filteredRetailByDate = retail.filter(s => {
        const saleDate = normalizeDate(s.saleDate);
        return saleDate && saleDate >= start && saleDate <= end;
      });

      // Filter by customer if selected
      let filteredWholesale = filteredWholesaleByDate;
      let filteredRetail = filteredRetailByDate;
      
      if (selectedCustomer) {
        filteredWholesale = filteredWholesaleByDate.filter(s => String(s.customerId || s.customer?.id || '') === String(selectedCustomer));
        filteredRetail = filteredRetailByDate.filter(s => String(s.customerId || s.customer?.id || '') === String(selectedCustomer));
      }

      // Filter by sale source
      if (selectedSaleSource === 'wholesale') {
        filteredRetail = [];
      } else if (selectedSaleSource === 'retail') {
        filteredWholesale = [];
      }

      console.log('Filtered sales:', { wholesale: filteredWholesale.length, retail: filteredRetail.length });

      if (filteredWholesale.length === 0 && filteredRetail.length === 0) { 
        alert('No sales found in selected date range and filters'); 
        return; 
      }

      // Get unique customer IDs from filtered sales
      const customerIds = [...new Set([
        ...filteredWholesale.map(s => s.customerId || s.customer?.id),
        ...filteredRetail.map(s => s.customerId || s.customer?.id)
      ].filter(Boolean))];
      
      console.log('Fetching ledger data for customers:', customerIds);

      // Fetch complete ledger data for each customer to get payment details
      const customerLedgerMap = new Map();
      await Promise.all(
        customerIds.map(async (customerId) => {
          try {
            const params = {
              startDate: `${dateRange.startDate}T00:00:00`,
              endDate: `${dateRange.endDate}T23:59:59`
            };
            const response = await httpClient.get(`/customers/${customerId}/ledger`, { params });
            const ledgerData = response?.responseData || response?.data || response;
            
            customerLedgerMap.set(String(customerId), ledgerData);
            
            console.log(`Customer ${customerId} ledger:`, {
              entries: ledgerData?.entries?.length || 0,
              openingBalance: ledgerData?.openingBalance || 0,
              closingBalance: ledgerData?.closingBalance || 0
            });
          } catch (error) {
            console.error(`Error fetching ledger for customer ${customerId}:`, error);
            customerLedgerMap.set(String(customerId), {
              openingBalance: 0,
              entries: [],
              closingBalance: 0
            });
          }
        })
      );

      // Build combined rows: sales and payments interleaved by date, grouped by customer
      const allRows = [];
      
      // Group sales by customer
      const salesByCustomer = new Map();
      
      filteredWholesale.forEach(s => {
        const customerId = String(s.customerId || s.customer?.id || '');
        if (!salesByCustomer.has(customerId)) {
          salesByCustomer.set(customerId, { wholesale: [], retail: [] });
        }
        salesByCustomer.get(customerId).wholesale.push(s);
      });
      
      filteredRetail.forEach(s => {
        const customerId = String(s.customerId || s.customer?.id || '');
        if (!salesByCustomer.has(customerId)) {
          salesByCustomer.set(customerId, { wholesale: [], retail: [] });
        }
        salesByCustomer.get(customerId).retail.push(s);
      });

      // Process each customer
      salesByCustomer.forEach((customerSales, customerId) => {
        const customerName = customerMap.get(customerId) || `Customer ${customerId}`;
        const ledgerData = customerLedgerMap.get(customerId) || { openingBalance: 0, entries: [], closingBalance: 0 };
        
        // Combine sales and ledger entries, sort by date
        const combinedEntries = [];
        
        // Add wholesale sales
        customerSales.wholesale.forEach(s => {
          const saleDate = normalizeDate(s.saleDate);
          const avgWeight = (s.quantity && s.totalWeight) ? (s.totalWeight / s.quantity).toFixed(2) : (s.avgWeightPerItem || 0);
          
          combinedEntries.push({
            date: saleDate,
            type: 'WHOLESALE_SALE',
            customerName,
            data: {
              'Date': saleDate ? saleDate.toLocaleDateString('en-GB') : '',
              'Customer Name': customerName,
              'Company Name': s.companyName || '',
              'Quantity': s.quantity || 0,
              'Weight': s.totalWeight || 0,
              'Avg Weight': avgWeight,
              'Rate': s.ratePerUnit || 0,
              'Amount': s.saleAmount || 0,
              'Received': '',
              'Balance': '',
              'Notes': s.notes || ''
            }
          });
        });
        
        // Add retail sales
        customerSales.retail.forEach(s => {
          const saleDate = normalizeDate(s.saleDate);
          
          combinedEntries.push({
            date: saleDate,
            type: 'RETAIL_SALE',
            customerName,
            data: {
              'Date': saleDate ? saleDate.toLocaleDateString('en-GB') : '',
              'Customer Name': customerName,
              'Quantity': s.quantity || 0,
              'Weight': s.totalWeight || 0,
              'Paper Rate': s.paperRate || 0,
              'Minus Rate': s.minusRate || 0,
              'Amount': s.amount || s.saleAmount || 0,
              'Paid/Received': '',
              'Balance': '',
              'LIF Rate': s.lifRate || 0,
              'LIF Amount': s.lifAmount || 0,
              'Profit': s.difference || s.profit || 0
            }
          });
        });
        
        // Add payment entries from ledger
        (ledgerData.entries || []).forEach(entry => {
          if (entry.type === 'CUSTOMER_PAYMENT' || entry.type === 'SALE_PAYMENT') {
            const entryDate = normalizeDate(entry.date);
            const paymentAmount = entry.credit || 0;
            const balance = entry.balance || 0;
            
            // Check if this customer has wholesale or retail sales to determine field names
            const hasWholesale = customerSales.wholesale.length > 0;
            const hasRetail = customerSales.retail.length > 0;
            
            if (hasWholesale && !hasRetail) {
              // Pure wholesale customer - use wholesale format
              combinedEntries.push({
                date: entryDate,
                type: 'PAYMENT',
                customerName,
                data: {
                  'Date': entryDate ? entryDate.toLocaleDateString('en-GB') : '',
                  'Customer Name': customerName,
                  'Company Name': '',
                  'Quantity': '',
                  'Weight': '',
                  'Avg Weight': '',
                  'Rate': '',
                  'Amount': '',
                  'Received': paymentAmount,
                  'Balance': balance,
                  'Notes': entry.description || entry.notes || ''
                }
              });
            } else {
              // Retail customer or mixed - use retail format
              combinedEntries.push({
                date: entryDate,
                type: 'PAYMENT',
                customerName,
                data: {
                  'Date': entryDate ? entryDate.toLocaleDateString('en-GB') : '',
                  'Customer Name': customerName,
                  'Quantity': '',
                  'Weight': '',
                  'Paper Rate': '',
                  'Minus Rate': '',
                  'Amount': '',
                  'Paid/Received': paymentAmount,
                  'Balance': balance,
                  'LIF Rate': '',
                  'LIF Amount': '',
                  'Profit': ''
                }
              });
            }
          }
        });
        
        // Sort by date, with payments before sales on the same date
        combinedEntries.sort((a, b) => {
          if (!a.date) return 1;
          if (!b.date) return -1;
          const dateCompare = a.date - b.date;
          if (dateCompare !== 0) return dateCompare;
          // Same date: payments first, then sales
          if (a.type === 'PAYMENT' && (b.type === 'WHOLESALE_SALE' || b.type === 'RETAIL_SALE')) return -1;
          if ((a.type === 'WHOLESALE_SALE' || a.type === 'RETAIL_SALE') && b.type === 'PAYMENT') return 1;
          return 0;
        });
        
        // Add opening balance entry at the top for this customer
        if (combinedEntries.length > 0) {
          const hasWholesale = customerSales.wholesale.length > 0;
          const hasRetail = customerSales.retail.length > 0;
          
          let openingBalanceEntry;
          if (hasWholesale && !hasRetail) {
            // Pure wholesale customer - use wholesale format
            openingBalanceEntry = {
              'Date': '',
              'Customer Name': customerName,
              'Company Name': '',
              'Quantity': '',
              'Weight': '',
              'Avg Weight': '',
              'Rate': '',
              'Amount': '',
              'Received': '',
              'Balance': ledgerData.openingBalance || 0,
              'Notes': 'Opening Balance'
            };
          } else {
            // Retail customer or mixed - use retail format
            openingBalanceEntry = {
              'Date': '',
              'Customer Name': customerName,
              'Quantity': '',
              'Weight': '',
              'Paper Rate': '',
              'Minus Rate': '',
              'Amount': '',
              'Paid/Received': '',
              'Balance': ledgerData.openingBalance || 0,
              'LIF Rate': '',
              'LIF Amount': '',
              'Profit': ''
            };
          }
          allRows.push(openingBalanceEntry);
        }
        
        // Calculate running balance for this customer
        let runningBalance = ledgerData.openingBalance || 0;
        combinedEntries.forEach(entry => {
          if (entry.type === 'WHOLESALE_SALE' || entry.type === 'RETAIL_SALE') {
            runningBalance += (entry.data['Amount'] || 0);
            entry.data['Balance'] = runningBalance;
          } else if (entry.type === 'PAYMENT') {
            // Use the correct field name based on the format (wholesale uses 'Received', retail uses 'Paid/Received')
            const paymentAmount = entry.data['Received'] || entry.data['Paid/Received'] || 0;
            runningBalance -= paymentAmount;
            entry.data['Balance'] = runningBalance;
          }
        });
        
        // Add all entries to final rows
        combinedEntries.forEach(entry => {
          allRows.push(entry.data);
        });
      });

      if (allRows.length === 0) { 
        alert('No data found in selected date range'); 
        return; 
      }

      // Check if this is a retail sales report
      let isRetailReport = selectedSaleSource === 'retail' || allRows.some(row => row['LIF Rate'] !== undefined);
      
      // Check buyer type filter to determine export format
      if (selectedBuyerType === 'RETAILER') {
        isRetailReport = true;
      } else if (selectedBuyerType === 'WHOLESALER') {
        isRetailReport = false;
      } else if (selectedCustomer) {
        // When a specific customer is selected, check their buyer type to determine export format
        const selectedBuyer = buyers.find(buyer => String(buyer.id) === String(selectedCustomer));
        if (selectedBuyer) {
          const buyerType = selectedBuyer.buyerType || selectedBuyer.type;
          // Override retail report detection based on buyer type
          if (buyerType === 'RETAILER') {
            isRetailReport = true;
          } else if (buyerType === 'WHOLESALER') {
            isRetailReport = false;
          }
        }
      }
      
      if (isRetailReport) {
        // Calculate totals for retail sales (exclude opening balance rows)
        const dataRows = allRows.filter(row => row['Date'] !== '' || row.Amount);
        const saleRows = dataRows.filter(row => row.Amount && row.Amount !== '');
        const paymentRows = dataRows.filter(row => row['Paid/Received'] && row['Paid/Received'] !== '');
        
        const totalQuantity = saleRows.reduce((sum, row) => sum + (Number(row.Quantity) || 0), 0);
        const totalWeight = saleRows.reduce((sum, row) => sum + (Number(row.Weight) || 0), 0);
        const totalAmount = saleRows.reduce((sum, row) => sum + (Number(row.Amount) || 0), 0);
        const totalReceived = paymentRows.reduce((sum, row) => sum + (Number(row['Paid/Received']) || 0), 0);
        const totalLIFAmount = saleRows.reduce((sum, row) => sum + (Number(row['LIF Amount']) || 0), 0);
        const totalProfit = saleRows.reduce((sum, row) => sum + (Number(row.Profit) || 0), 0);
        const finalBalance = allRows.length > 0 ? (Number(allRows[allRows.length - 1].Balance) || 0) : 0;

        // Add totals row for retail
        const totalsRow = {
          'Date': '',
          'Customer Name': 'TOTAL',
          'Quantity': totalQuantity,
          'Weight': totalWeight.toFixed(2),
          'Paper Rate': '',
          'Minus Rate': '',
          'Amount': totalAmount.toFixed(2),
          'Paid/Received': totalReceived.toFixed(2),
          'Balance': finalBalance.toFixed(2),
          'LIF Rate': '',
          'LIF Amount': totalLIFAmount.toFixed(2),
          'Profit': totalProfit.toFixed(2)
        };
        allRows.push(totalsRow);

        // Use retail-specific Excel download
        const customerLabel = selectedCustomer ? `_customer_${selectedCustomer}` : '';
        const filename = `retail_sales_report${customerLabel}_${dateRange.startDate}_to_${dateRange.endDate}`;
        
        downloadProfessionalRetailSalesExcel(allRows, filename);
        return;
      }

      // For wholesale sales, use existing logic
      const dataRows = allRows.filter(row => row.Notes !== 'Opening Balance');
      const saleRows = dataRows.filter(row => row.Amount && row.Amount !== '');
      const paymentRows = dataRows.filter(row => row.Received && row.Received !== '');
      
      const totalQuantity = saleRows.reduce((sum, row) => sum + (Number(row.Quantity) || 0), 0);
      const totalWeight = saleRows.reduce((sum, row) => sum + (Number(row.Weight) || 0), 0);
      const totalAmount = saleRows.reduce((sum, row) => sum + (Number(row.Amount) || 0), 0);
      const totalReceived = paymentRows.reduce((sum, row) => sum + (Number(row.Received) || 0), 0);
      const finalBalance = allRows.length > 0 ? (Number(allRows[allRows.length - 1].Balance) || 0) : 0;

      // Add totals row for wholesale
      const totalsRow = {
        'Date': '',
        'Customer Name': 'TOTAL',
        'Company Name': '',
        'Quantity': totalQuantity,
        'Weight': totalWeight.toFixed(2),
        'Avg Weight': '',
        'Rate': '',
        'Amount': totalAmount.toFixed(2),
        'Received': totalReceived.toFixed(2),
        'Balance': finalBalance.toFixed(2),
        'Notes': 'Total Summary'
      };
      allRows.push(totalsRow);

      // Use enhanced Excel download with professional formatting
      const customerLabel = selectedCustomer ? `_customer_${selectedCustomer}` : '';
      const sourceLabel = selectedSaleSource !== 'all' ? `_${selectedSaleSource}` : '';
      const filename = `sales_report${sourceLabel}${customerLabel}_${dateRange.startDate}_to_${dateRange.endDate}`;
      
      downloadProfessionalSalesExcel(allRows, filename);
      
    } catch (e) {
      console.error('Sales download error:', e);
      alert('Failed to download sales report. Please try again.');
    }
  };

  // Handle PDF download for retail sales reports (customer-shareable version)
  const handleDownloadSalesPDF = async () => {
    try {
      const start = new Date(dateRange.startDate);
      const end = new Date(dateRange.endDate);
      
      // Check if this is a retail sales report
      if (selectedSaleSource !== 'retail' && selectedSaleSource !== 'all') {
        alert('PDF download is only available for retail sales reports');
        return;
      }
      
      // Fetch all required data (same as Excel download)
      const [retailResp, customersResp, vehiclesResp] = await Promise.all([
        httpClient.get(API_ENDPOINTS.RETAIL_SALES.BASE).catch(() => ({ data: [] })),
        customerApi.getAll().catch(() => ({ data: [] })),
        httpClient.get(API_ENDPOINTS.VEHICLES.BASE).catch(() => ({ data: [] }))
      ]);

      const retail = retailResp?.data || retailResp?.responseData || [];
      const customers = customersResp?.data || customersResp?.responseData || [];
      const vehicles = vehiclesResp?.data || vehiclesResp?.responseData || [];

      // Create lookup maps
      const customerMap = new Map();
      customers.forEach(c => {
        customerMap.set(String(c.id), c.name || c.customerName || `Customer ${c.id}`);
      });

      const vehicleMap = new Map();
      vehicles.forEach(v => {
        vehicleMap.set(String(v.id), v.vehicleNumber || v.number || `Vehicle ${v.id}`);
      });

      const normalizeDate = (v) => {
        if (!v) return null;
        if (Array.isArray(v)) { 
          const [y,m,d,hh=0,mm=0,ss=0] = v; 
          if (y&&m&&d) return new Date(y,m-1,d,hh,mm,ss); 
          return null; 
        }
        const d = new Date(v); 
        return isNaN(d.getTime()) ? null : d;
      };

      // Filter retail sales by date range
      let filteredRetail = retail.filter(s => {
        const saleDate = normalizeDate(s.saleDate);
        return saleDate && saleDate >= start && saleDate <= end;
      });

      // Filter by customer if selected
      if (selectedCustomer) {
        filteredRetail = filteredRetail.filter(s => String(s.customerId) === String(selectedCustomer));
      }

      if (filteredRetail.length === 0) {
        alert('No retail sales data found for the selected criteria');
        return;
      }

      // Get customer ledger data for payments and opening balance (same logic as Excel)
      const combinedEntries = [];
      const customerLedgerMap = new Map();

      // Process each customer to get their ledger data
      const uniqueCustomerIds = [...new Set(filteredRetail.map(s => s.customerId))];
      
      for (const customerId of uniqueCustomerIds) {
        try {
          const response = await httpClient.get(`/customers/${customerId}/ledger`, {
            params: {
              startDate: `${dateRange.startDate}T00:00:00`,
              endDate: `${dateRange.endDate}T23:59:59`
            }
          });
          
          const ledgerData = response?.responseData || response?.data || {};
          customerLedgerMap.set(customerId, ledgerData);
          
          const customerName = customerMap.get(String(customerId)) || 'Unknown';
          
          // Add opening balance entry
          if (ledgerData.openingBalance && ledgerData.openingBalance !== 0) {
            combinedEntries.push({
              date: start,
              type: 'OPENING',
              customerName,
              data: {
                'Date': start.toLocaleDateString('en-GB'),
                'Customer Name': customerName,
                'Quantity': '',
                'Weight': '',
                'Paper Rate': '',
                'Minus Rate': '',
                'Amount': '',
                'Paid/Received': '',
                'Balance': ledgerData.openingBalance
              }
            });
          }
          
          // Add payment entries from ledger
          if (ledgerData.entries && Array.isArray(ledgerData.entries)) {
            ledgerData.entries.forEach(entry => {
              if (entry.type === 'CUSTOMER_PAYMENT' || entry.type === 'SALE_PAYMENT') {
                const entryDate = normalizeDate(entry.date);
                if (entryDate && entryDate >= start && entryDate <= end) {
                  const paymentAmount = Number(entry.credit || 0);
                  const balance = Number(entry.balance || 0);
                  
                  combinedEntries.push({
                    date: entryDate,
                    type: 'PAYMENT',
                    customerName,
                    data: {
                      'Date': entryDate.toLocaleDateString('en-GB'),
                      'Customer Name': customerName,
                      'Quantity': '',
                      'Weight': '',
                      'Paper Rate': '',
                      'Minus Rate': '',
                      'Amount': '',
                      'Paid/Received': paymentAmount,
                      'Balance': balance
                    }
                  });
                }
              }
            });
          }
        } catch (error) {
          console.error(`Error fetching ledger for customer ${customerId}:`, error);
        }
      }

      // Add retail sales entries
      filteredRetail.forEach(sale => {
        const saleDate = normalizeDate(sale.saleDate);
        const customerName = customerMap.get(String(sale.customerId)) || 'Unknown';
        
        combinedEntries.push({
          date: saleDate,
          type: 'SALE',
          customerName,
          data: {
            'Date': saleDate ? saleDate.toLocaleDateString('en-GB') : '',
            'Customer Name': customerName,
            'Quantity': sale.quantity || 0,
            'Weight': sale.totalWeight || 0,
            'Paper Rate': sale.paperRate || 0,
            'Minus Rate': sale.minusRate || 0,
            'Amount': sale.amount || sale.saleAmount || 0,
            'Paid/Received': '',
            'Balance': '' // Will be calculated
          }
        });
      });

      // Sort all entries by date, with payments before sales on the same date
      combinedEntries.sort((a, b) => {
        if (!a.date) return 1;
        if (!b.date) return -1;
        const dateCompare = a.date - b.date;
        if (dateCompare !== 0) return dateCompare;
        
        // Same date: payments first, then sales
        if (a.type === 'PAYMENT' && b.type !== 'PAYMENT') return -1;
        if (a.type !== 'PAYMENT' && b.type === 'PAYMENT') return 1;
        return 0;
      });

      // Calculate running balances
      let runningBalance = 0;
      const allRows = [];
      
      combinedEntries.forEach(entry => {
        const data = { ...entry.data };
        
        if (entry.type === 'OPENING') {
          runningBalance = Number(data.Balance || 0);
          data.Balance = runningBalance;
        } else if (entry.type === 'SALE') {
          runningBalance += Number(data.Amount || 0);
          data.Balance = runningBalance;
        } else if (entry.type === 'PAYMENT') {
          runningBalance -= Number(data['Paid/Received'] || 0);
          data.Balance = runningBalance;
        }
        
        allRows.push(data);
      });

      // Add totals row (same as Excel)
      const saleRows = allRows.filter(row => row.Amount && row.Amount !== '');
      const paymentRows = allRows.filter(row => row['Paid/Received'] && row['Paid/Received'] !== '');
      
      const totalQuantity = saleRows.reduce((sum, row) => sum + (Number(row.Quantity) || 0), 0);
      const totalWeight = saleRows.reduce((sum, row) => sum + (Number(row.Weight) || 0), 0);
      const totalAmount = saleRows.reduce((sum, row) => sum + (Number(row.Amount) || 0), 0);
      const totalReceived = paymentRows.reduce((sum, row) => sum + (Number(row['Paid/Received']) || 0), 0);
      const finalBalance = runningBalance;

      const totalsRow = {
        'Date': 'TOTAL',
        'Customer Name': '',
        'Quantity': totalQuantity,
        'Weight': totalWeight.toFixed(2),
        'Paper Rate': '',
        'Minus Rate': '',
        'Amount': totalAmount.toFixed(2),
        'Paid/Received': totalReceived.toFixed(2),
        'Balance': finalBalance.toFixed(2)
      };
      
      allRows.push(totalsRow);

      // Generate PDF with the processed data
      const customerLabel = selectedCustomer ? `_customer_${selectedCustomer}` : '';
      const filename = `retail_sales_report${customerLabel}_${dateRange.startDate}_to_${dateRange.endDate}`;
      
      downloadRetailSalesPDF(allRows, filename);
      
    } catch (e) {
      console.error('PDF download error:', e);
      alert('Failed to download PDF report. Please try again.');
    }
  };

  // Professional Excel download for retail sales reports with two sections
  const downloadProfessionalRetailSalesExcel = (rows, filename) => {
    if (!Array.isArray(rows) || rows.length === 0) { 
      alert('No data to export'); 
      return; 
    }
    
    // Check if a specific customer is selected
    const isSpecificCustomer = selectedCustomer && selectedCustomer !== '';
    const customerName = isSpecificCustomer ? 
      (buyers.find(b => String(b.id) === String(selectedCustomer))?.name || 'Selected Customer') : '';
    
    // Adjust headers based on whether specific customer is selected
    const leftHeaders = isSpecificCustomer ? 
      ['Date', 'Quantity', 'Weight', 'Paper Rate', 'Minus Rate', 'Amount', 'Paid/Received', 'Balance'] :
      ['Date', 'Customer Name', 'Quantity', 'Weight', 'Paper Rate', 'Minus Rate', 'Amount', 'Paid/Received', 'Balance'];
    const rightHeaders = ['LIF Rate', 'LIF Amount', 'Profit'];
    const allHeaders = [...leftHeaders, ...rightHeaders];
    
    // Calculate totals for the totals row
    const dataRows = rows.filter(row => !row['Customer Name'] || (row['Customer Name'] !== 'TOTAL' && row.Amount));
    const saleRows = dataRows.filter(row => row.Amount && row.Amount !== '');
    const paymentRows = dataRows.filter(row => row['Paid/Received'] && row['Paid/Received'] !== '');
    
    const totalQuantity = saleRows.reduce((sum, row) => sum + (Number(row.Quantity) || 0), 0);
    const totalWeight = saleRows.reduce((sum, row) => sum + (Number(row.Weight) || 0), 0);
    const totalAmount = saleRows.reduce((sum, row) => sum + (Number(row.Amount) || 0), 0);
    const totalReceived = paymentRows.reduce((sum, row) => sum + (Number(row['Paid/Received']) || 0), 0);
    const totalLIFAmount = saleRows.reduce((sum, row) => sum + (Number(row['LIF Amount']) || 0), 0);
    const totalProfit = saleRows.reduce((sum, row) => sum + (Number(row.Profit) || 0), 0);
    const finalBalance = rows.length > 0 ? (Number(rows[rows.length - 1].Balance) || 0) : 0;
    
    // Create professional HTML table with two distinct sections
    let htmlContent = `
      <html>
        <head>
          <meta charset="utf-8">
          <style>
            body { 
              font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; 
              margin: 20px;
              background-color: #ffffff;
            }
            .report-container {
              background-color: #ffffff;
              padding: 30px;
              border-radius: 8px;
              box-shadow: 0 2px 10px rgba(0,0,0,0.1);
            }
            .report-title {
              color: #601e00;
              font-size: 26px;
              font-weight: bold;
              text-align: center;
              margin-bottom: 10px;
              text-transform: uppercase;
              letter-spacing: 1px;
            }
            .report-subtitle {
              color: #601e00;
              font-size: 16px;
              text-align: center;
              margin-bottom: 25px;
              font-weight: 500;
            }
            .section-note {
              color: #601e00;
              font-size: 14px;
              text-align: center;
              margin-bottom: 15px;
              font-style: italic;
            }
            table { 
              border-collapse: collapse; 
              width: 100%; 
              font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; 
              font-size: 14px;
              margin-top: 20px;
            }
            th { 
              padding: 16px 12px; 
              text-align: center; 
              border: 2px solid #601e00;
              font-weight: bold;
              font-size: 15px;
              text-transform: uppercase;
              letter-spacing: 0.5px;
            }
            .customer-section th {
              background-color: #fdbd0a;
              color: #601e00;
              font-weight: bold;
              text-align: center !important;
            }
            .internal-section th {
              background-color: #601e00;
              color: #fdbd0a;
              border-left: 8px solid #000000 !important;
              text-align: center !important;
            }
            .balance-column {
              border-right: 4px solid #601e00 !important;
              font-weight: bold !important;
            }
            .left-section-data {
              font-weight: bold !important;
            }
            td { 
              padding: 14px 12px; 
              border: 1px solid #601e00; 
              text-align: left;
              vertical-align: middle;
              font-size: 14px;
              color: #000000;
            }
            .internal-section-cell {
              border-left: 8px solid #000000 !important;
              background-color: #fffbf0;
            }
            tr:nth-child(even) { background-color: #fffbf0; }
            tr:nth-child(even) .internal-section-cell { background-color: #ffffff; }
            tr:hover { background-color: #fff8e1; }
            tr:hover .internal-section-cell { background-color: #fff3cd; }
            .amount { 
              text-align: right; 
              font-weight: bold; 
              color: #601e00;
              font-family: 'Courier New', monospace;
            }
            .date { 
              text-align: center; 
              font-weight: 500;
              color: #601e00;
            }
            .customer-name { 
              font-weight: 600;
              color: #601e00;
            }
            .opening-balance {
              background-color: #fff3cd !important;
              font-weight: bold;
              color: #601e00;
              border: 2px solid #fdbd0a !important;
            }
            .opening-balance .internal-section-cell {
              background-color: #fff3cd !important;
              border-left: 8px solid #000000 !important;
            }
            .totals-row {
              background-color: #601e00 !important;
              color: #fdbd0a !important;
              font-weight: bold !important;
              font-size: 15px !important;
            }
            .totals-row td {
              border: 2px solid #fdbd0a !important;
              text-align: center !important;
              padding: 16px 12px !important;
              color: #fdbd0a !important;
            }
            .totals-row .internal-section-cell {
              background-color: #601e00 !important;
              border-left: 8px solid #000000 !important;
              color: #fdbd0a !important;
            }
            .footer {
              margin-top: 25px;
              font-size: 13px;
              color: #601e00;
              text-align: center;
              border-top: 2px solid #fdbd0a;
              padding-top: 15px;
              font-weight: 500;
            }
          </style>
        </head>
        <body>
          <div class="report-container">
            <div class="report-title" style="font-size: 28px;">Retail Sales Report</div>
            <div class="report-subtitle" style="font-size: 18px;">Period: ${dateRange.startDate} to ${dateRange.endDate}</div>
            <div class="section-note" style="font-size: 16px;">Left Section: Customer Shareable | Right Section: Internal Use Only</div>
            <table>
              <thead>
                ${isSpecificCustomer ? `<tr><th colspan="${leftHeaders.length}" class="customer-section" style="font-size: 20px; padding: 20px 14px; background-color: #fdbd0a; font-weight: bold; text-align: center !important; vertical-align: middle;">${customerName}</th><th colspan="${rightHeaders.length}" class="internal-section" style="font-size: 20px; padding: 20px 14px; text-align: center !important; vertical-align: middle;">Profit</th></tr>` : ''}
                <tr>
    `;
    
    // Add headers with section styling
    leftHeaders.forEach(header => {
      const balanceClass = header === 'Balance' ? ' balance-column' : '';
      htmlContent += `<th class="customer-section${balanceClass}" style="font-size: 17px; padding: 18px 14px; background-color: #fdbd0a; font-weight: bold;">${header}</th>`;
    });
    rightHeaders.forEach(header => {
      htmlContent += `<th class="internal-section" style="font-size: 17px; padding: 18px 14px;">${header}</th>`;
    });
    htmlContent += '</tr></thead><tbody>';
    
    // Add data rows with special formatting
    rows.forEach((row, index) => {
      const isOpeningBalance = row['Customer Name'] && !row.Amount && !row['Paid/Received'];
      const isTotalsRow = row['Customer Name'] === 'TOTAL';
      
      let rowClass = '';
      if (isOpeningBalance) rowClass = 'opening-balance';
      else if (isTotalsRow) rowClass = 'totals-row';
      
      htmlContent += `<tr class="${rowClass}">`;
      
      allHeaders.forEach((header, headerIndex) => {
        let val = row[header] == null ? '' : String(row[header]);
        
        // Override values for totals row to show actual totals
        if (isTotalsRow) {
          switch (header) {
            case 'Quantity':
              val = totalQuantity.toString();
              break;
            case 'Weight':
              val = totalWeight.toFixed(2);
              break;
            case 'Amount':
              val = totalAmount.toFixed(2);
              break;
            case 'Paid/Received':
              val = totalReceived.toFixed(2);
              break;
            case 'Balance':
              val = finalBalance.toFixed(2);
              break;
            case 'LIF Amount':
              val = totalLIFAmount.toFixed(2);
              break;
            case 'Profit':
              val = totalProfit.toFixed(2);
              break;
          }
        }
        
        const isAmount = ['Weight', 'Paper Rate', 'Minus Rate', 'Amount', 'Paid/Received', 'Balance', 'LIF Rate', 'LIF Amount', 'Profit'].includes(header);
        const isDate = header === 'Date';
        const isCustomer = header === 'Customer Name';
        const isInternalSection = rightHeaders.includes(header);
        
        let className = '';
        let displayVal = val;
        
        if (isInternalSection) {
          className = 'internal-section-cell';
          if (isAmount && val !== '' && !isNaN(val)) {
            className += ' amount';
            displayVal = parseFloat(val).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
          }
        } else {
          // Left section - make all data bold
          className = 'left-section-data';
          if (header === 'Balance') {
            className += ' balance-column';
          }
          if (isAmount && val !== '' && !isNaN(val)) {
            className += ' amount';
            displayVal = parseFloat(val).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
          } else if (isDate) {
            className += ' date';
          } else if (isCustomer) {
            className += ' customer-name';
          }
        }
        
        htmlContent += `<td class="${className}" style="font-size: 16px; padding: 16px 14px; font-weight: bold;">${displayVal}</td>`;
      });
      htmlContent += '</tr>';
    });
    
    htmlContent += `
            </tbody>
          </table>
          <div class="footer">
            <strong>Generated on:</strong> ${new Date().toLocaleString('en-IN')} | 
            <strong>Total Records:</strong> ${rows.length} | 
            <strong>Report Type:</strong> Retail Sales Analysis
          </div>
        </div>
      </body>
    </html>`;
    
    // Create blob and download
    const blob = new Blob([htmlContent], { 
      type: 'application/vnd.ms-excel;charset=utf-8;' 
    });
    
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `${filename}.xls`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(link.href);
  };

  // PDF download for retail sales reports (customer-shareable version without profit section)
  const downloadRetailSalesPDF = (rows, filename) => {
    if (!Array.isArray(rows) || rows.length === 0) { 
      alert('No data to export'); 
      return; 
    }
    
    try {
      const doc = new jsPDF();
      
      // Check if a specific customer is selected
      const isSpecificCustomer = selectedCustomer && selectedCustomer !== '';
      const customerName = isSpecificCustomer ? 
        (buyers.find(b => String(b.id) === String(selectedCustomer))?.name || 'Selected Customer') : '';
      
      // Customer-shareable headers (excluding profit section)
      const headers = isSpecificCustomer ? 
        ['Date', 'Quantity', 'Weight', 'Paper Rate', 'Minus Rate', 'Amount', 'Paid/Received', 'Balance'] :
        ['Date', 'Customer Name', 'Quantity', 'Weight', 'Paper Rate', 'Minus Rate', 'Amount', 'Paid/Received', 'Balance'];
      
      // Title and header
      doc.setFontSize(20);
      doc.setTextColor(40, 40, 40);
      doc.text('Retail Sales Report', 14, 22);
      
      doc.setFontSize(12);
      doc.setTextColor(100, 100, 100);
      doc.text(`Period: ${dateRange.startDate} to ${dateRange.endDate}`, 14, 32);
      
      if (isSpecificCustomer) {
        doc.setFontSize(14);
        doc.setTextColor(40, 40, 40);
        doc.text(`Customer: ${customerName}`, 14, 42);
      }
      
      // Prepare data for table (use the data as-is, including opening balance and payment entries)
      const tableData = rows.map((row, index) => {
        const rowData = [];
        const isTotalsRow = row.Date === 'TOTAL' || row['Customer Name'] === 'TOTAL';
        const isOpeningBalance = row['Customer Name'] && !row.Amount && !row['Paid/Received'] && row.Balance;
        
        headers.forEach(header => {
          let value = row[header];
          
          // Handle empty values
          if (value == null || value === '') {
            rowData.push('');
          } else if (typeof value === 'number') {
            // Format numbers appropriately
            if (header.includes('Rate') || header === 'Amount' || header === 'Paid/Received' || header === 'Balance') {
              rowData.push(value.toFixed(2));
            } else {
              rowData.push(value.toString());
            }
          } else {
            rowData.push(value.toString());
          }
        });
        return rowData;
      });
      
      // Generate table
      doc.autoTable({
        head: [headers],
        body: tableData,
        startY: isSpecificCustomer ? 50 : 40,
        styles: {
          fontSize: 8,
          cellPadding: 3,
        },
        headStyles: {
          fillColor: [253, 189, 10], // Yellow brand color
          textColor: [96, 30, 0], // Dark brown text
          fontStyle: 'bold',
        },
        alternateRowStyles: {
          fillColor: [245, 245, 245],
        },
        columnStyles: {
          // Right-align numeric columns
          [headers.indexOf('Quantity')]: { halign: 'right' },
          [headers.indexOf('Weight')]: { halign: 'right' },
          [headers.indexOf('Paper Rate')]: { halign: 'right' },
          [headers.indexOf('Minus Rate')]: { halign: 'right' },
          [headers.indexOf('Amount')]: { halign: 'right' },
          [headers.indexOf('Paid/Received')]: { halign: 'right' },
          [headers.indexOf('Balance')]: { halign: 'right' },
        },
        didParseCell: function(data) {
          const rowData = tableData[data.row.index];
          const isTotalsRow = rowData && (rowData[0] === 'TOTAL');
          const isOpeningBalance = rowData && rowData[headers.indexOf('Customer Name')] && 
                                   !rowData[headers.indexOf('Amount')] && 
                                   !rowData[headers.indexOf('Paid/Received')] && 
                                   rowData[headers.indexOf('Balance')];
          
          // Style the totals row
          if (isTotalsRow) {
            data.cell.styles.fillColor = [253, 189, 10];
            data.cell.styles.textColor = [96, 30, 0];
            data.cell.styles.fontStyle = 'bold';
          }
          
          // Style opening balance rows
          if (isOpeningBalance) {
            data.cell.styles.fillColor = [240, 240, 240];
            data.cell.styles.fontStyle = 'italic';
          }
        },
        margin: { top: 10, right: 14, bottom: 10, left: 14 },
      });
      
      // Add footer
      const pageCount = doc.internal.getNumberOfPages();
      for (let i = 1; i <= pageCount; i++) {
        doc.setPage(i);
        doc.setFontSize(8);
        doc.setTextColor(100, 100, 100);
        doc.text(
          `Generated on: ${new Date().toLocaleString('en-IN')} | Page ${i} of ${pageCount}`,
          14,
          doc.internal.pageSize.height - 10
        );
      }
      
      // Save the PDF
      doc.save(`${filename}.pdf`);
      
    } catch (error) {
      console.error('Error generating PDF:', error);
      alert('Failed to generate PDF. Please try again.');
    }
  };

  // Professional Excel download for sales reports
  const downloadProfessionalSalesExcel = (rows, filename) => {
    if (!Array.isArray(rows) || rows.length === 0) { 
      alert('No data to export'); 
      return; 
    }
    
    // Check if a specific customer is selected
    const isSpecificCustomer = selectedCustomer && selectedCustomer !== '';
    const customerName = isSpecificCustomer ? 
      (buyers.find(b => String(b.id) === String(selectedCustomer))?.name || 'Selected Customer') : '';
    
    // Adjust headers based on whether specific customer is selected
    const headers = isSpecificCustomer ? 
      ['Date', 'Company Name', 'Quantity', 'Weight', 'Avg Weight', 'Rate', 'Amount', 'Received', 'Balance', 'Notes'] :
      ['Date', 'Customer Name', 'Company Name', 'Quantity', 'Weight', 'Avg Weight', 'Rate', 'Amount', 'Received', 'Balance', 'Notes'];
    
    // Calculate totals for the totals row
    const dataRows = rows.filter(row => row.Notes !== 'Opening Balance' && row.Notes !== 'Total Summary');
    const saleRows = dataRows.filter(row => row.Amount && row.Amount !== '');
    const paymentRows = dataRows.filter(row => row.Received && row.Received !== '');
    
    const totalQuantity = saleRows.reduce((sum, row) => sum + (Number(row.Quantity) || 0), 0);
    const totalWeight = saleRows.reduce((sum, row) => sum + (Number(row.Weight) || 0), 0);
    const totalAmount = saleRows.reduce((sum, row) => sum + (Number(row.Amount) || 0), 0);
    const totalReceived = paymentRows.reduce((sum, row) => sum + (Number(row.Received) || 0), 0);
    const finalBalance = rows.length > 0 ? (Number(rows[rows.length - 1].Balance) || 0) : 0;
    
    // Create professional HTML table with brand colors
    let htmlContent = `
      <html>
        <head>
          <meta charset="utf-8">
          <style>
            body { 
              font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; 
              margin: 20px;
              background-color: #ffffff;
            }
            .report-container {
              background-color: #ffffff;
              padding: 30px;
              border-radius: 8px;
              box-shadow: 0 2px 10px rgba(0,0,0,0.1);
            }
            .report-title {
              color: #601e00;
              font-size: 26px;
              font-weight: bold;
              text-align: center;
              margin-bottom: 10px;
              text-transform: uppercase;
              letter-spacing: 1px;
            }
            .report-subtitle {
              color: #601e00;
              font-size: 16px;
              text-align: center;
              margin-bottom: 25px;
              font-weight: 500;
            }
            table { 
              border-collapse: collapse; 
              width: 100%; 
              font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; 
              font-size: 16px;
              margin-top: 20px;
            }
            th { 
              background-color: #fdbd0a;
              color: #601e00; 
              padding: 18px 14px; 
              text-align: center; 
              border: 2px solid #601e00;
              font-weight: bold;
              font-size: 17px;
              text-transform: uppercase;
              letter-spacing: 0.5px;
            }
            .customer-header-row th {
              background-color: #fdbd0a;
              color: #601e00;
              font-weight: bold;
              text-align: center !important;
              font-size: 20px;
              padding: 20px 14px;
            }
            td { 
              padding: 16px 14px; 
              border: 1px solid #601e00; 
              text-align: left;
              vertical-align: middle;
              font-size: 16px;
              color: #000000;
              font-weight: bold;
            }
            tr:nth-child(even) { background-color: #fffbf0; }
            tr:hover { background-color: #fff8e1; }
            .amount { 
              text-align: right; 
              font-weight: bold; 
              color: #601e00;
              font-family: 'Courier New', monospace;
            }
            .date { 
              text-align: center; 
              font-weight: 500;
              color: #601e00;
            }
            .customer-name { 
              font-weight: 600;
              color: #601e00;
            }
            .opening-balance {
              background-color: #fff3cd !important;
              font-weight: bold;
              color: #601e00;
              border: 2px solid #fdbd0a !important;
            }
            .totals-row {
              background-color: #601e00 !important;
              color: #fdbd0a !important;
              font-weight: bold !important;
              font-size: 15px !important;
            }
            .totals-row td {
              border: 2px solid #fdbd0a !important;
              text-align: center !important;
              padding: 16px 12px !important;
              color: #fdbd0a !important;
            }
            .footer {
              margin-top: 25px;
              font-size: 13px;
              color: #601e00;
              text-align: center;
              border-top: 2px solid #fdbd0a;
              padding-top: 15px;
              font-weight: 500;
            }
            .received-column {
              min-width: 150px !important;
              width: 150px !important;
              text-align: right !important;
              font-weight: bold !important;
              color: #601e00 !important;
            }
          </style>
        </head>
        <body>
          <div class="report-container">
            <div class="report-title" style="font-size: 28px;">Wholesale Sales Report</div>
            <div class="report-subtitle" style="font-size: 18px;">Period: ${dateRange.startDate} to ${dateRange.endDate}</div>
            <table>
              <thead>
                ${isSpecificCustomer ? `<tr class="customer-header-row"><th colspan="${headers.length}" style="font-size: 20px; padding: 20px 14px; background-color: #fdbd0a; font-weight: bold; text-align: center !important;">${customerName}</th></tr>` : ''}
                <tr>
    `;
    
    // Add headers
    headers.forEach(header => {
      const className = header === 'Received' ? 'received-column' : '';
      htmlContent += `<th class="${className}" style="font-size: 18px; padding: 20px 16px; font-weight: bold;">${header}</th>`;
    });
    htmlContent += '</tr></thead><tbody>';
    
    // Add data rows with special formatting
    rows.forEach((row, index) => {
      const isOpeningBalance = row.Notes === 'Opening Balance';
      const isTotalsRow = row.Notes === 'Total Summary';
      
      let rowClass = '';
      if (isOpeningBalance) rowClass = 'opening-balance';
      else if (isTotalsRow) rowClass = 'totals-row';
      
      htmlContent += `<tr class="${rowClass}">`;
      
      headers.forEach(header => {
        let val = row[header] == null ? '' : String(row[header]);
        
        // Override values for totals row to show actual totals
        if (isTotalsRow) {
          switch (header) {
            case 'Quantity':
              val = totalQuantity.toString();
              break;
            case 'Weight':
              val = totalWeight.toFixed(2);
              break;
            case 'Amount':
              val = totalAmount.toFixed(2);
              break;
            case 'Received':
              val = totalReceived.toFixed(2);
              break;
            case 'Balance':
              val = finalBalance.toFixed(2);
              break;
          }
        }
        
        const isAmount = ['Weight', 'Avg Weight', 'Rate', 'Amount', 'Received', 'Balance'].includes(header);
        const isDate = header === 'Date';
        const isCustomer = header === 'Customer Name';
        
        let className = '';
        let displayVal = val;
        
        if (header === 'Received') {
          className = 'received-column';
          if (val !== '' && !isNaN(val)) {
            displayVal = parseFloat(val).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
          }
        } else if (isAmount && val !== '' && !isNaN(val)) {
          className = 'amount';
          displayVal = parseFloat(val).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
        } else if (isDate) {
          className = 'date';
        } else if (isCustomer) {
          className = 'customer-name';
        }
        
        htmlContent += `<td class="${className}" style="font-size: 16px; padding: 16px 14px; font-weight: bold;">${displayVal}</td>`;
      });
      htmlContent += '</tr>';
    });
    
    htmlContent += `
            </tbody>
          </table>
          <div class="footer">
            <strong>Generated on:</strong> ${new Date().toLocaleString('en-IN')} | 
            <strong>Total Records:</strong> ${rows.length} | 
            <strong>Report Type:</strong> Sales Analysis
          </div>
        </div>
      </body>
    </html>`;
    
    // Create blob and download
    const blob = new Blob([htmlContent], { 
      type: 'application/vnd.ms-excel;charset=utf-8;' 
    });
    
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `${filename}.xls`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(link.href);
  };

  // Professional Excel download for purchase reports
  const downloadProfessionalPurchaseExcel = (rows, filename) => {
    if (!Array.isArray(rows) || rows.length === 0) { 
      alert('No data to export'); 
      return; 
    }
    
    // Check if a specific vendor is selected
    const isSpecificVendor = selectedVendor && selectedVendor !== '';
    const vendorName = isSpecificVendor ? 
      (vendors.find(v => String(v.id) === String(selectedVendor))?.name || 'Selected Vendor') : '';
    
    // Adjust headers based on whether specific vendor is selected
    const headers = isSpecificVendor ? 
      ['Date', 'Vehicle Number', 'Company Name', 'Quantity', 'Weight', 'Avg Weight', 'Rate', 'Amount', 'Received/Paid', 'Balance', 'Notes'] :
      ['Date', 'Vehicle Number', 'Vendor Name', 'Company Name', 'Quantity', 'Weight', 'Avg Weight', 'Rate', 'Amount', 'Received/Paid', 'Balance', 'Notes'];
    
    // Calculate totals for the totals row
    const dataRows = rows.filter(row => row.Notes !== 'Opening Balance' && row.Notes !== 'Total Summary');
    const purchaseRows = dataRows.filter(row => row.Amount && row.Amount !== '');
    const paymentRows = dataRows.filter(row => row['Received/Paid'] && row['Received/Paid'] !== '');
    
    const totalQuantity = purchaseRows.reduce((sum, row) => sum + (Number(row.Quantity) || 0), 0);
    const totalWeight = purchaseRows.reduce((sum, row) => sum + (Number(row.Weight) || 0), 0);
    const totalAmount = purchaseRows.reduce((sum, row) => sum + (Number(row.Amount) || 0), 0);
    const totalPaid = paymentRows.reduce((sum, row) => sum + (Number(row['Received/Paid']) || 0), 0);
    const finalBalance = rows.length > 0 ? (Number(rows[rows.length - 1].Balance) || 0) : 0;
    
    // Create professional HTML table with brand colors
    let htmlContent = `
      <html>
        <head>
          <meta charset="utf-8">
          <style>
            body { 
              font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; 
              margin: 20px;
              background-color: #ffffff;
            }
            .report-container {
              background-color: #ffffff;
              padding: 30px;
              border-radius: 8px;
              box-shadow: 0 2px 10px rgba(0,0,0,0.1);
            }
            .report-title {
              color: #601e00;
              font-size: 28px;
              font-weight: bold;
              text-align: center;
              margin-bottom: 10px;
              text-transform: uppercase;
              letter-spacing: 1px;
            }
            .report-subtitle {
              color: #601e00;
              font-size: 18px;
              text-align: center;
              margin-bottom: 25px;
              font-weight: 500;
            }
            table { 
              border-collapse: collapse; 
              width: 100%; 
              font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; 
              font-size: 16px;
              margin-top: 20px;
            }
            th { 
              background-color: #fdbd0a;
              color: #601e00; 
              padding: 18px 14px; 
              text-align: center; 
              border: 2px solid #601e00;
              font-weight: bold;
              font-size: 18px;
              text-transform: uppercase;
              letter-spacing: 0.5px;
            }
            .vendor-header-row th {
              background-color: #fdbd0a;
              color: #601e00;
              font-weight: bold;
              text-align: center !important;
              font-size: 20px;
              padding: 20px 14px;
            }
            td { 
              padding: 16px 14px; 
              border: 1px solid #601e00; 
              text-align: left;
              vertical-align: middle;
              font-size: 16px;
              color: #000000;
              font-weight: bold;
            }
            tr:nth-child(even) { background-color: #fffbf0; }
            tr:hover { background-color: #fff8e1; }
            .amount { 
              text-align: right; 
              font-weight: bold; 
              color: #601e00;
              font-family: 'Courier New', monospace;
              font-size: 16px;
            }
            .date { 
              text-align: center; 
              font-weight: 500;
              color: #601e00;
              font-size: 16px;
            }
            .vendor-name { 
              font-weight: 600;
              color: #601e00;
              font-size: 16px;
            }
            .opening-balance {
              background-color: #fff3cd !important;
              font-weight: bold;
              color: #601e00;
              border: 2px solid #fdbd0a !important;
            }
            .totals-row {
              background-color: #601e00 !important;
              color: #fdbd0a !important;
              font-weight: bold !important;
              font-size: 15px !important;
            }
            .totals-row td {
              border: 2px solid #fdbd0a !important;
              text-align: center !important;
              padding: 16px 12px !important;
              color: #fdbd0a !important;
            }
            .footer {
              margin-top: 25px;
              font-size: 13px;
              color: #601e00;
              text-align: center;
              border-top: 2px solid #fdbd0a;
              padding-top: 15px;
              font-weight: 500;
            }
          </style>
        </head>
        <body>
          <div class="report-container">
            <div class="report-title">Purchase Report</div>
            <div class="report-subtitle">Period: ${dateRange.startDate} to ${dateRange.endDate}</div>
            <table>
              <thead>
                ${isSpecificVendor ? `<tr class="vendor-header-row"><th colspan="${headers.length}" style="font-size: 20px; padding: 20px 14px; background-color: #fdbd0a; font-weight: bold; text-align: center !important;">${vendorName}</th></tr>` : ''}
                <tr>
    `;
    
    // Add headers
    headers.forEach(header => {
      htmlContent += `<th style="font-size: 18px; padding: 20px 16px; font-weight: bold;">${header}</th>`;
    });
    htmlContent += '</tr></thead><tbody>';
    
    // Add data rows with special formatting
    rows.forEach((row, index) => {
      const isOpeningBalance = row.Notes === 'Opening Balance';
      const isTotalsRow = row.Notes === 'Total Summary';
      
      let rowClass = '';
      if (isOpeningBalance) rowClass = 'opening-balance';
      else if (isTotalsRow) rowClass = 'totals-row';
      
      htmlContent += `<tr class="${rowClass}">`;
      
      headers.forEach(header => {
        let val = row[header] == null ? '' : String(row[header]);
        
        // Override values for totals row to show actual totals
        if (isTotalsRow) {
          switch (header) {
            case 'Quantity':
              val = totalQuantity.toString();
              break;
            case 'Weight':
              val = totalWeight.toFixed(2);
              break;
            case 'Amount':
              val = totalAmount.toFixed(2);
              break;
            case 'Received/Paid':
              val = totalPaid.toFixed(2);
              break;
            case 'Balance':
              val = finalBalance.toFixed(2);
              break;
          }
        }
        
        const isAmount = ['Weight', 'Avg Weight', 'Rate', 'Amount', 'Received/Paid', 'Balance'].includes(header);
        const isDate = header === 'Date';
        const isVendor = header === 'Vendor Name';
        
        let className = '';
        let displayVal = val;
        
        if (isAmount && val !== '' && !isNaN(val)) {
          className = 'amount';
          displayVal = parseFloat(val).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
        } else if (isDate) {
          className = 'date';
        } else if (isVendor) {
          className = 'vendor-name';
        }
        
        htmlContent += `<td class="${className}" style="font-size: 16px; padding: 16px 14px; font-weight: bold;">${displayVal}</td>`;
      });
      htmlContent += '</tr>';
    });
    
    htmlContent += `
            </tbody>
          </table>
          <div class="footer">
            <strong>Generated on:</strong> ${new Date().toLocaleString('en-IN')} | 
            <strong>Total Records:</strong> ${rows.length} | 
            <strong>Report Type:</strong> Purchase Analysis
          </div>
        </div>
      </body>
    </html>`;
    
    // Create blob and download
    const blob = new Blob([htmlContent], { 
      type: 'application/vnd.ms-excel;charset=utf-8;' 
    });
    
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `${filename}.xls`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(link.href);
  };

  // Handle outstanding report download with filtering
  const handleDownloadOutstanding = () => {
    // If ledger data is available (specific buyer/vendor selected), download ledger
    if (ledgerData && ledgerData.entries && ledgerData.entries.length > 0) {
      downloadLedgerExcel(ledgerData);
      return;
    }

    // Otherwise download outstanding summary
    if (!reportData?.outstanding) {
      alert('No outstanding data available');
      return;
    }

    // Get base data
    const wholesaleCustomers = (reportData?.outstanding?.customers || []).filter(c => 
      c.type === 'WHOLESALER' || c.buyerType === 'WHOLESALER'
    );
    const retailCustomers = (reportData?.outstanding?.customers || []).filter(c => 
      c.type === 'RETAILER' || c.buyerType === 'RETAILER'
    );
    const unknownTypeCustomers = (reportData?.outstanding?.customers || []).filter(c => 
      !c.type && !c.buyerType
    );
    const vendorsList = reportData?.outstanding?.vendors || [];

    // Apply additional filters (vendor/buyer specific)
    const applyAdditionalFilters = (data, type) => {
      let filtered = [...data];
      
      // Apply vendor filter
      if (selectedOutstandingVendor && type === 'vendor') {
        filtered = filtered.filter(item => String(item.id) === String(selectedOutstandingVendor));
      }
      
      // Apply buyer filter  
      if (selectedOutstandingBuyer && type === 'customer') {
        filtered = filtered.filter(item => String(item.id) === String(selectedOutstandingBuyer));
      }
      
      return filtered;
    };

    // Get filtered data based on selection - same logic as getFilteredData
    let filteredVendors = [];
    let filteredCustomers = [];
    
    // If specific buyer is selected, only show that buyer
    if (selectedOutstandingBuyer) {
      const allCustomers = [...wholesaleCustomers, ...retailCustomers, ...unknownTypeCustomers];
      filteredCustomers = applyAdditionalFilters(allCustomers, 'customer');
    }
    // If specific vendor is selected, only show that vendor
    else if (selectedOutstandingVendor) {
      filteredVendors = applyAdditionalFilters(vendorsList, 'vendor');
    }
    // Otherwise use the filter type
    else {
      switch (outstandingFilter) {
        case 'wholesale':
          filteredCustomers = applyAdditionalFilters(wholesaleCustomers, 'customer');
          break;
        case 'retail':
          filteredCustomers = applyAdditionalFilters(retailCustomers, 'customer');
          break;
        case 'vendors':
          filteredVendors = applyAdditionalFilters(vendorsList, 'vendor');
          break;
        case 'all':
        default:
          filteredCustomers = [
            ...applyAdditionalFilters(wholesaleCustomers, 'customer'),
            ...applyAdditionalFilters(retailCustomers, 'customer'),
            ...applyAdditionalFilters(unknownTypeCustomers, 'customer')
          ];
          filteredVendors = applyAdditionalFilters(vendorsList, 'vendor');
          break;
      }
    }

    if (filteredVendors.length === 0 && filteredCustomers.length === 0) {
      alert('No outstanding data to export');
      return;
    }

    // Create professional two-section Excel with filtered data
    downloadProfessionalOutstandingExcel(filteredVendors, filteredCustomers);
  };

  // Download ledger entries as Excel
  const downloadLedgerExcel = (ledgerData) => {
    const entity = selectedOutstandingBuyer 
      ? buyers.find(b => String(b.id) === String(selectedOutstandingBuyer))
      : vendors.find(v => String(v.id) === String(selectedOutstandingVendor));
    
    const entityName = entity?.name || entity?.customerName || entity?.vendorName || 'Selected Entity';
    const entityType = selectedOutstandingBuyer ? 'Buyer' : 'Vendor';
    
    // Prepare ledger data for Excel
    const rows = ledgerData.entries.map(entry => {
      let dateStr = 'Invalid Date';
      if (entry.date) {
        if (Array.isArray(entry.date)) {
          dateStr = `${String(entry.date[2]).padStart(2, '0')}/${String(entry.date[1]).padStart(2, '0')}/${entry.date[0]}`;
        } else {
          const date = new Date(entry.date);
          if (!isNaN(date.getTime())) {
            dateStr = date.toLocaleDateString('en-GB');
          }
        }
      }
      
      return {
        'Date': dateStr,
        'Debit (₹)': entry.debit || 0,
        'Credit (₹)': entry.credit || 0,
        'Balance (₹)': entry.balance || 0
      };
    });

    if (rows.length === 0) {
      alert('No ledger entries to export');
      return;
    }

    // Add final balance row
    const finalBalance = rows.length > 0 ? rows[rows.length - 1]['Balance (₹)'] : 0;
    rows.push({
      'Date': 'FINAL BALANCE',
      'Debit (₹)': '',
      'Credit (₹)': '',
      'Balance (₹)': finalBalance
    });

    const headers = Object.keys(rows[0]);
    
    // Create HTML table for Excel
    let htmlContent = `
      <html>
        <head>
          <meta charset="utf-8">
          <style>
            body { 
              font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; 
              margin: 20px;
              background-color: #ffffff;
            }
            .report-container {
              background-color: #ffffff;
              padding: 30px;
              border-radius: 8px;
              box-shadow: 0 2px 10px rgba(0,0,0,0.1);
            }
            .report-title {
              color: #601e00;
              font-size: 28px;
              font-weight: bold;
              text-align: center;
              margin-bottom: 10px;
              text-transform: uppercase;
              letter-spacing: 1px;
            }
            .report-subtitle {
              color: #601e00;
              font-size: 18px;
              text-align: center;
              margin-bottom: 25px;
              font-weight: 500;
            }
            table { 
              border-collapse: collapse; 
              width: 100%; 
              font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; 
              font-size: 16px;
              margin-top: 20px;
            }
            th { 
              background-color: #fdbd0a;
              color: #601e00; 
              padding: 18px 14px; 
              text-align: center; 
              border: 2px solid #601e00;
              font-weight: bold;
              font-size: 17px;
              text-transform: uppercase;
              letter-spacing: 0.5px;
            }
            td { 
              padding: 16px 14px; 
              border: 1px solid #601e00; 
              text-align: left;
              vertical-align: middle;
              font-size: 16px;
              color: #000000;
            }
            .amount { 
              text-align: right; 
              font-weight: bold; 
              color: #601e00;
              font-family: 'Courier New', monospace;
              font-size: 16px;
            }
            .date { 
              text-align: center; 
              font-weight: 500;
              color: #601e00;
              font-size: 16px;
            }
            .final-balance {
              background-color: #601e00 !important;
              color: #fdbd0a !important;
              font-weight: bold !important;
              font-size: 17px !important;
            }
            .final-balance td {
              border: 2px solid #fdbd0a !important;
              text-align: center !important;
              padding: 16px 12px !important;
              color: #fdbd0a !important;
            }
          </style>
        </head>
        <body>
          <div class="report-container">
            <div class="report-title">Outstanding Entries for ${entityName}</div>
            <div class="report-subtitle">${entityType} Ledger - Period: ${dateRange.startDate || 'Start'} to ${dateRange.endDate}</div>
            <table>
              <thead>
                <tr>
    `;
    
    // Add headers
    headers.forEach(header => {
      htmlContent += `<th>${header}</th>`;
    });
    htmlContent += '</tr></thead><tbody>';
    
    // Add data rows
    rows.forEach((row, index) => {
      const isFinalBalance = row['Date'] === 'FINAL BALANCE';
      const rowClass = isFinalBalance ? 'final-balance' : '';
      
      htmlContent += `<tr class="${rowClass}">`;
      
      headers.forEach(header => {
        let val = row[header] == null ? '' : String(row[header]);
        let className = '';
        
        if (header.includes('₹') && val !== '' && !isNaN(val)) {
          className = 'amount';
          if (val !== '') {
            val = parseFloat(val).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
          }
        } else if (header === 'Date') {
          className = 'date';
        }
        
        htmlContent += `<td class="${className}">${val}</td>`;
      });
      htmlContent += '</tr>';
    });
    
    htmlContent += `
            </tbody>
          </table>
          <div class="footer" style="margin-top: 25px; font-size: 13px; color: #601e00; text-align: center; border-top: 2px solid #fdbd0a; padding-top: 15px; font-weight: 500;">
            <strong>Generated on:</strong> ${new Date().toLocaleString('en-IN')} | 
            <strong>Total Entries:</strong> ${rows.length - 1} | 
            <strong>Final Balance:</strong> ₹${finalBalance.toLocaleString('en-IN')}
          </div>
        </div>
      </body>
    </html>`;
    
    // Create blob and download
    const blob = new Blob([htmlContent], { 
      type: 'application/vnd.ms-excel;charset=utf-8;' 
    });
    
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    const startDateStr = dateRange.startDate || 'start';
    const filename = `outstanding_entries_${entityName.replace(/\s+/g, '_')}_${startDateStr}_to_${dateRange.endDate}.xls`;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(link.href);
  };

  // Professional Excel download for outstanding reports with two sections
  const downloadProfessionalOutstandingExcel = (vendors, customers) => {
    // Prepare data for both sections
    const maxRows = Math.max(vendors.length, customers.length);
    const rows = [];

    // Create rows with both receivables and payables data
    for (let i = 0; i < maxRows; i++) {
      const customer = customers[i];
      const vendor = vendors[i];
      
      rows.push({
        'Buyer': customer ? customer.name : '',
        'Receivable Amount': customer ? customer.amount : '',
        'Vendor': vendor ? vendor.name : '',
        'Payable Amount': vendor ? vendor.amount : ''
      });
    }

    // Calculate totals
    const totalReceivables = customers.reduce((sum, c) => sum + (c.amount || 0), 0);
    const totalPayables = vendors.reduce((sum, v) => sum + (v.amount || 0), 0);

    // Add totals row
    rows.push({
      'Buyer': 'TOTAL',
      'Receivable Amount': totalReceivables,
      'Vendor': 'TOTAL', 
      'Payable Amount': totalPayables
    });

    const leftHeaders = ['Buyer', 'Receivable Amount'];
    const rightHeaders = ['Vendor', 'Payable Amount'];
    const allHeaders = [...leftHeaders, ...rightHeaders];

    // Create professional HTML table with two distinct sections
    let htmlContent = `
      <html>
        <head>
          <meta charset="utf-8">
          <style>
            body { 
              font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; 
              margin: 20px;
              background-color: #ffffff;
            }
            .report-container {
              background-color: #ffffff;
              padding: 30px;
              border-radius: 8px;
              box-shadow: 0 2px 10px rgba(0,0,0,0.1);
            }
            .report-title {
              color: #601e00;
              font-size: 26px;
              font-weight: bold;
              text-align: center;
              margin-bottom: 10px;
              text-transform: uppercase;
              letter-spacing: 1px;
            }
            .report-subtitle {
              color: #601e00;
              font-size: 16px;
              text-align: center;
              margin-bottom: 25px;
              font-weight: 500;
            }
            .section-note {
              color: #601e00;
              font-size: 14px;
              text-align: center;
              margin-bottom: 15px;
              font-style: italic;
            }
            table { 
              border-collapse: collapse; 
              width: 100%; 
              font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; 
              font-size: 14px;
              margin-top: 20px;
            }
            th { 
              padding: 16px 12px; 
              text-align: center; 
              border: 2px solid #601e00;
              font-weight: bold;
              font-size: 15px;
              text-transform: uppercase;
              letter-spacing: 0.5px;
            }
            .receivables-section th {
              background-color: #4CAF50;
              color: #ffffff;
            }
            .payables-section th {
              background-color: #FF6B35;
              color: #ffffff;
              border-left: 8px solid #000000 !important;
            }
            td { 
              padding: 14px 12px; 
              border: 1px solid #601e00; 
              text-align: left;
              vertical-align: middle;
              font-size: 14px;
              color: #000000;
            }
            .payables-section-cell {
              border-left: 8px solid #000000 !important;
              background-color: #fff8f0;
            }
            tr:nth-child(even) { background-color: #f9f9f9; }
            tr:nth-child(even) .payables-section-cell { background-color: #ffffff; }
            tr:hover { background-color: #f0f0f0; }
            tr:hover .payables-section-cell { background-color: #ffe8d6; }
            .amount { 
              text-align: right; 
              font-weight: bold; 
              color: #601e00;
              font-family: 'Courier New', monospace;
            }
            .name { 
              font-weight: 600;
              color: #601e00;
            }
            .totals-row {
              background-color: #601e00 !important;
              color: #fdbd0a !important;
              font-weight: bold !important;
              font-size: 15px !important;
            }
            .totals-row td {
              border: 2px solid #fdbd0a !important;
              text-align: center !important;
              padding: 16px 12px !important;
              color: #fdbd0a !important;
            }
            .totals-row .payables-section-cell {
              background-color: #601e00 !important;
              border-left: 8px solid #000000 !important;
              color: #fdbd0a !important;
            }
            .footer {
              margin-top: 25px;
              font-size: 13px;
              color: #601e00;
              text-align: center;
              border-top: 2px solid #fdbd0a;
              padding-top: 15px;
              font-weight: 500;
            }
          </style>
        </head>
        <body>
          <div class="report-container">
            <div class="report-title">Outstanding Report</div>
            <div class="report-subtitle">Period: ${dateRange.startDate || 'Start'} to ${dateRange.endDate}</div>
            <div class="section-note">Left Section: Receivables | Right Section: Payables</div>
            <table>
              <thead>
                <tr>
    `;
    
    // Add headers with section styling
    leftHeaders.forEach(header => {
      htmlContent += `<th class="receivables-section">${header}</th>`;
    });
    rightHeaders.forEach(header => {
      htmlContent += `<th class="payables-section">${header}</th>`;
    });
    htmlContent += '</tr></thead><tbody>';
    
    // Add data rows with special formatting
    rows.forEach((row, index) => {
      const isTotalsRow = row['Buyer'] === 'TOTAL';
      
      let rowClass = '';
      if (isTotalsRow) rowClass = 'totals-row';
      
      htmlContent += `<tr class="${rowClass}">`;
      
      allHeaders.forEach((header, headerIndex) => {
        let val = row[header] == null ? '' : String(row[header]);
        
        const isAmount = header.includes('Amount');
        const isName = header === 'Buyer' || header === 'Vendor';
        const isPayablesSection = rightHeaders.includes(header);
        
        let className = '';
        let displayVal = val;
        
        if (isPayablesSection) {
          className = 'payables-section-cell';
          if (isAmount && val !== '' && !isNaN(val)) {
            className += ' amount';
            displayVal = parseFloat(val).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
          } else if (isName) {
            className += ' name';
          }
        } else if (isAmount && val !== '' && !isNaN(val)) {
          className = 'amount';
          displayVal = parseFloat(val).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
        } else if (isName) {
          className = 'name';
        }
        
        htmlContent += `<td class="${className}">${displayVal}</td>`;
      });
      htmlContent += '</tr>';
    });
    
    htmlContent += `
            </tbody>
          </table>
          <div class="footer">
            <strong>Generated on:</strong> ${new Date().toLocaleString('en-IN')} | 
            <strong>Total Receivables:</strong> ₹${totalReceivables.toLocaleString('en-IN')} | 
            <strong>Total Payables:</strong> ₹${totalPayables.toLocaleString('en-IN')}
          </div>
        </div>
      </body>
    </html>`;
    
    // Create blob and download
    const blob = new Blob([htmlContent], { 
      type: 'application/vnd.ms-excel;charset=utf-8;' 
    });
    
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    const startDateStr = dateRange.startDate || 'start';
    const filename = `outstanding_report_${startDateStr}_to_${dateRange.endDate}.xls`;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(link.href);
  };

  const handleDownloadPurchases = async () => {
    try {
      const start = new Date(dateRange.startDate);
      const end = new Date(dateRange.endDate);
      
      // Fetch all required data
      const [purchasesResp, vendorsResp, vehiclesResp] = await Promise.all([
        httpClient.get(API_ENDPOINTS.PURCHASES.BASE).catch(() => ({ data: [] })),
        vendorApi.getAll().catch(() => ({ data: [] })),
        httpClient.get(API_ENDPOINTS.VEHICLES.BASE).catch(() => ({ data: [] }))
      ]);

      const purchases = purchasesResp?.data || purchasesResp?.responseData || [];
      const vendors = vendorsResp?.data || vendorsResp?.responseData || [];
      const vehicles = vehiclesResp?.data || vehiclesResp?.responseData || [];

      console.log('Fetched purchase data:', { purchases: purchases.length, vendors: vendors.length, vehicles: vehicles.length });

      // Create lookup maps for names
      const vendorMap = new Map();
      vendors.forEach(v => {
        vendorMap.set(String(v.id), v.name || v.vendorName || `Vendor ${v.id}`);
      });

      const vehicleMap = new Map();
      vehicles.forEach(v => {
        vehicleMap.set(String(v.id), v.vehicleNumber || v.number || `Vehicle ${v.id}`);
      });

      console.log('Created purchase maps:', { vendorMap: vendorMap.size, vehicleMap: vehicleMap.size });

      const normalizeDate = (v) => {
        if (!v) return null;
        if (Array.isArray(v)) { 
          const [y,m,d,hh=0,mm=0,ss=0] = v; 
          if (y&&m&&d) return new Date(y,m-1,d,hh,mm,ss); 
          return null; 
        }
        const d = new Date(v); 
        return isNaN(d.getTime()) ? null : d;
      };

      // Filter purchases by date range first
      const filteredPurchasesByDate = purchases.filter(p => {
        const purchaseDate = normalizeDate(p.purchaseDate);
        return purchaseDate && purchaseDate >= start && purchaseDate <= end;
      });

      // Filter by vendor if selected
      let filteredPurchases = filteredPurchasesByDate;
      if (selectedVendor) {
        filteredPurchases = filteredPurchasesByDate.filter(p => String(p.vendorId || p.vendor?.id || '') === String(selectedVendor));
      }

      console.log('Filtered purchases:', filteredPurchases.length);

      if (filteredPurchases.length === 0) { 
        alert('No purchases found in selected date range'); 
        return; 
      }

      // Get unique vendor IDs from filtered purchases
      const vendorIds = [...new Set(filteredPurchases.map(p => p.vendorId || p.vendor?.id).filter(Boolean))];
      console.log('Fetching ledger data for vendors:', vendorIds);

      // Fetch complete ledger data for each vendor to get payment details
      const vendorLedgerMap = new Map();
      await Promise.all(
        vendorIds.map(async (vendorId) => {
          try {
            const startDate = `${dateRange.startDate}T00:00:00`;
            const endDate = `${dateRange.endDate}T23:59:59`;
            const response = await vendorPaymentApi.getVendorLedger(vendorId, startDate, endDate);
            const ledgerData = response?.responseData || response?.data || response;
            
            vendorLedgerMap.set(String(vendorId), ledgerData);
            
            console.log(`Vendor ${vendorId} ledger:`, {
              entries: ledgerData?.entries?.length || 0,
              openingBalance: ledgerData?.openingBalance || 0,
              closingBalance: ledgerData?.closingBalance || 0
            });
          } catch (error) {
            console.error(`Error fetching ledger for vendor ${vendorId}:`, error);
            vendorLedgerMap.set(String(vendorId), {
              openingBalance: 0,
              entries: [],
              closingBalance: 0
            });
          }
        })
      );

      // Build combined rows: purchases and payments interleaved by date, grouped by vendor
      const allRows = [];
      
      // Group purchases by vendor
      const purchasesByVendor = new Map();
      filteredPurchases.forEach(p => {
        const vendorId = String(p.vendorId || p.vendor?.id || '');
        if (!purchasesByVendor.has(vendorId)) {
          purchasesByVendor.set(vendorId, []);
        }
        purchasesByVendor.get(vendorId).push(p);
      });

      // Process each vendor
      purchasesByVendor.forEach((vendorPurchases, vendorId) => {
        const vendorName = vendorMap.get(vendorId) || `Vendor ${vendorId}`;
        const ledgerData = vendorLedgerMap.get(vendorId) || { openingBalance: 0, entries: [], closingBalance: 0 };
        
        // Combine purchases and ledger entries, sort by date
        const combinedEntries = [];
        
        // Add purchases
        vendorPurchases.forEach(p => {
          const purchaseDate = normalizeDate(p.purchaseDate);
          const vehicleId = p.vehicleId || p.vehicle?.id;
          const avgWeight = (p.quantity && p.totalWeight) ? (p.totalWeight / p.quantity).toFixed(2) : (p.avgWeightPerChick || p.averageWeight || 0);
          
          combinedEntries.push({
            date: purchaseDate,
            type: 'PURCHASE',
            vendorName,
            data: {
              'Date': purchaseDate ? purchaseDate.toLocaleDateString('en-GB') : '',
              'Vehicle Number': vehicleMap.get(String(vehicleId)) || p.vehicleNumber || p.vehicle?.vehicleNumber || '',
              'Vendor Name': vendorName,
              'Company Name': p.companyName || '',
              'Quantity': p.quantity || 0,
              'Weight': p.totalWeight || 0,
              'Avg Weight': avgWeight,
              'Rate': p.ratePerUnit || 0,
              'Amount': p.totalAmount || 0,
              'Received/Paid': '',
              'Balance': '',
              'Notes': p.notes || ''
            }
          });
        });
        
        // Add payment entries from ledger
        (ledgerData.entries || []).forEach(entry => {
          if (entry.type === 'VENDOR_PAYMENT' || entry.type === 'PURCHASE_PAYMENT') {
            const entryDate = normalizeDate(entry.date);
            const paymentAmount = entry.credit || 0;
            const balance = entry.balance || 0;
            
            combinedEntries.push({
              date: entryDate,
              type: 'PAYMENT',
              vendorName,
              data: {
                'Date': entryDate ? entryDate.toLocaleDateString('en-GB') : '',
                'Vehicle Number': '',
                'Vendor Name': vendorName,
                'Company Name': '',
                'Quantity': '',
                'Weight': '',
                'Avg Weight': '',
                'Rate': '',
                'Amount': '',
                'Received/Paid': paymentAmount,
                'Balance': balance,
                'Notes': entry.description || ''
              }
            });
          }
        });
        
        // Sort by date
        combinedEntries.sort((a, b) => {
          if (!a.date) return 1;
          if (!b.date) return -1;
          return a.date - b.date;
        });
        
        // Add opening balance entry at the top for this vendor
        if (combinedEntries.length > 0) {
          const openingBalanceEntry = {
            'Date': '',
            'Vehicle Number': '',
            'Vendor Name': vendorName,
            'Company Name': '',
            'Quantity': '',
            'Weight': '',
            'Avg Weight': '',
            'Rate': '',
            'Amount': '',
            'Received/Paid': '',
            'Balance': ledgerData.openingBalance || 0,
            'Notes': 'Opening Balance'
          };
          allRows.push(openingBalanceEntry);
        }
        
        // Calculate running balance for this vendor
        let runningBalance = ledgerData.openingBalance || 0;
        combinedEntries.forEach(entry => {
          if (entry.type === 'PURCHASE') {
            runningBalance += (entry.data['Amount'] || 0);
            entry.data['Balance'] = runningBalance;
          } else if (entry.type === 'PAYMENT') {
            runningBalance -= (entry.data['Received/Paid'] || 0);
            entry.data['Balance'] = runningBalance;
          }
        });
        
        // Add all entries to final rows
        combinedEntries.forEach(entry => {
          allRows.push(entry.data);
        });
      });

      if (allRows.length === 0) { 
        alert('No data found in selected date range'); 
        return; 
      }

      // Calculate totals (exclude opening balance rows)
      const dataRows = allRows.filter(row => row.Notes !== 'Opening Balance');
      const purchaseRows = dataRows.filter(row => row.Amount && row.Amount !== '');
      const paymentRows = dataRows.filter(row => row['Received/Paid'] && row['Received/Paid'] !== '');
      
      const totalQuantity = purchaseRows.reduce((sum, row) => sum + (Number(row.Quantity) || 0), 0);
      const totalWeight = purchaseRows.reduce((sum, row) => sum + (Number(row.Weight) || 0), 0);
      const totalAmount = purchaseRows.reduce((sum, row) => sum + (Number(row.Amount) || 0), 0);
      const totalPaid = paymentRows.reduce((sum, row) => sum + (Number(row['Received/Paid']) || 0), 0);
      const finalBalance = allRows.length > 0 ? (Number(allRows[allRows.length - 1].Balance) || 0) : 0;

      // Add totals row
      const totalsRow = {
        'Date': '',
        'Vehicle Number': '',
        'Vendor Name': 'TOTAL',
        'Company Name': '',
        'Quantity': totalQuantity,
        'Weight': totalWeight.toFixed(2),
        'Avg Weight': '',
        'Rate': '',
        'Amount': totalAmount.toFixed(2),
        'Received/Paid': totalPaid.toFixed(2),
        'Balance': finalBalance.toFixed(2),
        'Notes': 'Total Summary'
      };
      allRows.push(totalsRow);

      // Use enhanced Excel download with professional formatting
      const vendorLabel = selectedVendor ? `_vendor_${selectedVendor}` : '';
      const filename = `purchase_report${vendorLabel}_${dateRange.startDate}_to_${dateRange.endDate}`;
      
      downloadProfessionalPurchaseExcel(allRows, filename);
      
    } catch (e) {
      console.error('Purchase download error:', e);
      alert('Failed to download purchase report. Please try again.');
    }
  };



  // Handle granularity change in form
  const handleFormGranularityChange = (newGranularity) => {
    console.log('🔥 FORM GRANULARITY CHANGE:', formFilters.granularity, '->', newGranularity);
    
    // Update form granularity
    setFormFilters(prev => ({
      ...prev,
      granularity: newGranularity
    }));
    
    // Calculate dates for the form based on granularity (but don't apply yet)
    if (newGranularity === 'custom') {
      return; // Don't auto-calculate dates for custom
    }
    
    const today = new Date();
    let startDate, endDate;
    
    switch (newGranularity) {
      case 'daily':
        const todayYear = today.getFullYear();
        const todayMonth = String(today.getMonth() + 1).padStart(2, '0');
        const todayDay = String(today.getDate()).padStart(2, '0');
        startDate = `${todayYear}-${todayMonth}-${todayDay}`;
        endDate = `${todayYear}-${todayMonth}-${todayDay}`;
        break;
        
      case 'weekly':
        const currentDay = today.getDay();
        const mondayOffset = currentDay === 0 ? -6 : 1 - currentDay;
        
        const monday = new Date(today);
        monday.setDate(today.getDate() + mondayOffset);
        
        const sunday = new Date(monday);
        sunday.setDate(monday.getDate() + 6);
        
        const weeklyMondayYear = monday.getFullYear();
        const weeklyMondayMonth = String(monday.getMonth() + 1).padStart(2, '0');
        const weeklyMondayDay = String(monday.getDate()).padStart(2, '0');
        startDate = `${weeklyMondayYear}-${weeklyMondayMonth}-${weeklyMondayDay}`;
        
        const weeklySundayYear = sunday.getFullYear();
        const weeklySundayMonth = String(sunday.getMonth() + 1).padStart(2, '0');
        const weeklySundayDay = String(sunday.getDate()).padStart(2, '0');
        endDate = `${weeklySundayYear}-${weeklySundayMonth}-${weeklySundayDay}`;
        break;
        
      case 'monthly':
        const year = today.getFullYear();
        const month = today.getMonth();
        
        const firstDay = new Date(year, month, 1);
        const lastDay = new Date(year, month + 1, 0);
        
        const monthlyStartYear = firstDay.getFullYear();
        const monthlyStartMonth = String(firstDay.getMonth() + 1).padStart(2, '0');
        const monthlyStartDay = String(firstDay.getDate()).padStart(2, '0');
        startDate = `${monthlyStartYear}-${monthlyStartMonth}-${monthlyStartDay}`;
        
        const monthlyEndYear = lastDay.getFullYear();
        const monthlyEndMonth = String(lastDay.getMonth() + 1).padStart(2, '0');
        const monthlyEndDay = String(lastDay.getDate()).padStart(2, '0');
        endDate = `${monthlyEndYear}-${monthlyEndMonth}-${monthlyEndDay}`;
        break;
        
      case 'yearly':
        const currentYear = today.getFullYear();
        const currentMonth = today.getMonth();
        
        let fyStart, fyEnd;
        
        if (currentMonth >= 3) {
          fyStart = new Date(currentYear, 3, 1);
          fyEnd = new Date(currentYear + 1, 2, 31);
        } else {
          fyStart = new Date(currentYear - 1, 3, 1);
          fyEnd = new Date(currentYear, 2, 31);
        }
        
        const yearlyStartYear = fyStart.getFullYear();
        const yearlyStartMonth = String(fyStart.getMonth() + 1).padStart(2, '0');
        const yearlyStartDay = String(fyStart.getDate()).padStart(2, '0');
        startDate = `${yearlyStartYear}-${yearlyStartMonth}-${yearlyStartDay}`;
        
        const yearlyEndYear = fyEnd.getFullYear();
        const yearlyEndMonth = String(fyEnd.getMonth() + 1).padStart(2, '0');
        const yearlyEndDay = String(fyEnd.getDate()).padStart(2, '0');
        endDate = `${yearlyEndYear}-${yearlyEndMonth}-${yearlyEndDay}`;
        break;
        
      default:
        const defaultYear = today.getFullYear();
        const defaultMonth = today.getMonth();
        
        const defaultFirst = new Date(defaultYear, defaultMonth, 1);
        const defaultLast = new Date(defaultYear, defaultMonth + 1, 0);
        
        const defaultStartYear = defaultFirst.getFullYear();
        const defaultStartMonth = String(defaultFirst.getMonth() + 1).padStart(2, '0');
        const defaultStartDay = String(defaultFirst.getDate()).padStart(2, '0');
        startDate = `${defaultStartYear}-${defaultStartMonth}-${defaultStartDay}`;
        
        const defaultEndYear = defaultLast.getFullYear();
        const defaultEndMonth = String(defaultLast.getMonth() + 1).padStart(2, '0');
        const defaultEndDay = String(defaultLast.getDate()).padStart(2, '0');
        endDate = `${defaultEndYear}-${defaultEndMonth}-${defaultEndDay}`;
    }
    
    // Update form dates
    setFormFilters(prev => ({
      ...prev,
      dateRange: {
        startDate,
        endDate
      }
    }));
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-96">
        <LoadingSpinner size="lg" text="Loading report data..." />
      </div>
    );
  }

  const formatPercent = value => Number(value || 0).toFixed(1);

  // Professional Business Overview Component
  const renderBusinessOverview = () => {
    const overviewData = reportData?.overview || {};
    
    // Calculate key metrics
    const totalRevenue = (overviewData.wholesaleSalesAmount || 0) + (overviewData.retailSalesAmount || 0);
    const totalExpenses = overviewData.purchaseTotalAmount || 0;
    const netProfit = totalRevenue - totalExpenses;
    const profitMargin = totalRevenue > 0 ? (netProfit / totalRevenue) * 100 : 0;
    
    // Get actual vendor and customer counts
    const vendorCount = vendors?.length || 0;
    const customerCount = buyers?.length || 0;
    
    // Prepare chart data with theme colors
    const salesTrendData = reportData?.sales?.monthlyTrend || [];
    const purchaseTrendData = reportData?.purchases?.monthlyTrend || [];
    
    const combinedTrendData = salesTrendData.map((sale, index) => ({
      period: sale.period,
      sales: sale.amount || 0,
      purchases: purchaseTrendData[index]?.amount || 0,
      profit: (sale.amount || 0) - (purchaseTrendData[index]?.amount || 0)
    }));

    const salesBreakdownData = [
      { name: 'Wholesale', value: overviewData.wholesaleSalesAmount || 0, color: '#fdbd0a' },
      { name: 'Retail', value: overviewData.retailSalesAmount || 0, color: '#601e00' }
    ];

    return (
      <div className="space-y-8">

        {/* Sleek Key Metrics Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {/* Revenue Card */}
          <Card className="p-4 bg-white border border-gray-200 hover:shadow-md transition-all duration-200 hover:border-yellow-200">
            <div className="flex items-center space-x-3 mb-3">
              <DollarSign className="w-4 h-4" style={{ color: '#fdbd0a' }} />
              <p className="text-xs font-semibold text-gray-600 uppercase tracking-wide">Total Revenue</p>
            </div>
            <p className="text-xl font-bold text-gray-900 mb-3">{formatCurrency(totalRevenue)}</p>
            
            {/* Compact Wholesale/Retail Breakdown */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between p-1.5 rounded" style={{ backgroundColor: '#fdbd0a08' }}>
                <div className="flex items-center space-x-1.5">
                  <Building2 className="w-3 h-3" style={{ color: '#fdbd0a' }} />
                  <span className="text-xs font-medium text-gray-700">Wholesale</span>
                </div>
                <span className="text-xs font-bold" style={{ color: '#fdbd0a' }}>
                  {formatCurrency(overviewData.wholesaleSalesAmount || 0)}
                </span>
              </div>
              <div className="flex items-center justify-between p-1.5 rounded" style={{ backgroundColor: '#601e0008' }}>
                <div className="flex items-center space-x-1.5">
                  <Store className="w-3 h-3" style={{ color: '#601e00' }} />
                  <span className="text-xs font-medium text-gray-700">Retail</span>
                </div>
                <span className="text-xs font-bold" style={{ color: '#601e00' }}>
                  {formatCurrency(overviewData.retailSalesAmount || 0)}
                </span>
              </div>
            </div>
          </Card>

          {/* Expenses Card */}
          <Card className="p-4 bg-white border border-gray-200 hover:shadow-md transition-all duration-200 hover:border-orange-200">
            <div className="flex items-center space-x-3 mb-3">
              <Package className="w-4 h-4 text-orange-600" />
              <p className="text-xs font-semibold text-gray-600 uppercase tracking-wide">Total Expenses</p>
            </div>
            <p className="text-xl font-bold text-gray-900 mb-3">{formatCurrency(totalExpenses)}</p>
            <div className="space-y-1">
              <div className="flex items-center justify-between text-xs">
                <span className="text-gray-600">Purchases</span>
                <span className="font-medium text-gray-900">{overviewData.totalPurchases || 0} orders</span>
              </div>
              <div className="flex items-center justify-between text-xs">
                <span className="text-gray-600">Paid Amount</span>
                <span className="font-medium text-green-600">{formatCurrency(overviewData.purchasePaidAmount || 0)}</span>
              </div>
            </div>
          </Card>

          {/* Net Profit Card */}
          <Card className="p-4 bg-white border border-gray-200 hover:shadow-md transition-all duration-200 hover:border-green-200">
            <div className="flex items-center space-x-3 mb-3">
              {netProfit >= 0 ? (
                <TrendingUp className="w-4 h-4 text-green-600" />
              ) : (
                <TrendingDown className="w-4 h-4 text-red-600" />
              )}
              <p className="text-xs font-semibold text-gray-600 uppercase tracking-wide">Net Profit</p>
            </div>
            <p className={`text-xl font-bold mb-3 ${netProfit >= 0 ? 'text-green-600' : 'text-red-600'}`}>
              {formatCurrency(netProfit)}
            </p>
            <div className="space-y-1">
              <div className="flex items-center justify-between text-xs">
                <span className="text-gray-600">Margin</span>
                <span className={`font-medium ${netProfit >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                  {formatPercent(profitMargin)}%
                </span>
              </div>
              <div className="flex items-center space-x-1">
                <div className={`w-1.5 h-1.5 rounded-full ${netProfit >= 0 ? 'bg-green-500' : 'bg-red-500'}`}></div>
                <span className={`text-xs font-medium ${netProfit >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                  {netProfit >= 0 ? 'Profitable' : 'Loss'}
                </span>
              </div>
            </div>
          </Card>

          {/* Outstanding Card */}
          <Card className="p-4 bg-white border border-gray-200 hover:shadow-md transition-all duration-200 hover:border-amber-200">
            <div className="flex items-center space-x-3 mb-3">
              <Clock className="w-4 h-4 text-amber-600" />
              <p className="text-xs font-semibold text-gray-600 uppercase tracking-wide">Outstanding</p>
            </div>
            <p className="text-xl font-bold text-gray-900 mb-3">
              {formatCurrency((overviewData.vendorOutstanding || 0) + (overviewData.customerReceivables || 0))}
            </p>
            <div className="space-y-1">
              <div className="flex items-center justify-between text-xs">
                <span className="text-gray-600">Payable</span>
                <span className="font-medium text-red-600">{formatCurrency(overviewData.vendorOutstanding || 0)}</span>
              </div>
              <div className="flex items-center justify-between text-xs">
                <span className="text-gray-600">Receivable</span>
                <span className="font-medium text-green-600">{formatCurrency(overviewData.customerReceivables || 0)}</span>
              </div>
            </div>
          </Card>
        </div>

        {/* Compact Business Stats */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          <Card className="p-3 bg-white border border-gray-200 hover:shadow-sm transition-shadow">
            <div className="flex items-center space-x-2">
              <div className="p-1.5 rounded" style={{ backgroundColor: '#601e0015' }}>
                <Users className="w-4 h-4" style={{ color: '#601e00' }} />
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-lg font-bold truncate" style={{ color: '#601e00' }}>{vendorCount}</p>
                <p className="text-xs text-gray-600">Active Vendors</p>
              </div>
            </div>
          </Card>
          
          <Card className="p-3 bg-white border border-gray-200 hover:shadow-sm transition-shadow">
            <div className="flex items-center space-x-2">
              <div className="p-1.5 rounded" style={{ backgroundColor: '#fdbd0a15' }}>
                <Users className="w-4 h-4" style={{ color: '#fdbd0a' }} />
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-lg font-bold truncate" style={{ color: '#fdbd0a' }}>{customerCount}</p>
                <p className="text-xs text-gray-600">Active Customers</p>
              </div>
            </div>
          </Card>
          
          <Card className="p-3 bg-white border border-gray-200 hover:shadow-sm transition-shadow">
            <div className="flex items-center space-x-2">
              <div className="p-1.5 rounded bg-blue-50">
                <ShoppingCart className="w-4 h-4 text-blue-600" />
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-lg font-bold text-blue-600 truncate">{overviewData.totalSales || 0}</p>
                <p className="text-xs text-gray-600">Total Orders</p>
              </div>
            </div>
          </Card>
          
          <Card className="p-3 bg-white border border-gray-200 hover:shadow-sm transition-shadow">
            <div className="flex items-center space-x-2">
              <div className="p-1.5 rounded bg-purple-50">
                <DollarSign className="w-4 h-4 text-purple-600" />
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-sm font-bold text-purple-600 truncate">{formatCurrency(overviewData.averageOrderValue || 0)}</p>
                <p className="text-xs text-gray-600">Avg Order</p>
              </div>
            </div>
          </Card>
        </div>

        {/* Charts - Enhanced */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Trend Chart */}
          <Card className="p-6 bg-white border border-gray-200 shadow-sm">
            <div className="flex items-center space-x-2 mb-6">
              <BarChart3 className="w-5 h-5 text-gray-700" />
              <h3 className="text-lg font-semibold text-gray-800">Performance Trend</h3>
            </div>
            <ResponsiveContainer width="100%" height={280}>
              <LineChart data={combinedTrendData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f5f5f5" />
                <XAxis dataKey="period" stroke="#666" fontSize={11} />
                <YAxis stroke="#666" fontSize={11} />
                <Tooltip 
                  formatter={(value, name) => [formatCurrency(value), name]}
                  contentStyle={{ 
                    backgroundColor: '#fff', 
                    border: '1px solid #e5e5e5', 
                    borderRadius: '8px',
                    boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)'
                  }}
                />
                <Legend />
                <Line type="monotone" dataKey="sales" stroke="#fdbd0a" strokeWidth={3} name="Sales" dot={{ fill: '#fdbd0a', strokeWidth: 2, r: 4 }} />
                <Line type="monotone" dataKey="purchases" stroke="#601e00" strokeWidth={3} name="Purchases" dot={{ fill: '#601e00', strokeWidth: 2, r: 4 }} />
                <Line type="monotone" dataKey="profit" stroke="#10b981" strokeWidth={2} strokeDasharray="5 5" name="Profit" />
              </LineChart>
            </ResponsiveContainer>
          </Card>

          {/* Sales Breakdown */}
          <Card className="p-6 bg-white border border-gray-200 shadow-sm">
            <div className="flex items-center space-x-2 mb-6">
              <PieChartIcon className="w-5 h-5 text-gray-700" />
              <h3 className="text-lg font-semibold text-gray-800">Sales Distribution</h3>
            </div>
            <ResponsiveContainer width="100%" height={280}>
              <PieChart>
                <Pie
                  data={salesBreakdownData}
                  cx="50%"
                  cy="50%"
                  outerRadius={90}
                  fill="#8884d8"
                  dataKey="value"
                  label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                >
                  {salesBreakdownData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip formatter={(value) => formatCurrency(value)} />
              </PieChart>
            </ResponsiveContainer>
          </Card>
        </div>

        {/* Business Insights - Enhanced */}
        <Card className="p-6 bg-white border border-gray-200 shadow-sm">
          <h3 className="text-lg font-semibold text-gray-800 mb-6">Business Insights</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="space-y-4">
              <div className="flex items-start space-x-3">
                <div className="w-3 h-3 rounded-full mt-1" style={{ backgroundColor: '#fdbd0a' }}></div>
                <div>
                  <p className="font-medium text-gray-900">Revenue Mix Analysis</p>
                  <p className="text-sm text-gray-600 mt-1">
                    {overviewData.retailSalesAmount > overviewData.wholesaleSalesAmount ? 'Retail-focused' : 'Wholesale-focused'} business model with {formatPercent((Math.max(overviewData.wholesaleSalesAmount, overviewData.retailSalesAmount) / totalRevenue) * 100)}% dominance
                  </p>
                </div>
              </div>
              <div className="flex items-start space-x-3">
                <div className="w-3 h-3 rounded-full mt-1" style={{ backgroundColor: '#601e00' }}></div>
                <div>
                  <p className="font-medium text-gray-900">Profitability Assessment</p>
                  <p className="text-sm text-gray-600 mt-1">
                    {formatPercent(profitMargin)}% margin {profitMargin > 15 ? '(Excellent performance)' : profitMargin > 10 ? '(Good performance)' : '(Needs improvement)'}
                  </p>
                </div>
              </div>
            </div>
            <div className="space-y-4">
              <div className="flex items-start space-x-3">
                <div className="w-3 h-3 rounded-full bg-blue-400 mt-1"></div>
                <div>
                  <p className="font-medium text-gray-900">Business Network</p>
                  <p className="text-sm text-gray-600 mt-1">
                    Managing {vendorCount} suppliers and {customerCount} customers with {formatCurrency(overviewData.averageOrderValue || 0)} average order value
                  </p>
                </div>
              </div>
              <div className="flex items-start space-x-3">
                <div className="w-3 h-3 rounded-full bg-amber-400 mt-1"></div>
                <div>
                  <p className="font-medium text-gray-900">Cash Flow Status</p>
                  <p className="text-sm text-gray-600 mt-1">
                    {overviewData.vendorOutstanding > overviewData.customerReceivables ? 'Monitor payables - higher vendor outstanding' : 'Healthy cash position - balanced receivables'}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </Card>
      </div>
    );
  };

  const renderOverviewReport = () => (
    <div className="space-y-6">
      {/* Business Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="p-6 text-center">
          <p className="text-2xl font-bold text-gray-900">
            {reportData.overview.totalPurchases}
          </p>
          <p className="text-sm text-gray-600 mt-1">Total Purchases</p>
        </Card>
        <Card className="p-6 text-center">
          <p className="text-2xl font-bold text-gray-900">
            {reportData.overview.totalCustomers}
          </p>
          <p className="text-sm text-gray-600 mt-1">Active Customers</p>
        </Card>
        <Card className="p-6 text-center">
          <p className="text-2xl font-bold text-gray-900">
            {reportData.overview.totalVendors}
          </p>
          <p className="text-sm text-gray-600 mt-1">Active Vendors</p>
        </Card>
      </div>

      {/* Outstanding & Receivables */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Card className="p-6 text-center">
          <p className="text-3xl font-bold text-orange-600">{formatCurrency(reportData.overview.vendorOutstanding)}</p>
          <p className="text-sm text-gray-600 mt-1">Vendor Outstanding</p>
        </Card>
        <Card className="p-6 text-center">
          <p className="text-3xl font-bold text-indigo-600">{formatCurrency(reportData.overview.customerReceivables)}</p>
          <p className="text-sm text-gray-600 mt-1">Customer Receivables</p>
        </Card>
        </div>

      {/* Wholesale vs Retail and Expenses */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Wholesale vs Retail Split */}
        <Card className="p-6">
          <div className="text-sm text-gray-600 mb-2">Wholesale vs Retail</div>
          <div className="h-40">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie dataKey="value" innerRadius={40} outerRadius={65} paddingAngle={3} data={[
                  { name: 'Wholesale', value: Number(reportData.overview.wholesaleSalesAmount || 0) },
                  { name: 'Retail', value: Number(reportData.overview.retailSalesAmount || 0) },
                ]}>
                  <Cell fill="#2563EB" />
                  <Cell fill="#10B981" />
                </Pie>
                <Legend verticalAlign="bottom" height={24} wrapperStyle={{ fontSize: 12 }} />
                <Tooltip formatter={(v) => formatCurrency(v)} />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="mt-3 grid grid-cols-2 gap-3 text-center">
                <div>
              <div className="text-xs text-gray-600">Wholesale</div>
              <div className="text-lg font-semibold">{formatCurrency(Number(reportData.overview.wholesaleSalesAmount || 0))}</div>
                </div>
            <div>
              <div className="text-xs text-gray-600">Retail</div>
              <div className="text-lg font-semibold">{formatCurrency(Number(reportData.overview.retailSalesAmount || 0))}</div>
                </div>
              </div>
        </Card>

        {/* Expenses sparkline */}
        <Card className="p-6">
          <div className="text-sm text-gray-600">Expenses (Selected Range)</div>
          <div className="text-3xl font-bold text-red-600 mt-1">{formatCurrency(reportData.overview.monthlyExpenses)}</div>
          <div className="h-28 mt-2">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={[{x:1,y:0},{x:2,y:Number(reportData.overview.monthlyExpenses||0)}]} margin={{ top: 10, right: 0, left: 0, bottom: 0 }}>
                <defs>
                  <linearGradient id="expGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#EF4444" stopOpacity={0.35}/>
                    <stop offset="95%" stopColor="#EF4444" stopOpacity={0.05}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="x" hide />
                <YAxis hide />
                <Area type="monotone" dataKey="y" stroke="#EF4444" fill="url(#expGradient)" strokeWidth={2} />
              </AreaChart>
            </ResponsiveContainer>
              </div>
        </Card>

        {/* Profit sparkline (Revenue - Expenses) */}
        <Card className="p-6">
          <div className="text-sm text-gray-600">Revenue vs Expenses</div>
          <div className="h-28 mt-2">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={[
                {x: 'Revenue', y: Number(reportData.overview.totalRevenue || 0)},
                {x: 'Expenses', y: Number(reportData.overview.totalExpenses || 0)},
              ]} margin={{ top: 10, right: 0, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="x" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} width={45} />
                <Tooltip formatter={(v) => formatCurrency(v)} />
                <Line type="monotone" dataKey="y" stroke="#8B5CF6" strokeWidth={2} dot={{ r: 3 }} />
              </LineChart>
            </ResponsiveContainer>
        </div>
      </Card>
      </div>
    </div>
  );

  const renderSalesReport = () => (
    <div className="space-y-6">
      {/* Sales Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="p-6 text-center">
          <p className="text-3xl font-bold text-[#601e00]">
            {formatCurrency(reportData.sales.totalSales)}
          </p>
          <p className="text-sm text-gray-600 mt-1">Total Sales</p>
        </Card>
        <Card className="p-6 text-center">
          <p className="text-3xl font-bold text-green-600">
            {reportData.sales.totalOrders}
          </p>
          <p className="text-sm text-gray-600 mt-1">Total Orders</p>
        </Card>
        <Card className="p-6 text-center">
          <p className="text-3xl font-bold text-purple-600">
            {formatCurrency(reportData.sales.averageOrderValue)}
          </p>
          <p className="text-sm text-gray-600 mt-1">Avg Order Value</p>
        </Card>
      </div>

      {/* Top customer sections temporarily removed */}

      {/* Sales Summary Pie (Wholesale vs Retail) */}
      <Card>
        <div className="px-6 py-4 border-b border-gray-200">
          <h3 className="text-lg font-medium text-gray-900">Sales Summary</h3>
        </div>
        <div className="px-6 py-4">
          <div className="h-56">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie dataKey="value" innerRadius={50} outerRadius={80} paddingAngle={3} data={[
                  { name: 'Wholesale', value: Number(reportData.overview.wholesaleSalesAmount || 0) },
                  { name: 'Retail', value: Number(reportData.overview.retailSalesAmount || 0) },
                ]}>
                  <Cell fill="#2563EB" />
                  <Cell fill="#10B981" />
                </Pie>
                <Legend verticalAlign="bottom" height={24} wrapperStyle={{ fontSize: 12 }} />
                <Tooltip formatter={(v) => formatCurrency(v)} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </Card>

      {/* Monthly Sales Trend (Area like Purchases) */}
      <Card>
    <div className="px-6 py-4 border-b border-gray-200">
      <h3 className="text-lg font-medium text-gray-900">Monthly Sales Trend</h3>
              </div>
    <div className="px-6 py-4">
      <div className="h-56">
        {reportData.sales?.monthlyTrend?.length ? (
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={reportData.sales.monthlyTrend} margin={{ top: 10, right: 24, left: -10, bottom: 0 }}>
              <defs>
                <linearGradient id="salesGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#10B981" stopOpacity={0.35}/>
                  <stop offset="95%" stopColor="#10B981" stopOpacity={0.05}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="period" tickFormatter={formatPeriodLabel} tick={{ fontSize: 11 }} />
              <YAxis tickFormatter={(v) => Math.round(v)} tick={{ fontSize: 11 }} width={60} />
              <Tooltip formatter={(v) => formatCurrency(v)} labelFormatter={(l) => l} cursor={{ stroke: '#94a3b8', strokeDasharray: '2 2' }} />
              <Area type="monotone" dataKey="amount" stroke="#10B981" fillOpacity={1} fill="url(#salesGradient)" strokeWidth={2} />
              <ReferenceLine y={0} stroke="#94a3b8" />
            </AreaChart>
          </ResponsiveContainer>
        ) : (
          <div className="flex h-full items-center justify-center text-gray-500">No monthly sales data available</div>
            )}
          </div>
        </div>
      </Card>
    </div>
  );

  const renderExpenseReport = () => (
    <div className="space-y-6">
      {/* Expense Summary */}
      <Card className="p-6 text-center">
        <p className="text-3xl font-bold text-red-600">{formatCurrency((reportData.expenses.expensesByCategory||[]).reduce((s,c)=>s+Number(c.amount||0),0) || reportData.expenses.totalExpenses)}</p>
        <p className="text-sm text-gray-600 mt-1">Total Expenses</p>
      </Card>

      {/* Expenses by Category */}
      <Card>
        <div className="px-6 py-4 border-b border-gray-200">
          <h3 className="text-lg font-medium text-gray-900">
            Expenses by Category
          </h3>
        </div>
        <div className="px-6 py-4">
            <div className="space-y-4">
              {reportData.expenses?.expensesByCategory?.map((category, index) => (
                <div key={index} className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium text-gray-900">
                      {category.category}
                    </span>
                    <span className="text-sm text-gray-500">
                      {formatCurrency(category.amount)}
                    </span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div
                      className="bg-red-500 h-2 rounded-full"
                      style={{ width: `${category.percentage}%` }}
                    ></div>
                  </div>
                  <div className="text-xs text-gray-500 text-right">
                    {category.percentage.toFixed(1)}%
                  </div>
                </div>
              )) || (
                <div className="text-center py-8 text-gray-500">
                  No expense category data available
                </div>
              )}
            </div>
        </div>
      </Card>

      {/* Monthly Expense Trend */}
      <Card>
        <div className="px-6 py-4 border-b border-gray-200">
          <h3 className="text-lg font-medium text-gray-900">
            Monthly Expense Trend
          </h3>
        </div>
        <div className="px-6 py-4">
          <div className="h-64 flex items-end justify-between space-x-4">
            {reportData.expenses?.monthlyExpenses?.map((month, index) => {
              const maxAmount = Math.max(
                ...(reportData.expenses?.monthlyExpenses || []).map(m => m.amount)
              );
              const height = (month.amount / maxAmount) * 100;
              return (
                <div key={index} className="flex-1 flex flex-col items-center">
                  <div
                    className="w-full bg-red-500 rounded-t"
                    style={{ height: `${height}%` }}
                    title={`${month.month}: ${formatCurrency(month.amount)}`}
                  ></div>
                  <div className="text-sm text-gray-500 mt-2">
                    {month.month}
                  </div>
                </div>
              );
            }) || (
              <div className="flex-1 flex items-center justify-center text-gray-500">
                No monthly expense data available
              </div>
            )}
          </div>
        </div>
      </Card>
    </div>
  );

  const renderProfitabilityReport = () => (
    <div className="space-y-6">
      {/* Profitability Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Card className="p-6 text-center">
          <p className="text-3xl font-bold text-green-600">
            {formatCurrency(reportData.profitability.grossProfit)}
          </p>
          <p className="text-sm text-gray-600 mt-1">Gross Profit</p>
          <p className="text-xs text-gray-500 mt-1">
            {formatPercent(reportData.profitability.grossProfitMargin)}% margin
          </p>
        </Card>
        <Card className="p-6 text-center">
          <p className="text-3xl font-bold text-blue-600">
            {formatCurrency(reportData.profitability.netProfit)}
          </p>
          <p className="text-sm text-gray-600 mt-1">Net Profit</p>
          <p className="text-xs text-gray-500 mt-1">
            {formatPercent(reportData.profitability.netProfitMargin)}% margin
          </p>
        </Card>
      </div>

      {/* Profit by Product */}
      <Card>
        <div className="px-6 py-4 border-b border-gray-200">
          <h3 className="text-lg font-medium text-gray-900">
            Profit by Product
          </h3>
        </div>
        <div className="px-6 py-4">
            <div className="space-y-4">
              {reportData.profitability?.profitByProduct?.map((product, index) => (
                <div key={index} className="p-4 bg-gray-50 rounded-lg">
                  <div className="flex items-center justify-between mb-2">
                    <span className="font-medium text-gray-900">
                      {product.product}
                    </span>
                    <span className="text-sm font-semibold text-green-600">
                      {formatPercent(product.margin)}% margin
                    </span>
                  </div>
                  <div className="grid grid-cols-3 gap-4 text-sm">
                    <div>
                      <span className="text-gray-500">Revenue:</span>
                      <span className="ml-2 font-medium">
                        {formatCurrency(product.revenue)}
                      </span>
                    </div>
                    <div>
                      <span className="text-gray-500">Cost:</span>
                      <span className="ml-2 font-medium">
                        {formatCurrency(product.cost)}
                      </span>
                    </div>
                    <div>
                      <span className="text-gray-500">Profit:</span>
                      <span className="ml-2 font-medium text-green-600">
                        {formatCurrency(product.profit)}
                      </span>
                    </div>
                  </div>
                </div>
              )) || (
                <div className="text-center py-8 text-gray-500">
                  No profit by product data available
                </div>
              )}
            </div>
        </div>
      </Card>

      {/* Profit Trend */}
      <Card>
        <div className="px-6 py-4 border-b border-gray-200">
          <h3 className="text-lg font-medium text-gray-900">Profit Trend</h3>
        </div>
        <div className="px-6 py-4">
          <div className="h-64 flex items-end justify-between space-x-4">
            {reportData.profitability?.profitTrend?.map((month, index) => {
              const maxProfit = Math.max(
                ...(reportData.profitability?.profitTrend || []).map(m => m.profit)
              );
              const height = (month.profit / maxProfit) * 100;
              return (
                <div key={index} className="flex-1 flex flex-col items-center">
                  <div
                    className="w-full bg-green-500 rounded-t"
                    style={{ height: `${height}%` }}
                    title={`${month.month}: ${formatCurrency(month.profit)}`}
                  ></div>
                  <div className="text-sm text-gray-500 mt-2">
                    {month.month}
                  </div>
                </div>
              );
            }) || (
              <div className="flex-1 flex items-center justify-center text-gray-500">
                No profit trend data available
              </div>
            )}
          </div>
        </div>
      </Card>
    </div>
  );

  // eslint-disable-next-line no-unused-vars
  const renderInventoryReport = () => (
    <div className="space-y-6">
      {/* Inventory Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card className="p-6 text-center">
          <p className="text-3xl font-bold text-blue-600">
            {formatCurrency(reportData.inventory.totalValue)}
          </p>
          <p className="text-sm text-gray-600 mt-1">Total Value</p>
        </Card>
        <Card className="p-6 text-center">
          <p className="text-3xl font-bold text-green-600">
            {reportData.inventory.totalItems.toLocaleString()}
          </p>
          <p className="text-sm text-gray-600 mt-1">Total Items</p>
        </Card>
        <Card className="p-6 text-center">
          <p className="text-3xl font-bold text-yellow-600">
            {reportData.inventory.lowStockItems}
          </p>
          <p className="text-sm text-gray-600 mt-1">Low Stock</p>
        </Card>
        <Card className="p-6 text-center">
          <p className="text-3xl font-bold text-red-600">
            {reportData.inventory.outOfStockItems}
          </p>
          <p className="text-sm text-gray-600 mt-1">Out of Stock</p>
        </Card>
      </div>

      {/* Inventory by Category */}
      <Card>
        <div className="px-6 py-4 border-b border-gray-200">
          <h3 className="text-lg font-medium text-gray-900">
            Inventory by Category
          </h3>
        </div>
        <div className="px-6 py-4">
            <div className="space-y-4">
              {reportData.inventory?.inventoryByCategory?.map((category, index) => (
                <div
                  key={index}
                  className="flex items-center justify-between p-4 bg-gray-50 rounded-lg"
                >
                  <div>
                    <p className="font-medium text-gray-900">
                      {category.category}
                    </p>
                    <p className="text-sm text-gray-500">
                      {category.quantity.toLocaleString()} items
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="font-semibold text-blue-600">
                      {formatCurrency(category.value)}
                    </p>
                  </div>
                </div>
              )) || (
                <div className="text-center py-8 text-gray-500">
                  No inventory category data available
                </div>
              )}
            </div>
        </div>
      </Card>
    </div>
  );

  // Purchase Report
  const renderPurchaseReport = () => {
    if (loading) {
      return (
        <Card>
          <div className="flex justify-center py-8">
            <LoadingSpinner size="md" text="Loading purchase report..." />
          </div>
        </Card>
      );
    }

    return (
      <div className="space-y-6">
        <Card>
          <div className="px-6 py-4 border-b border-gray-200">
            <h3 className="text-lg font-medium text-gray-900">Purchase Report</h3>
            <p className="text-sm text-gray-600">
              Daily, Monthly, and Yearly purchase analysis
            </p>
          </div>
          <div className="p-6">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-6">
              <div className="text-center">
                <div className="text-2xl font-bold text-blue-600">
                  {formatCurrency(reportData?.overview?.purchaseTotalAmount || 0)}
                </div>
                <div className="text-sm text-gray-600">Total Purchase Amount</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-green-600">
                  {reportData?.overview?.totalPurchases || 0}
                </div>
                <div className="text-sm text-gray-600">Total Purchase Count</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-green-700">
                  {formatCurrency(reportData?.overview?.purchasePaidAmount || 0)}
                </div>
                <div className="text-sm text-gray-600">Total Paid</div>
              </div>
              <div className="text-center">
                <div className={`text-2xl font-bold ${Number(reportData?.overview?.purchaseOutstanding||0) > 0 ? 'text-red-600' : 'text-gray-900'}`}>
                  {formatCurrency(reportData?.overview?.purchaseOutstanding || 0)}
                </div>
                <div className="text-sm text-gray-600">Outstanding Balance</div>
              </div>
            </div>
            <div className="mt-6">
              <h4 className="text-sm font-medium text-gray-700 mb-3">Monthly Trend</h4>
              <div className="h-56">
                {reportData.purchases?.monthlyTrend?.length ? (
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={reportData.purchases.monthlyTrend} margin={{ top: 10, right: 24, left: -10, bottom: 0 }}>
                      <defs>
                        <linearGradient id="purchGradient" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#3B82F6" stopOpacity={0.4}/>
                          <stop offset="95%" stopColor="#3B82F6" stopOpacity={0.05}/>
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} />
                      <XAxis dataKey="period" tickFormatter={formatPeriodLabel} tick={{ fontSize: 11 }} />
                      <YAxis tickFormatter={(v) => Math.round(v)} tick={{ fontSize: 11 }} width={60} />
                      <Tooltip formatter={(v) => formatCurrency(v)} labelFormatter={(l) => l} cursor={{ stroke: '#94a3b8', strokeDasharray: '2 2' }} />
                      <Area type="monotone" dataKey="amount" stroke="#2563EB" fillOpacity={1} fill="url(#purchGradient)" strokeWidth={2} />
                      <ReferenceLine y={0} stroke="#94a3b8" />
                    </AreaChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="flex h-full items-center justify-center text-gray-500">No trend data</div>
                )}
              </div>
            </div>
          </div>
        </Card>
      </div>
    );
  };

  // Vehicle Transport Report
  // eslint-disable-next-line no-unused-vars
  const renderVehicleReport = () => {
    if (loading) {
      return (
        <Card>
          <div className="flex justify-center py-8">
            <LoadingSpinner size="md" text="Loading vehicle report..." />
          </div>
        </Card>
      );
    }

    return (
      <div className="space-y-6">
        <Card>
          <div className="px-6 py-4 border-b border-gray-200">
            <h3 className="text-lg font-medium text-gray-900">Vehicle Transport Report</h3>
            <p className="text-sm text-gray-600">
              Vehicle-wise transport analysis and performance metrics
            </p>
          </div>
          <div className="p-6">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-6">
              <div className="text-center">
                <div className="text-2xl font-bold text-blue-600">0</div>
                <div className="text-sm text-gray-600">Total Vehicles</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-green-600">0</div>
                <div className="text-sm text-gray-600">Active Vehicles</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-purple-600">0</div>
                <div className="text-sm text-gray-600">Total Trips</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-orange-600">0</div>
                <div className="text-sm text-gray-600">Total Distance</div>
              </div>
            </div>
            <div className="text-center py-8 text-gray-500">
              Vehicle transport details and performance metrics will be displayed here
            </div>
          </div>
        </Card>
      </div>
    );
  };

  // Mortality Rate Analysis
  // eslint-disable-next-line no-unused-vars
  const renderMortalityReport = () => {
    if (loading) {
      return (
        <Card>
          <div className="flex justify-center py-8">
            <LoadingSpinner size="md" text="Loading mortality analysis..." />
          </div>
        </Card>
      );
    }

    return (
      <div className="space-y-6">
        <Card>
          <div className="px-6 py-4 border-b border-gray-200">
            <h3 className="text-lg font-medium text-gray-900">Mortality Rate Analysis</h3>
            <p className="text-sm text-gray-600">
              Analysis of mortality rates across purchases and sales
            </p>
          </div>
          <div className="p-6">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-6">
              <div className="text-center">
                <div className="text-2xl font-bold text-red-600">0%</div>
                <div className="text-sm text-gray-600">Overall Mortality Rate</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-orange-600">0</div>
                <div className="text-sm text-gray-600">Total Mortality Count</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-yellow-600">0%</div>
                <div className="text-sm text-gray-600">Purchase Mortality Rate</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-purple-600">0%</div>
                <div className="text-sm text-gray-600">Sales Mortality Rate</div>
              </div>
            </div>
            <div className="text-center py-8 text-gray-500">
              Mortality rate trends and detailed analysis will be displayed here
            </div>
          </div>
        </Card>
      </div>
    );
  };

  // Outstanding Reports - Receivables (Sales) and Payables (Purchases)
  const renderOutstandingReport = () => {
    if (loading) {
      return (
        <Card>
          <div className="flex justify-center py-8">
            <LoadingSpinner size="md" text="Loading outstanding reports..." />
          </div>
        </Card>
      );
    }

    // RECEIVABLES - Separate customers by type (wholesale/retail)
    console.log('Outstanding report - Raw customer data:', reportData?.outstanding?.customers);
    
    const wholesaleCustomers = (reportData?.outstanding?.customers || []).filter(c => 
      c.type === 'WHOLESALER' || c.buyerType === 'WHOLESALER'
    );
    const retailCustomers = (reportData?.outstanding?.customers || []).filter(c => 
      c.type === 'RETAILER' || c.buyerType === 'RETAILER'
    );
    const unknownTypeCustomers = (reportData?.outstanding?.customers || []).filter(c => 
      !c.type && !c.buyerType
    );

    console.log('Outstanding report - Customer breakdown:', {
      total: (reportData?.outstanding?.customers || []).length,
      wholesale: wholesaleCustomers.length,
      retail: retailCustomers.length,
      unknown: unknownTypeCustomers.length,
      wholesaleCustomers: wholesaleCustomers.map(c => ({ name: c.name, amount: c.amount, type: c.type, buyerType: c.buyerType })),
      retailCustomers: retailCustomers.map(c => ({ name: c.name, amount: c.amount, type: c.type, buyerType: c.buyerType })),
      unknownCustomers: unknownTypeCustomers.map(c => ({ name: c.name, amount: c.amount, type: c.type, buyerType: c.buyerType }))
    });

    const wholesaleTotal = wholesaleCustomers.reduce((sum, c) => sum + Number(c.amount || 0), 0);
    const retailTotal = retailCustomers.reduce((sum, c) => sum + Number(c.amount || 0), 0);
    const unknownTotal = unknownTypeCustomers.reduce((sum, c) => sum + Number(c.amount || 0), 0);
    const totalReceivables = wholesaleTotal + retailTotal + unknownTotal;
    
    console.log('Outstanding report - Calculated totals:', {
      wholesaleTotal,
      retailTotal,
      unknownTotal,
      totalReceivables,
      expectedTotal: 210900,
      matches: Math.abs(totalReceivables - 210900) < 1
    });

    // PAYABLES - Vendors
    const vendorsList = reportData?.outstanding?.vendors || [];
    const vendorTotal = vendorsList.reduce((sum, v) => sum + (v.amount || 0), 0);

    // Apply additional filters (vendor/buyer specific and date range)
    const applyAdditionalFilters = (data, type) => {
      let filtered = [...data];
      
      // Apply vendor filter
      if (selectedOutstandingVendor && type === 'vendor') {
        filtered = filtered.filter(item => String(item.id) === String(selectedOutstandingVendor));
      }
      
      // Apply buyer filter  
      if (selectedOutstandingBuyer && type === 'customer') {
        filtered = filtered.filter(item => String(item.id) === String(selectedOutstandingBuyer));
      }
      
      // Note: Date range filtering would require backend API changes to filter by transaction dates
      // For now, we'll show all outstanding amounts as they represent current balances
      
      return filtered;
    };





    // Filter data based on selection
    const getFilteredData = () => {
      let baseData, title, color, type;
      
      // If specific buyer/vendor is selected, show ledger entries
      if ((selectedOutstandingBuyer || selectedOutstandingVendor) && ledgerData) {
        const entity = selectedOutstandingBuyer 
          ? buyers.find(b => String(b.id) === String(selectedOutstandingBuyer))
          : vendors.find(v => String(v.id) === String(selectedOutstandingVendor));
        
        const entityName = entity?.name || entity?.customerName || entity?.vendorName || 'Selected Entity';
        title = `Outstanding Entries for ${entityName}`;
        color = selectedOutstandingBuyer ? 'blue' : 'orange';
        type = 'ledger';
        
        // Transform ledger entries to display format
        baseData = ledgerData.entries.map(entry => ({
          date: entry.date,
          debit: entry.debit || 0,
          credit: entry.credit || 0,
          balance: entry.balance || 0,
          // Keep original entry for reference
          originalEntry: entry
        }));
        
        const finalBalance = baseData.length > 0 ? baseData[baseData.length - 1].balance : 0;
        
        return { 
          title,
          data: baseData, 
          total: finalBalance, 
          color,
          type: 'ledger'
        };
      }
      
      // Otherwise use the filter type (existing logic for all outstanding)
      switch (outstandingFilter) {
        case 'wholesale':
          baseData = applyAdditionalFilters(wholesaleCustomers, 'customer');
          title = 'Wholesale Sales Outstanding (Receivables)';
          color = 'blue';
          type = 'receivable';
          break;
        case 'retail':
          baseData = applyAdditionalFilters(retailCustomers, 'customer');
          title = 'Retail Sales Outstanding (Receivables)';
          color = 'green';
          type = 'receivable';
          break;
        case 'vendors':
          baseData = applyAdditionalFilters(vendorsList, 'vendor');
          title = 'Vendor Outstanding (Payables)';
          color = 'orange';
          type = 'payable';
          break;
        case 'all':
        default:
          const filteredWholesale = applyAdditionalFilters(wholesaleCustomers, 'customer');
          const filteredRetail = applyAdditionalFilters(retailCustomers, 'customer');
          const filteredUnknown = applyAdditionalFilters(unknownTypeCustomers, 'customer');
          const filteredVendors = applyAdditionalFilters(vendorsList, 'vendor');
          
          baseData = [
            ...filteredWholesale.map(c => ({...c, category: 'Wholesale', type: 'Receivable'})),
            ...filteredRetail.map(c => ({...c, category: 'Retail', type: 'Receivable'})),
            ...filteredUnknown.map(c => ({...c, category: 'Other', type: 'Receivable'})),
            ...filteredVendors.map(v => ({...v, category: 'Vendor', type: 'Payable'}))
          ];
          title = 'All Outstanding (Receivables + Payables)';
          color = 'indigo';
          type = 'all';
          break;
      }
      
      const total = baseData.reduce((sum, item) => sum + (item.amount || 0), 0);
      
      // Add date range info to title if applied
      let titleSuffix = '';
      if (dateRange.startDate || dateRange.endDate) {
        const startStr = dateRange.startDate || 'Start';
        const endStr = dateRange.endDate || 'End';
        titleSuffix += ` (Date Range: ${startStr} to ${endStr})`;
      }
      
      return { 
        title: title + titleSuffix,
        data: baseData, 
        total, 
        color,
        type
      };
    };

    const filteredData = getFilteredData();



    // Enhanced CSV download with professional styling
    const csvDownloadEnhanced = (rows, filename, title, subtitle, reportType) => {
      if (!Array.isArray(rows) || rows.length === 0) { 
        alert('No data to export'); 
        return; 
      }
      
      const headers = Object.keys(rows[0]);
      
      // Determine header color based on report type
      const getHeaderColor = () => {
        if (reportType === 'payable') return '#FF6B35'; // Orange for payables
        if (reportType === 'receivable') return '#4CAF50'; // Green for receivables
        return '#2196F3'; // Blue for all
      };
      
      // Create HTML table with professional styling
      let htmlContent = `
        <html>
          <head>
            <meta charset="utf-8">
            <style>
              body { 
                font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; 
                padding: 20px;
                background-color: #f5f5f5;
              }
              .report-container {
                background-color: white;
                padding: 30px;
                border-radius: 8px;
                box-shadow: 0 2px 4px rgba(0,0,0,0.1);
              }
              .report-header {
                text-align: center;
                margin-bottom: 30px;
                border-bottom: 3px solid ${getHeaderColor()};
                padding-bottom: 20px;
              }
              .report-title {
                color: ${getHeaderColor()};
                font-size: 24px;
                font-weight: bold;
                margin-bottom: 10px;
                text-transform: uppercase;
              }
              .report-subtitle {
                color: #666;
                font-size: 14px;
                margin-bottom: 5px;
              }
              .report-date {
                color: #999;
                font-size: 12px;
              }
              table { 
                border-collapse: collapse; 
                width: 100%; 
                margin-top: 20px;
                font-size: 13px;
              }
              th { 
                background-color: ${getHeaderColor()}; 
                color: white; 
                padding: 12px 10px; 
                text-align: left; 
                border: 1px solid #ddd;
                font-weight: bold;
                font-size: 12px;
                text-transform: uppercase;
                letter-spacing: 0.5px;
              }
              td { 
                padding: 10px; 
                border: 1px solid #ddd; 
                text-align: left;
                vertical-align: middle;
              }
              tr:nth-child(even) { 
                background-color: #f9f9f9; 
              }
              tr:hover:not(:last-child) { 
                background-color: #f0f0f0; 
              }
              tr:last-child {
                background-color: #fff3cd;
                font-weight: bold;
                border-top: 3px solid ${getHeaderColor()};
              }
              tr:last-child td {
                font-weight: bold;
                font-size: 14px;
                padding: 12px 10px;
              }
              .amount { 
                text-align: right; 
                font-weight: 600; 
                color: #2e7d32;
                font-family: 'Courier New', monospace;
              }
              .sr-no {
                text-align: center;
                color: #666;
                font-weight: 500;
              }
              .type-badge {
                display: inline-block;
                padding: 4px 8px;
                border-radius: 4px;
                font-size: 11px;
                font-weight: bold;
                text-transform: uppercase;
              }
              .receivable {
                background-color: #e3f2fd;
                color: #1976d2;
              }
              .payable {
                background-color: #fff3e0;
                color: #f57c00;
              }
            </style>
          </head>
          <body>
            <div class="report-container">
              <div class="report-header">
                <div class="report-title">${title}</div>
                <div class="report-subtitle">Outstanding Report</div>
                <div class="report-date">${subtitle}</div>
                <div class="report-date">Generated on: ${new Date().toLocaleString('en-IN')}</div>
              </div>
              <table>
                <thead>
                  <tr>
      `;
      
      // Add headers
      headers.forEach(header => {
        htmlContent += `<th>${header}</th>`;
      });
      htmlContent += '</tr></thead><tbody>';
      
      // Add data rows with formatting
      rows.forEach((row) => {
        htmlContent += '<tr>';
        headers.forEach((header) => {
          let value = row[header];
          let cellClass = '';
          let formattedValue = value;
          
          // Format based on column type
          if (header.includes('Amount')) {
            cellClass = 'amount';
            if (typeof value === 'number') {
              formattedValue = '₹ ' + value.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
            }
          } else if (header === 'Sr. No.') {
            cellClass = 'sr-no';
          } else if (header === 'Type') {
            const typeClass = value === 'Receivable' ? 'receivable' : 'payable';
            formattedValue = `<span class="type-badge ${typeClass}">${value}</span>`;
          }
          
          htmlContent += `<td class="${cellClass}">${formattedValue}</td>`;
        });
        htmlContent += '</tr>';
      });
      
      htmlContent += `
                </tbody>
              </table>
            </div>
          </body>
        </html>
      `;
      
      // Create blob and download
      const blob = new Blob([htmlContent], { type: 'application/vnd.ms-excel' });
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = filename;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
    };

    return (
      <div className="space-y-6">
        {/* Summary Cards - Receivables and Payables */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
          {/* Receivables Section */}
          <Card className="p-6 border-l-4 border-green-500">
            <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
              <TrendingUp className="w-5 h-5 mr-2 text-green-600" />
              Receivables (Sales Outstanding)
            </h3>
            <div className="grid grid-cols-2 gap-4">
              <div className="cursor-pointer hover:bg-gray-50 p-3 rounded-lg transition" onClick={() => {
                handleFormFilterChange('selectedReport', 'outstanding');
                handleFormFilterChange('outstandingFilter', 'wholesale');
                handleSubmitFilters();
              }}>
                <div className="text-2xl font-bold text-blue-600">{formatCurrency(wholesaleTotal)}</div>
                <div className="text-xs text-gray-600 mt-1">Wholesale</div>
                <div className="text-xs text-gray-500">{wholesaleCustomers.length} buyers</div>
              </div>
              <div className="cursor-pointer hover:bg-gray-50 p-3 rounded-lg transition" onClick={() => {
                handleFormFilterChange('selectedReport', 'outstanding');
                handleFormFilterChange('outstandingFilter', 'retail');
                handleSubmitFilters();
              }}>
                <div className="text-2xl font-bold text-green-600">{formatCurrency(retailTotal)}</div>
                <div className="text-xs text-gray-600 mt-1">Retail</div>
                <div className="text-xs text-gray-500">{retailCustomers.length} buyers</div>
              </div>
            </div>
            <div className="mt-4 pt-4 border-t border-gray-200">
              <div className="flex justify-between items-center">
                <span className="text-sm font-medium text-gray-700">Total Receivables</span>
                <span className="text-xl font-bold text-green-700">{formatCurrency(totalReceivables)}</span>
              </div>
            </div>
          </Card>

          {/* Payables Section */}
          <Card className="p-6 border-l-4 border-orange-500">
            <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
              <TrendingDown className="w-5 h-5 mr-2 text-orange-600" />
              Payables (Vendor Outstanding)
            </h3>
            <div className="cursor-pointer hover:bg-gray-50 p-3 rounded-lg transition" onClick={() => {
              handleFormFilterChange('selectedReport', 'outstanding');
              handleFormFilterChange('outstandingFilter', 'vendors');
              handleSubmitFilters();
            }}>
              <div className="text-3xl font-bold text-orange-600">{formatCurrency(vendorTotal)}</div>
              <div className="text-sm text-gray-600 mt-2">Vendor Payables</div>
              <div className="text-xs text-gray-500 mt-1">{vendorsList.length} vendors</div>
            </div>
            <div className="mt-4 pt-4 border-t border-gray-200">
              <div className="flex justify-between items-center">
                <span className="text-sm font-medium text-gray-700">Total Payables</span>
                <span className="text-xl font-bold text-orange-700">{formatCurrency(vendorTotal)}</span>
              </div>
            </div>
          </Card>
        </div>

        {/* Net Position Card */}
        <Card className="p-6 bg-gradient-to-r from-indigo-50 to-purple-50 border-2 border-indigo-200">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">Net Position</h3>
              <p className="text-sm text-gray-600">Receivables - Payables</p>
            </div>
            <div className="text-right">
              <div className={`text-3xl font-bold ${(totalReceivables - vendorTotal) >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                {formatCurrency(Math.abs(totalReceivables - vendorTotal))}
              </div>
              <div className="text-sm text-gray-600 mt-1">
                {(totalReceivables - vendorTotal) >= 0 ? 'Net Receivable' : 'Net Payable'}
              </div>
            </div>
          </div>
        </Card>

        {/* Filtered Data Table */}
        <Card>
          <div className="px-6 py-4 border-b border-gray-200">
            <h3 className="text-lg font-medium text-gray-900">{filteredData.title}</h3>
          </div>
          
          <div className="p-6">
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    {filteredData.type === 'ledger' ? (
                      // Ledger view headers
                      <>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Date
                        </th>
                        <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Debit (₹)
                        </th>
                        <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Credit (₹)
                        </th>
                        <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Balance (₹)
                        </th>
                      </>
                    ) : (
                      // Outstanding summary view headers
                      <>
                        {outstandingFilter === 'all' && (
                          <>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                              Type
                            </th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                              Category
                            </th>
                          </>
                        )}
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          {outstandingFilter === 'vendors' ? 'Vendor Name' : 'Buyer Name'}
                        </th>
                        <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Outstanding Amount
                        </th>
                      </>
                    )}
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {loadingLedger ? (
                    <tr>
                      <td colSpan={filteredData.type === 'ledger' ? 4 : (outstandingFilter === 'all' ? 4 : 2)} className="px-6 py-8 text-center text-gray-500">
                        <LoadingSpinner size="sm" text="Loading ledger entries..." />
                      </td>
                    </tr>
                  ) : filteredData.data.map((item, idx) => (
                    <tr key={idx} className="hover:bg-gray-50">
                      {filteredData.type === 'ledger' ? (
                        // Ledger view rows
                        <>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                            {item.date ? (
                              Array.isArray(item.date) 
                                ? `${String(item.date[2]).padStart(2, '0')}/${String(item.date[1]).padStart(2, '0')}/${item.date[0]}`
                                : (new Date(item.date).toLocaleDateString('en-GB') !== 'Invalid Date' 
                                   ? new Date(item.date).toLocaleDateString('en-GB')
                                   : 'Invalid Date')
                            ) : 'Invalid Date'}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-right text-gray-900">
                            {item.debit > 0 ? formatCurrency(item.debit) : '-'}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-right text-gray-900">
                            {item.credit > 0 ? formatCurrency(item.credit) : '-'}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-right font-semibold text-gray-900">
                            {formatCurrency(item.balance)}
                          </td>
                        </>
                      ) : (
                        // Outstanding summary view rows
                        <>
                          {outstandingFilter === 'all' && (
                            <>
                              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                                <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                                  item.type === 'Receivable' ? 'bg-green-100 text-green-800' :
                                  item.type === 'Payable' ? 'bg-orange-100 text-orange-800' :
                                  'bg-gray-100 text-gray-800'
                                }`}>
                                  {item.type}
                                </span>
                              </td>
                              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                                <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                                  item.category === 'Wholesale' ? 'bg-blue-100 text-blue-800' :
                                  item.category === 'Retail' ? 'bg-green-100 text-green-800' :
                                  item.category === 'Vendor' ? 'bg-orange-100 text-orange-800' :
                                  'bg-gray-100 text-gray-800'
                                }`}>
                                  {item.category}
                                </span>
                              </td>
                            </>
                          )}
                          <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                            {item.name}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-right font-semibold text-gray-900">
                            {formatCurrency(item.amount)}
                          </td>
                        </>
                      )}
                    </tr>
                  ))}
                  {!loadingLedger && filteredData.data.length === 0 && (
                    <tr>
                      <td colSpan={filteredData.type === 'ledger' ? 4 : (outstandingFilter === 'all' ? 4 : 2)} className="px-6 py-8 text-center text-gray-500">
                        {filteredData.type === 'ledger' ? 'No ledger entries found for the selected date range' : 'No outstanding records found'}
                      </td>
                    </tr>
                  )}
                  {!loadingLedger && filteredData.data.length > 0 && (
                    <tr className="bg-gray-50 font-bold">
                      {filteredData.type === 'ledger' ? (
                        // Ledger totals row
                        <>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900" colSpan="3">
                            Final Balance ({filteredData.data.length} {filteredData.data.length === 1 ? 'entry' : 'entries'})
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-right text-gray-900">
                            {formatCurrency(filteredData.total)}
                          </td>
                        </>
                      ) : (
                        // Outstanding summary totals row
                        <>
                          {outstandingFilter === 'all' && (
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900" colSpan="2">
                              TOTAL
                            </td>
                          )}
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                            {filteredData.data.length} {filteredData.data.length === 1 ? 'record' : 'records'}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-right text-gray-900">
                            {formatCurrency(filteredData.total)}
                          </td>
                        </>
                      )}
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </Card>
      </div>
    );
  };

  const renderReport = () => {
    switch (selectedReport) {
      case 'overview':
        return renderBusinessOverview();
      case 'sales':
        return renderSalesReport();
      case 'purchases':
        return renderPurchaseReport();
      case 'outstanding':
        return renderOutstandingReport();
      default:
        return renderBusinessOverview(); // Default to business overview
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            Reports & Analytics
          </h1>
        </div>
      </div>

      {/* Controls */}
      <Card className="p-2">
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 xl:grid-cols-6 gap-2">
          <div className="sm:col-span-2 md:col-span-1 lg:col-span-2">
            <label className="block text-xs font-medium text-gray-700 mb-1">
              Report Type
            </label>
            <Select
              options={reportTypes}
              value={formFilters.selectedReport}
              onChange={(value) => handleFormFilterChange('selectedReport', value)}
              className="w-full"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-700 mb-1">
              Granularity
            </label>
            <Select
              options={[
                { value: 'daily', label: 'Daily' },
                { value: 'weekly', label: 'Weekly' },
                { value: 'monthly', label: 'Monthly' },
                { value: 'yearly', label: 'Yearly' },
                { value: 'custom', label: 'Custom' },
              ]}
              value={formFilters.granularity}
              onChange={handleFormGranularityChange}
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-700 mb-1">
              Start Date
            </label>
            <DatePicker
              value={formFilters.dateRange.startDate}
              onChange={value => handleFormDateRangeChange('startDate', value)}
              className="w-full"
              disabled={formFilters.granularity !== 'custom'}
              inputProps={{ 
                className: `w-full px-3 py-2 border rounded-md focus:ring-[#fdbd0a] focus:border-[#fdbd0a] ${formFilters.granularity !== 'custom' ? 'bg-gray-100 cursor-not-allowed' : ''}`,
                disabled: formFilters.granularity !== 'custom'
              }}
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-700 mb-1">
              End Date
            </label>
            <DatePicker
              value={formFilters.dateRange.endDate}
              onChange={value => handleFormDateRangeChange('endDate', value)}
              className="w-full"
              disabled={formFilters.granularity !== 'custom'}
              inputProps={{ 
                className: `w-full px-3 py-2 border rounded-md focus:ring-[#fdbd0a] focus:border-[#fdbd0a] ${formFilters.granularity !== 'custom' ? 'bg-gray-100 cursor-not-allowed' : ''}`,
                disabled: formFilters.granularity !== 'custom'
              }}
            />
          </div>
          {formFilters.selectedReport === 'purchases' && (
            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1">Vendor</label>
              <Select
                options={[
                  { value: '', label: 'All Vendors' },
                  ...vendors.map(v => ({ value: v.id, label: v.vendorName || v.name || `Vendor #${v.id}` }))
                ]}
                value={formFilters.selectedVendor}
                onChange={(value) => handleFormFilterChange('selectedVendor', value)}
              />
            </div>
          )}
          {formFilters.selectedReport !== 'purchases' && (
            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1">Buyer Type</label>
              <Select
                options={[
                  { value: 'ALL', label: 'All' },
                  { value: 'WHOLESALER', label: 'Wholesaler' },
                  { value: 'RETAILER', label: 'Retailer' }
                ]}
                value={formFilters.selectedBuyerType}
                onChange={(value) => handleFormFilterChange('selectedBuyerType', value)}
              />
            </div>
          )}
          {formFilters.selectedReport === 'sales' && (
            <>
              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">Buyer</label>
                <Select
                  options={[
                    { value: '', label: 'All Buyers' },
                    ...buyers
                      .filter(b => {
                        if (formFilters.selectedBuyerType === 'ALL') return true;
                        const buyerType = b.buyerType || b.type;
                        return buyerType === formFilters.selectedBuyerType;
                      })
                      .map(b => ({ value: b.id, label: b.name }))
                  ]}
                  value={formFilters.selectedCustomer}
                  onChange={(value) => handleFormFilterChange('selectedCustomer', value)}
                />
              </div>

            </>
          )}
          {formFilters.selectedReport === 'outstanding' && (
            <>
              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">Report Type</label>
                <Select
                  options={[
                    { value: 'all', label: 'All Outstanding' },
                    { value: 'wholesale', label: 'Wholesale Receivables' },
                    { value: 'retail', label: 'Retail Receivables' },
                    { value: 'vendors', label: 'Vendor Payables' }
                  ]}
                  value={formFilters.outstandingFilter}
                  onChange={(value) => handleFormFilterChange('outstandingFilter', value)}
                />
              </div>
              
              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">Specific Vendor</label>
                <Select
                  options={[
                    { value: '', label: 'All Vendors' },
                    ...vendors.map(v => ({ value: v.id, label: v.name || v.vendorName }))
                  ]}
                  value={formFilters.selectedOutstandingVendor}
                  onChange={(value) => {
                    handleFormFilterChange('selectedOutstandingVendor', value);
                    if (value) {
                      handleFormFilterChange('selectedOutstandingBuyer', ''); // Clear buyer when vendor is selected
                    }
                  }}
                  disabled={formFilters.selectedOutstandingBuyer !== ''}
                />
                {formFilters.selectedOutstandingBuyer && (
                  <div className="text-xs text-gray-500 mt-1">
                    Disabled - Clear buyer selection to enable
                  </div>
                )}
              </div>
              
              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">Specific Buyer</label>
                <Select
                  options={[
                    { value: '', label: 'All Buyers' },
                    ...buyers.map(b => ({ value: b.id, label: b.name || b.customerName }))
                  ]}
                  value={formFilters.selectedOutstandingBuyer}
                  onChange={(value) => {
                    handleFormFilterChange('selectedOutstandingBuyer', value);
                    if (value) {
                      handleFormFilterChange('selectedOutstandingVendor', ''); // Clear vendor when buyer is selected
                    }
                  }}
                  disabled={formFilters.selectedOutstandingVendor !== ''}
                />
                {formFilters.selectedOutstandingVendor && (
                  <div className="text-xs text-gray-500 mt-1">
                    Disabled - Clear vendor selection to enable
                  </div>
                )}
              </div>
            </>
          )}
          <div className="flex items-end gap-2 sm:col-span-2 md:col-span-1 lg:col-span-2">
            <Button 
              variant="outline" 
              className="flex-1 px-4 py-2 text-xs font-medium border-gray-300 text-gray-700 hover:bg-gray-50" 
              onClick={handleClearFilters}
            >
              Clear
            </Button>
            <Button 
              className="flex-1 px-4 py-2 text-xs font-medium bg-[#fdbd0a] text-[#601e00] hover:bg-[#e6a809] border-[#fdbd0a]" 
              onClick={handleSubmitFilters}
            >
              Apply Filters
            </Button>
          </div>
          
          <div className="flex items-end sm:col-span-2 md:col-span-1 lg:col-span-1 space-x-2">
            {appliedFilters.selectedReport === 'purchases' ? (
              <>
                <Button variant="outline" className="flex-1 px-4 py-2 text-xs font-medium" onClick={handleDownloadPurchases}>
                  Download Excel
                </Button>
              </>
            ) : appliedFilters.selectedReport === 'sales' ? (
              <>
                <Button variant="outline" className="flex-1 px-4 py-2 text-xs font-medium" onClick={handleDownloadSales}>
                  Download Excel
                </Button>
                {(appliedFilters.selectedSaleSource === 'retail' || appliedFilters.selectedSaleSource === 'all') && (
                  <Button variant="outline" className="flex-1 px-4 py-2 text-xs font-medium bg-red-50 hover:bg-red-100 text-red-700 border-red-200" onClick={handleDownloadSalesPDF}>
                    Download PDF
                  </Button>
                )}
              </>
            ) : appliedFilters.selectedReport === 'outstanding' ? (
              <>
                <Button variant="outline" className="flex-1 px-4 py-2 text-xs font-medium" onClick={handleDownloadOutstanding}>
                  Download Excel
                </Button>
              </>
            ) : null}
          </div>
          
        </div>
      </Card>

      {/* Report Content */}
      {renderReport()}
    </div>
  );
};

export default ReportsPage;
