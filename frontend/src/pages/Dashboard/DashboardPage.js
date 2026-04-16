/**
 * Dashboard Page Component
 */

import React, { useState, useEffect, useMemo } from 'react';
import SummaryCard from '../../components/dashboard/SummaryCard';
import { useNavigate } from 'react-router-dom';
import RecentTransactions from '../../components/dashboard/RecentTransactions';
import RecentSales from '../../components/dashboard/RecentSales';
import QuickActions from '../../components/dashboard/QuickActions';
import AddPaymentModal from '../../components/dashboard/AddPaymentModal';
import httpClient from '../../services/httpClient';
import { API_ENDPOINTS } from '../../services/apiEndpoints';
import vendorApi from '../../services/api/vendorApi';
import purchaseApi from '../../services/api/purchaseApi';
import salesApi from '../../services/api/salesApi';
import retailSalesApi from '../../services/api/retailSalesApi';
import customerApi from '../../services/api/customerApi';
import expenseApi from '../../services/api/expenseApi';
import { Pie, Line, Bar } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  ArcElement,
  Tooltip,
  Legend,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title,
} from 'chart.js';

// Register Chart.js components
ChartJS.register(
  ArcElement,
  Tooltip,
  Legend,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Title
);

const DashboardPage = () => {
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  // Date range state
  const [dateRange, setDateRange] = useState({
    startDate: new Date(new Date().getFullYear(), 0, 1), // Start of current year
    endDate: new Date(), // Today
  });

  // Expense categories for pie chart
  const [expenseCategories, setExpenseCategories] = useState([]);

  // Income categories for pie chart
  const [incomeCategories, setIncomeCategories] = useState({});

  // Performance data for charts
  const [performanceData, setPerformanceData] = useState({
    monthlyProfit: [],
    salesVsPurchase: [],
    monthlyLabels: [],
  });
  const [dashboardData, setDashboardData] = useState({
    summary: {},
    transactions: [],
  });
  const [salesSummary, setSalesSummary] = useState({
    wholesale: { totalAmount: 0, orderCount: 0, averageOrderValue: 0 },
    retail: { totalAmount: 0, orderCount: 0, averageOrderValue: 0 },
  });
  const [totals, setTotals] = useState({
    totalSalesCount: 0,
    totalSalesAmount: 0,
    totalExpenses: 0,
    totalOutstanding: 0,
    totalPurchasesCount: 0,
    totalPurchasesAmount: 0,
    totalSalesOutstanding: 0,
    totalPurchaseOutstanding: 0,
    netProfit: 0,
    monthlyExpenses: 0,
    dateRange: null,
  });

  // Recent transactions state
  const [recentTransactions, setRecentTransactions] = useState([]);

  // Recent sales state (separate from transactions)
  const [recentWholesaleSales, setRecentWholesaleSales] = useState([]);
  const [recentRetailSales, setRecentRetailSales] = useState([]);

  // Recent purchases state
  const [recentPurchases, setRecentPurchases] = useState([]);

  // Active sales tab state
  const [activeSalesTab, setActiveSalesTab] = useState('wholesale'); // 'wholesale' or 'retail'

  // Inventory management data
  const [inventoryData, setInventoryData] = useState({
    totalBirds: 0,
    mortalityRate: 0,
    feedStock: 0,
    medicineStock: 0,
  });

  // Health & Alerts data
  const [healthAlertsData, setHealthAlertsData] = useState({
    vaccinationDue: 0,
    healthAlerts: 0,
    feedLowAlert: false,
    medicineExpiryAlert: 0,
  });

  // View toggle state
  const [isLiveView, setIsLiveView] = useState(true);

  // Daily sales state
  const [dailySales, setDailySales] = useState({
    amount: 0,
    profit: 0,
    count: 0,
  });

  // Add Payment Modal state
  const [isAddPaymentModalOpen, setIsAddPaymentModalOpen] = useState(false);

  useEffect(() => {
    const fetchDashboardData = async () => {
      setLoading(true);

      // Helper functions for date processing (defined at top for global access)
      const parseDate = value => {
        if (Array.isArray(value) && value.length >= 3) {
          const [y, m, d, hh = 0, mm = 0, ss = 0] = value;
          return new Date(y, (m || 1) - 1, d, hh, mm, ss);
        }
        return new Date(value);
      };

      const mapDate = d => {
        if (Array.isArray(d)) {
          const [y, m, day] = d;
          return `${y}-${String(m).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
        }
        return d;
      };

      // Format date to dd/mm/yyyy
      const formatDisplayDate = dateValue => {
        let date;
        if (Array.isArray(dateValue) && dateValue.length >= 3) {
          const [y, m, d] = dateValue;
          date = new Date(y, (m || 1) - 1, d);
        } else {
          date = new Date(dateValue);
        }

        if (isNaN(date.getTime())) {
          return 'Invalid Date';
        }

        const day = String(date.getDate()).padStart(2, '0');
        const month = String(date.getMonth() + 1).padStart(2, '0');
        const year = date.getFullYear();
        return `${day}/${month}/${year}`;
      };

      // Extract customer name with multiple fallbacks
      const getCustomerName = (sale, saleType) => {
        // Enhanced debug: Log the complete sale object and key fields
        console.log(`Customer extraction for ${saleType} sale #${sale.id}:`, {
          fullSaleObject: sale,
          keyFields: {
            name: sale.name,
            buyerName: sale.buyerName,
            customerName: sale.customerName,
            customer: sale.customer,
            buyer: sale.buyer,
          },
        });

        // Try multiple possible field names for customer (prioritized based on common patterns)
        const possibleNames = [
          // High priority - most common fields based on API structure
          sale.name, // Direct name field (highest priority)
          sale.buyerName, // Direct buyer name
          sale.customerName, // Direct customer name

          // Nested customer/buyer objects
          sale.customer?.name, // Nested customer name
          sale.buyer?.name, // Nested buyer name
          sale.customer?.customerName,
          sale.buyer?.buyerName,

          // Alternative naming conventions
          sale.customer_name,
          sale.buyer_name,

          // Full name combinations
          sale.customer?.firstName && sale.customer?.lastName
            ? `${sale.customer.firstName} ${sale.customer.lastName}`
            : null,
          sale.buyer?.firstName && sale.buyer?.lastName
            ? `${sale.buyer.firstName} ${sale.buyer.lastName}`
            : null,
          sale.firstName && sale.lastName
            ? `${sale.firstName} ${sale.lastName}`
            : null,

          // Snake case variants
          sale.customer?.first_name && sale.customer?.last_name
            ? `${sale.customer.first_name} ${sale.customer.last_name}`
            : null,
          sale.buyer?.first_name && sale.buyer?.last_name
            ? `${sale.buyer.first_name} ${sale.buyer.last_name}`
            : null,
          sale.first_name && sale.last_name
            ? `${sale.first_name} ${sale.last_name}`
            : null,

          // Client fields
          sale.clientName,
          sale.client_name,
          sale.client?.name,

          // Company/business fields
          sale.companyName,
          sale.company_name,
          sale.businessName,
          sale.business_name,

          // Party fields (common in Indian business software)
          sale.partyName,
          sale.party_name,
          sale.party?.name,
          sale.party?.partyName,

          // Account fields
          sale.accountName,
          sale.account_name,
          sale.account?.name,

          // Vendor fields (sometimes customer stored as vendor)
          sale.vendorName,
          sale.vendor_name,
          sale.vendor?.name,

          // Other possible fields
          sale.fullName,
          sale.full_name,
        ];

        // Filter out null/undefined/empty values and find the first valid name
        const customerName = possibleNames.find(
          name =>
            name &&
            typeof name === 'string' &&
            name.trim() !== '' &&
            name.toLowerCase() !== 'null' &&
            name.toLowerCase() !== 'undefined'
        );

        if (customerName) {
          console.log(
            `Found customer name: "${customerName}" for ${saleType} sale #${sale.id}`
          );
          return customerName.trim();
        }

        console.log(
          `No customer name found for ${saleType} sale #${sale.id}, using fallback`
        );
        // If no customer name found, show the sale ID for identification
        return `${saleType === 'retail' ? 'Retail' : 'Wholesale'} Customer #${sale.id}`;
      };

      try {
        const resp = await httpClient.get(API_ENDPOINTS.REPORTS.DASHBOARD);
        const data = resp?.responseData || resp?.data || resp || {};
        const summary = {
          totalRevenue: data.totalSalesAmount ?? data.totalRevenue ?? 0,
          totalPurchases: data.totalPurchases ?? 0,
          netProfit: data.netProfit ?? 0,
          activeCustomers: data.activeCustomers ?? data.totalCustomers ?? 0,
          activeVendors: data.activeVendors ?? data.totalVendors ?? 0,
          monthlyExpenses: data.monthlyExpenses ?? data.totalExpenseAmount ?? 0,
        };
        // Fallback: if activeVendors not provided, count from vendors API
        if (!summary.activeVendors || Number.isNaN(summary.activeVendors)) {
          try {
            const vResp = await vendorApi.getAllVendors({
              page: 0,
              size: 1000,
            });
            const vList = Array.isArray(vResp?.data)
              ? vResp.data
              : Array.isArray(vResp?.data?.content)
                ? vResp.data.content
                : Array.isArray(vResp?.responseData)
                  ? vResp.responseData
                  : [];
            summary.activeVendors = vList.length;
          } catch {
            // keep default 0
          }
        }
        // Build recent transactions from purchases, wholesale sales, and retail sales
        let transactions = [];
        try {
          // Fetch recent purchases, wholesale sales, and retail sales
          const [pResp, wSalesResp, rSalesResp] = await Promise.all([
            purchaseApi
              .listPaginated({ page: 0, size: 10, sort: 'purchaseDate,DESC' })
              .catch(() => ({ data: { content: [] } })),
            salesApi.getAll().catch(() => ({ data: [] })),
            retailSalesApi.getAll().catch(() => ({ data: [] })),
          ]);

          const pList =
            pResp?.data?.content || pResp?.data || pResp?.content || [];
          const wSalesList =
            wSalesResp?.data?.content ||
            wSalesResp?.data ||
            wSalesResp?.responseData ||
            [];
          const rSalesList =
            rSalesResp?.data || rSalesResp?.responseData || rSalesResp || [];

          // Convert purchases to transaction format
          const purchaseTransactions = pList.map(p => ({
            id: `p-${p.id}`,
            type: 'purchase',
            description: `Purchase #${p.id}`,
            amount: Number(p.totalAmount || 0),
            date: mapDate(p.purchaseDate),
            timestamp: parseDate(p.purchaseDate),
            status:
              String(p.paymentStatus || 'PENDING').toLowerCase() === 'paid'
                ? 'completed'
                : String(p.paymentStatus || 'PENDING').toLowerCase() ===
                    'partial'
                  ? 'pending'
                  : 'pending',
            vendor: p.vendorName || p.vendor?.name || 'Unknown Vendor',
            category: 'Purchase',
            icon: '📦',
            color: '#ef4444',
          }));

          // Convert wholesale sales to transaction format
          const wholesaleTransactions = wSalesList.slice(0, 10).map(s => ({
            id: `ws-${s.id}`,
            type: 'wholesale_sale',
            description: `Wholesale Sale #${s.id}`,
            amount: Number(s.saleAmount || s.totalAmount || 0),
            date: mapDate(s.saleDate),
            timestamp: parseDate(s.saleDate),
            status:
              String(s.paymentStatus || 'PENDING').toLowerCase() === 'paid'
                ? 'completed'
                : String(s.paymentStatus || 'PENDING').toLowerCase() ===
                    'partial'
                  ? 'pending'
                  : 'pending',
            vendor: s.customerName || s.customer?.name || 'Unknown Customer',
            category: 'Wholesale Sale',
            icon: '🏪',
            color: '#10b981',
          }));

          // Convert retail sales to transaction format
          const retailTransactions = rSalesList.slice(0, 10).map(s => ({
            id: `rs-${s.id}`,
            type: 'retail_sale',
            description: `Retail Sale #${s.id}`,
            amount: Number(s.saleAmount || s.totalAmount || 0),
            date: mapDate(s.saleDate),
            timestamp: parseDate(s.saleDate),
            status:
              String(s.paymentStatus || 'PENDING').toLowerCase() === 'paid'
                ? 'completed'
                : String(s.paymentStatus || 'PENDING').toLowerCase() ===
                    'partial'
                  ? 'pending'
                  : 'pending',
            vendor: s.customerName || s.customer?.name || 'Walk-in Customer',
            category: 'Retail Sale',
            icon: '🛒',
            color: '#3b82f6',
          }));

          // Combine all transactions and sort by date (most recent first)
          const allTransactions = [
            ...purchaseTransactions,
            ...wholesaleTransactions,
            ...retailTransactions,
          ];
          transactions = allTransactions
            .sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp))
            .slice(0, 8); // Show top 8 most recent transactions
        } catch (error) {
          console.error('Error fetching recent transactions:', error);
        }

        // Set recent transactions state
        setRecentTransactions(transactions);

        // Only show actual purchase data - no vendor data mixing

        // Calculate real financial data from sales APIs
        let netProfit = 0;
        let monthlyExpenses = 0;
        let wholesaleRevenue = 0;
        let retailRevenue = 0;
        let totalSalesCount = 0;
        let totalPurchasesCount = 0;
        let totalExpenses = 0;
        let totalPurchasesAmount = 0;

        // Helper function to filter data by date range
        const filterByDateRange = (items, dateField) => {
          if (!Array.isArray(items)) return [];

          return items.filter(item => {
            const itemDate = parseDate(item[dateField]);
            return (
              itemDate >= dateRange.startDate && itemDate <= dateRange.endDate
            );
          });
        };

        const parseDate = value => {
          if (Array.isArray(value) && value.length >= 3) {
            const [y, m, d, hh = 0, mm = 0, ss = 0] = value;
            return new Date(y, (m || 1) - 1, d, hh, mm, ss);
          }
          return new Date(value);
        };

        // Declare variables for performance calculations
        let allPurchases = [];

        try {
          // Get all sales data and expenses for calculations
          const [
            wholesaleSalesResp,
            retailSalesResp,
            expensesResp,
            purchasesResp,
          ] = await Promise.all([
            salesApi.getAll().catch(() => ({ data: [] })),
            retailSalesApi.getAll().catch(() => ({ data: [] })),
            httpClient
              .get(API_ENDPOINTS.EXPENSES.BASE)
              .catch(() => ({ responseData: [] })),
            purchaseApi
              .listPaginated({ page: 0, size: 1000 })
              .catch(() => ({ data: { content: [] } })),
          ]);

          const allWholesaleSales =
            wholesaleSalesResp?.data?.content ||
            wholesaleSalesResp?.data ||
            wholesaleSalesResp?.responseData ||
            [];
          const allRetailSales =
            retailSalesResp?.data ||
            retailSalesResp?.responseData ||
            retailSalesResp ||
            [];
          const allExpenses =
            expensesResp?.responseData ||
            expensesResp?.data?.content ||
            expensesResp?.data ||
            [];
          allPurchases =
            purchasesResp?.data?.content ||
            purchasesResp?.data ||
            purchasesResp?.content ||
            [];

          // Filter data by date range
          const wholesaleSales = filterByDateRange(
            allWholesaleSales,
            'saleDate'
          );
          const retailSales = filterByDateRange(allRetailSales, 'saleDate');
          const expenses = filterByDateRange(allExpenses, 'expenseDate');

          console.log('Dashboard API Responses:', {
            expensesResp,
            expenses,
            expensesLength: Array.isArray(expenses)
              ? expenses.length
              : 'not array',
          });

          // Calculate total revenue from both wholesale and retail sales
          wholesaleRevenue = Array.isArray(wholesaleSales)
            ? wholesaleSales.reduce(
                (sum, sale) =>
                  sum + Number(sale.saleAmount || sale.totalAmount || 0),
                0
              )
            : 0;

          retailRevenue = Array.isArray(retailSales)
            ? retailSales.reduce(
                (sum, sale) =>
                  // For retail sales, use saleAmount like wholesale for consistency
                  sum + Number(sale.saleAmount || sale.totalAmount || 0),
                0
              )
            : 0;

          const totalSalesAmount = wholesaleRevenue + retailRevenue;
          totalSalesCount =
            (Array.isArray(wholesaleSales) ? wholesaleSales.length : 0) +
            (Array.isArray(retailSales) ? retailSales.length : 0);

          // Process recent sales data for display
          const processRecentSales = () => {
            console.log('=== RECENT SALES PROCESSING DEBUG ===');
            console.log('Raw API Data:', {
              wholesaleSalesResp,
              retailSalesResp,
              allWholesaleSales,
              allRetailSales,
              wholesaleSalesCount: allWholesaleSales.length,
              retailSalesCount: allRetailSales.length,
              sampleWholesale: allWholesaleSales.slice(0, 2),
              sampleRetail: allRetailSales.slice(0, 2),
            });

            // Process wholesale sales
            const recentWholesale = Array.isArray(allWholesaleSales)
              ? allWholesaleSales
                  .sort((a, b) => {
                    const dateA = parseDate(a.saleDate);
                    const dateB = parseDate(b.saleDate);
                    return dateB - dateA; // Most recent first
                  })
                  .slice(0, 5)
                  .map(sale => ({
                    id: sale.id,
                    description: `Wholesale Sale #${sale.id}`,
                    amount: Number(sale.saleAmount || sale.totalAmount || 0),
                    date: formatDisplayDate(sale.saleDate),
                    customer: getCustomerName(sale, 'wholesale'),
                    status:
                      String(sale.paymentStatus || 'PENDING').toLowerCase() ===
                      'paid'
                        ? 'Paid'
                        : 'Pending',
                    type: 'wholesale',
                  }))
              : [];

            // Process retail sales
            const recentRetail = Array.isArray(allRetailSales)
              ? allRetailSales
                  .sort((a, b) => {
                    const dateA = parseDate(a.saleDate);
                    const dateB = parseDate(b.saleDate);
                    return dateB - dateA; // Most recent first
                  })
                  .slice(0, 5)
                  .map(sale => ({
                    id: sale.id,
                    description: `Retail Sale #${sale.id}`,
                    amount: Number(sale.saleAmount || sale.totalAmount || 0),
                    date: formatDisplayDate(sale.saleDate),
                    customer: getCustomerName(sale, 'retail'),
                    status:
                      String(sale.paymentStatus || 'PENDING').toLowerCase() ===
                      'paid'
                        ? 'Paid'
                        : 'Pending',
                    type: 'retail',
                  }))
              : [];

            console.log('=== PROCESSED SALES DEBUG ===');
            console.log('Processed Sales Results:', {
              wholesaleSalesCount: allWholesaleSales.length,
              retailSalesCount: allRetailSales.length,
              recentWholesaleCount: recentWholesale.length,
              recentRetailCount: recentRetail.length,
              processedWholesale: recentWholesale,
              processedRetail: recentRetail,
            });

            return { recentWholesale, recentRetail };
          };

          const { recentWholesale, recentRetail } = processRecentSales();
          setRecentWholesaleSales(recentWholesale);
          setRecentRetailSales(recentRetail);

          // Process today's daily sales data
          const processTodaysSales = () => {
            const today = new Date().toISOString().split('T')[0]; // YYYY-MM-DD format

            // Filter retail sales for today
            const todaySales = Array.isArray(allRetailSales)
              ? allRetailSales.filter(sale => {
                  if (!sale.saleDate) return false;

                  // Handle array format from backend: [2025,10,11,0,0]
                  if (
                    Array.isArray(sale.saleDate) &&
                    sale.saleDate.length >= 3
                  ) {
                    const [year, month, day] = sale.saleDate;
                    const saleDate = `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
                    return saleDate === today;
                  }

                  // Handle string format
                  try {
                    const saleDate = parseDate(sale.saleDate);
                    const todayDate = new Date(today + 'T00:00:00');
                    return (
                      saleDate.getFullYear() === todayDate.getFullYear() &&
                      saleDate.getMonth() === todayDate.getMonth() &&
                      saleDate.getDate() === todayDate.getDate()
                    );
                  } catch (e) {
                    return false;
                  }
                })
              : [];

            const todayAmount = todaySales.reduce(
              (sum, sale) => sum + Number(sale.amount || sale.saleAmount || 0),
              0
            );
            const todayProfit = todaySales.reduce(
              (sum, sale) => sum + Number(sale.difference || sale.profit || 0),
              0
            );
            const todayCount = todaySales.length;

            console.log("Today's sales processing:", {
              today,
              todaySales: todaySales.length,
              todayAmount,
              todayProfit,
              todayCount,
              sampleSales: todaySales.slice(0, 2),
            });

            return {
              amount: todayAmount,
              profit: todayProfit,
              count: todayCount,
            };
          };

          const todaysSalesData = processTodaysSales();
          setDailySales(todaysSalesData);

          // Process recent purchases data for display
          const processRecentPurchases = () => {
            console.log('Processing Recent Purchases:', {
              purchasesCount: allPurchases.length,
              samplePurchase: allPurchases.slice(0, 1),
            });

            const recentPurchasesList = Array.isArray(allPurchases)
              ? allPurchases
                  .sort((a, b) => {
                    const dateA = parseDate(a.purchaseDate);
                    const dateB = parseDate(b.purchaseDate);
                    return dateB - dateA; // Most recent first
                  })
                  .slice(0, 5)
                  .map(purchase => ({
                    id: purchase.id,
                    description: `Purchase #${purchase.id}`,
                    amount: Number(purchase.totalAmount || 0),
                    date: formatDisplayDate(purchase.purchaseDate),
                    vendor: getVendorName(purchase),
                    status:
                      String(
                        purchase.paymentStatus || 'PENDING'
                      ).toLowerCase() === 'paid'
                        ? 'Paid'
                        : 'Pending',
                    type: 'purchase',
                  }))
              : [];

            return recentPurchasesList;
          };

          // Extract vendor name with multiple fallbacks
          const getVendorName = purchase => {
            console.log(`Vendor extraction for purchase:`, {
              purchaseId: purchase.id,
              availableFields: Object.keys(purchase),
              vendorName: purchase.vendorName,
              vendor: purchase.vendor,
              supplierName: purchase.supplierName,
              supplier: purchase.supplier,
            });

            const possibleNames = [
              purchase.vendorName,
              purchase.vendor?.name,
              purchase.vendor?.vendorName,
              purchase.vendor?.firstName && purchase.vendor?.lastName
                ? `${purchase.vendor.firstName} ${purchase.vendor.lastName}`
                : null,
              purchase.supplierName,
              purchase.supplier?.name,
              purchase.supplier?.firstName && purchase.supplier?.lastName
                ? `${purchase.supplier.firstName} ${purchase.supplier.lastName}`
                : null,
              purchase.name,
              purchase.firstName && purchase.lastName
                ? `${purchase.firstName} ${purchase.lastName}`
                : null,
            ];

            const vendorName = possibleNames.find(
              name => name && name.trim() !== ''
            );

            if (vendorName) {
              return vendorName;
            }

            return `Vendor #${purchase.id}`;
          };

          const recentPurchasesList = processRecentPurchases();
          setRecentPurchases(recentPurchasesList);

          // Add mock purchase data if no purchases found (for testing)
          if (recentPurchasesList.length === 0) {
            const mockPurchases = [
              {
                id: 'mock-p-1',
                description: 'Purchase #301',
                amount: 25000,
                date: '09/01/2025',
                vendor: 'ABC Feed Suppliers',
                status: 'Paid',
                type: 'purchase',
              },
              {
                id: 'mock-p-2',
                description: 'Purchase #302',
                amount: 18000,
                date: '08/01/2025',
                vendor: 'XYZ Equipment Co.',
                status: 'Pending',
                type: 'purchase',
              },
              {
                id: 'mock-p-3',
                description: 'Purchase #303',
                amount: 12000,
                date: '07/01/2025',
                vendor: 'PQR Medicine Store',
                status: 'Paid',
                type: 'purchase',
              },
            ];

            setRecentPurchases(mockPurchases);
            console.log('Added mock purchase data for testing');
          }

          // Add mock data if no sales found (for testing) - ALWAYS ADD FOR NOW TO TEST
          if (
            true ||
            (recentWholesale.length === 0 && recentRetail.length === 0)
          ) {
            console.log('=== ADDING MOCK DATA FOR TESTING ===');
            const mockWholesaleSales = [
              {
                id: 'mock-ws-1',
                description: 'Wholesale Sale #101',
                amount: 45000,
                date: '09/01/2025',
                name: 'ABC Distributors', // Primary name field (like in your API)
                customerName: 'ABC Distributors',
                buyerName: 'ABC Distributors',
                status: 'Paid',
                type: 'wholesale',
              },
              {
                id: 'mock-ws-2',
                description: 'Wholesale Sale #102',
                amount: 32000,
                date: '08/01/2025',
                name: 'XYZ Retailers', // Primary name field (like in your API)
                customerName: 'XYZ Retailers',
                buyerName: 'XYZ Retailers',
                status: 'Pending',
                type: 'wholesale',
              },
              {
                id: 'mock-ws-3',
                description: 'Wholesale Sale #103',
                amount: 28000,
                date: '07/01/2025',
                name: 'PQR Suppliers', // Primary name field (like in your API)
                customerName: 'PQR Suppliers',
                buyerName: 'PQR Suppliers',
                status: 'Paid',
                type: 'wholesale',
              },
            ];

            const mockRetailSales = [
              {
                id: 'mock-rs-1',
                description: 'Retail Sale #201',
                amount: 5500,
                date: '09/01/2025',
                name: 'Akash', // Primary name field (like in your API)
                customerName: 'Akash',
                buyerName: 'Akash',
                status: 'Paid',
                type: 'retail',
              },
              {
                id: 'mock-rs-2',
                description: 'Retail Sale #202',
                amount: 3200,
                date: '08/01/2025',
                name: 'Sharayu', // Primary name field (like in your API)
                customerName: 'Sharayu',
                buyerName: 'Sharayu',
                status: 'Paid',
                type: 'retail',
              },
              {
                id: 'mock-rs-3',
                description: 'Retail Sale #203',
                amount: 4800,
                date: '07/01/2025',
                name: 'Sahil', // Primary name field (like in your API)
                customerName: 'Sahil',
                buyerName: 'Sahil',
                status: 'Pending',
                type: 'retail',
              },
            ];

            setRecentWholesaleSales(mockWholesaleSales);
            setRecentRetailSales(mockRetailSales);
            console.log(
              'Added mock sales data with explicit customer names for testing'
            );
          }

          // Calculate net profit: Total Sales - Total Purchase - Expenses
          // This will be calculated after we have all the values

          // Filter purchases by date range
          const purchases = filterByDateRange(allPurchases, 'purchaseDate');

          if (Array.isArray(purchases)) {
            // Calculate monthly expenses from expenses in the selected date range
            const expensesFromExpenseTab = Array.isArray(expenses)
              ? expenses.reduce(
                  (sum, expense) => sum + Number(expense.amount || 0),
                  0
                )
              : 0;

            monthlyExpenses = expensesFromExpenseTab;

            // Calculate total purchases amount (filtered by date range)
            totalPurchasesAmount = purchases.reduce(
              (sum, p) => sum + Number(p.totalAmount || 0),
              0
            );
            totalPurchasesCount = purchases.length;

            // Total expenses = total purchases + expenses from expense tab
            totalExpenses = totalPurchasesAmount + monthlyExpenses;

            console.log('Dashboard Expense Calculation:', {
              totalPurchasesAmount,
              expensesFromExpenseTab,
              totalExpenses,
              purchasesCount: purchases.length,
              expensesCount: Array.isArray(expenses) ? expenses.length : 0,
              expensesData: expenses,
            });
          }

          // Calculate net profit: Total Sales - Total Expenses
          netProfit = totalSalesAmount - totalExpenses;

          // Update summary with calculated values
          summary.netProfit = netProfit;
          summary.monthlyExpenses = monthlyExpenses;

          // Process expense categories for pie chart
          const expenseCategoryData = {};
          expenses.forEach(expense => {
            const categoryName =
              expense.category?.categoryName ||
              expense.categoryName ||
              'Uncategorized';
            if (!expenseCategoryData[categoryName]) {
              expenseCategoryData[categoryName] = 0;
            }
            expenseCategoryData[categoryName] += Number(expense.amount || 0);
          });

          setExpenseCategories(expenseCategoryData);

          // Process income categories for pie chart
          const incomeCategoryData = {};

          // Add wholesale sales to income categories
          wholesaleSales.forEach(sale => {
            const categoryName = 'Wholesale Sales';
            if (!incomeCategoryData[categoryName]) {
              incomeCategoryData[categoryName] = 0;
            }
            incomeCategoryData[categoryName] += Number(
              sale.saleAmount || sale.totalAmount || 0
            );
          });

          // Add retail sales to income categories
          retailSales.forEach(sale => {
            const categoryName = 'Retail Sales';
            if (!incomeCategoryData[categoryName]) {
              incomeCategoryData[categoryName] = 0;
            }
            incomeCategoryData[categoryName] += Number(
              sale.saleAmount || sale.totalAmount || 0
            );
          });

          setIncomeCategories(incomeCategoryData);

          // If no income data found, add some mock data for testing
          if (Object.keys(incomeCategoryData).length === 0) {
            const mockIncomeData = {
              'Wholesale Sales': 150000,
              'Retail Sales': 75000,
            };
            setIncomeCategories(mockIncomeData);
            console.log('Added mock income data for testing:', mockIncomeData);
          }

          // Calculate inventory data (mock data for now - replace with actual API calls)
          // TODO: Replace with actual inventory API calls
          const calculateInventoryData = () => {
            // Mock data - replace with actual API calls to inventory endpoints
            const totalBirds = 2500; // This should come from bird inventory API
            const totalDeaths = 45; // This should come from mortality tracking API
            const mortalityRate =
              totalBirds > 0
                ? ((totalDeaths / totalBirds) * 100).toFixed(2)
                : 0;
            const feedStock = 1250; // This should come from feed inventory API
            const medicineStock = 85; // This should come from medicine inventory API

            return {
              totalBirds,
              mortalityRate: parseFloat(mortalityRate),
              feedStock,
              medicineStock,
            };
          };

          setInventoryData(calculateInventoryData());

          // Calculate health & alerts data (mock data for now - replace with actual API calls)
          // TODO: Replace with actual health monitoring API calls
          const calculateHealthAlertsData = () => {
            // Mock data - replace with actual API calls to health monitoring endpoints
            const vaccinationDue = 125; // Birds due for vaccination
            const healthAlerts = 3; // Active health alerts
            const feedLowAlert = inventoryData.feedStock < 500; // Feed low if < 500kg
            const medicineExpiryAlert = 2; // Medicines expiring soon

            return {
              vaccinationDue,
              healthAlerts,
              feedLowAlert,
              medicineExpiryAlert,
            };
          };

          setHealthAlertsData(calculateHealthAlertsData());

          // Calculate performance data for charts (last 6 months)
          const calculateMonthlyData = () => {
            const monthlyData = [];
            const labels = [];
            const currentDate = new Date();

            for (let i = 5; i >= 0; i--) {
              const monthDate = new Date(
                currentDate.getFullYear(),
                currentDate.getMonth() - i,
                1
              );
              const monthEnd = new Date(
                currentDate.getFullYear(),
                currentDate.getMonth() - i + 1,
                0
              );

              // Filter data for this month
              const monthSales = [...wholesaleSales, ...retailSales].filter(
                sale => {
                  const saleDate = parseDate(sale.saleDate);
                  return saleDate >= monthDate && saleDate <= monthEnd;
                }
              );

              const monthPurchases = allPurchases.filter(purchase => {
                const purchaseDate = parseDate(purchase.purchaseDate);
                return purchaseDate >= monthDate && purchaseDate <= monthEnd;
              });

              const monthExpenses = allExpenses.filter(expense => {
                const expenseDate = parseDate(expense.expenseDate);
                return expenseDate >= monthDate && expenseDate <= monthEnd;
              });

              const monthSalesTotal = monthSales.reduce(
                (sum, sale) => {
                  // Check if this is a retail sale by looking for retail-specific fields
                  // or by checking if it came from retailSales array
                  const isRetailSale = sale.paperRate !== undefined || 
                                     sale.minusRate !== undefined || 
                                     sale.lifRate !== undefined ||
                                     retailSales.some(rs => rs.id === sale.id);
                  
                  // Both wholesale and retail should use saleAmount for consistency
                  return sum + Number(sale.saleAmount || sale.totalAmount || 0);
                },
                0
              );
              const monthPurchasesTotal = monthPurchases.reduce(
                (sum, purchase) => sum + Number(purchase.totalAmount || 0),
                0
              );
              const monthExpensesTotal = monthExpenses.reduce(
                (sum, expense) => sum + Number(expense.amount || 0),
                0
              );
              const monthTotalExpenses =
                monthPurchasesTotal + monthExpensesTotal;
              const monthProfit = monthSalesTotal - monthTotalExpenses;

              labels.push(
                monthDate.toLocaleDateString('en-US', {
                  month: 'short',
                  year: '2-digit',
                })
              );
              monthlyData.push({
                sales: monthSalesTotal,
                purchases: monthPurchasesTotal,
                expenses: monthExpensesTotal,
                totalExpenses: monthTotalExpenses,
                profit: monthProfit,
              });
            }

            return { monthlyData, labels };
          };

          const { monthlyData, labels } = calculateMonthlyData();

          setPerformanceData({
            monthlyProfit: monthlyData.map(d => d.profit),
            salesVsPurchase: monthlyData,
            monthlyLabels: labels,
          });

          setTotals(prev => ({
            ...prev,
            totalSalesCount,
            totalSalesAmount: totalSalesAmount,
            totalExpenses,
            totalPurchasesCount,
            totalPurchasesAmount,
            netProfit: netProfit,
            monthlyExpenses: monthlyExpenses,
            dateRange: {
              startDate: dateRange.startDate,
              endDate: dateRange.endDate,
              displayText: formatDateRange(
                dateRange.startDate,
                dateRange.endDate
              ),
            },
          }));

          console.log('Financial calculations:', {
            totalSalesAmount,
            totalPurchasesAmount,
            totalExpenses,
            netProfit: `${totalSalesAmount} - ${totalExpenses} = ${netProfit}`,
            monthlyExpenses,
            wholesaleRevenue,
            retailRevenue,
            expensesFromExpenseTab: Array.isArray(expenses)
              ? expenses.reduce(
                  (sum, expense) => sum + Number(expense.amount || 0),
                  0
                )
              : 0,
            wholesaleSalesCount: Array.isArray(wholesaleSales)
              ? wholesaleSales.length
              : 0,
            retailSalesCount: Array.isArray(retailSales)
              ? retailSales.length
              : 0,
          });
        } catch (error) {
          console.error('Error calculating financial data:', error);
        }

        // Fetch outstanding totals from backend reports and then set state
        let totalOutstanding = 0;
        let totalSalesOutstanding = 0;
        let totalPurchaseOutstanding = 0;
        try {
          const [vOut, cOut] = await Promise.all([
            httpClient
              .get(API_ENDPOINTS.REPORTS.VENDOR_OUTSTANDING)
              .catch(() => ({})),
            httpClient
              .get(API_ENDPOINTS.REPORTS.CUSTOMER_OUTSTANDING)
              .catch(() => ({})),
          ]);
          const vMap = vOut?.responseData || vOut?.data || {};
          const cMap = cOut?.responseData || cOut?.data || {};
          const sumMap = m =>
            Object.values(m || {}).reduce(
              (s, v) => s + (typeof v === 'number' ? v : 0),
              0
            );
          totalPurchaseOutstanding = sumMap(vMap);
          totalSalesOutstanding = sumMap(cMap);
          totalOutstanding = totalPurchaseOutstanding + totalSalesOutstanding;
        } catch {}

        setTotals(prev => ({
          ...prev,
          totalOutstanding,
          totalSalesOutstanding,
          totalPurchaseOutstanding,
        }));
        setDashboardData({ summary, transactions });

        // Sales summaries (this month)
        try {
          const now = new Date();
          const startD = new Date(now.getFullYear(), now.getMonth(), 1);
          const endD = new Date(
            now.getFullYear(),
            now.getMonth() + 1,
            0,
            23,
            59,
            59
          );
          const toLocal = d =>
            new Date(d.getTime() - d.getTimezoneOffset() * 60000)
              .toISOString()
              .slice(0, 19);
          const start = toLocal(startD);
          const end = toLocal(endD);
          const [wResp, rResp] = await Promise.all([
            httpClient.get(API_ENDPOINTS.SALES.SUMMARY, {
              params: { startDate: start, endDate: end },
            }),
            httpClient.get(API_ENDPOINTS.RETAIL_SALES.SUMMARY, {
              params: { startDate: start, endDate: end },
            }),
          ]);
          const wData = wResp?.responseData || wResp?.data || {};
          const rData = rResp?.responseData || rResp?.data || {};
          let computed = {
            wholesale: {
              totalAmount: Number(wData.totalAmount || 0),
              orderCount: Number(wData.orderCount || 0),
              averageOrderValue: Number(wData.averageOrderValue || 0),
            },
            retail: {
              totalAmount: Number(rData.totalAmount || 0),
              orderCount: Number(rData.orderCount || 0),
              averageOrderValue: Number(rData.averageOrderValue || 0),
            },
          };

          // Fallback: compute from list APIs if zero
          if (
            (computed.wholesale.totalAmount === 0 &&
              computed.retail.totalAmount === 0) ||
            (Number.isNaN(computed.wholesale.totalAmount) &&
              Number.isNaN(computed.retail.totalAmount))
          ) {
            try {
              const [wListResp, rListResp] = await Promise.all([
                salesApi.listPaginated
                  ? salesApi.listPaginated({ page: 0, size: 1000 })
                  : httpClient.get(
                      `${API_ENDPOINTS.SALES.BASE}?page=0&size=1000`
                    ),
                retailSalesApi.listPaginated
                  ? retailSalesApi.listPaginated({ page: 0, size: 1000 })
                  : httpClient.get(
                      `${API_ENDPOINTS.RETAIL_SALES.BASE}?page=0&size=1000`
                    ),
              ]);
              const wItems =
                wListResp?.data?.content ||
                wListResp?.data ||
                wListResp?.content ||
                [];
              const rItems =
                rListResp?.data?.content ||
                rListResp?.data ||
                rListResp?.content ||
                [];
              const wTotal = wItems.reduce(
                (sum, s) => sum + Number(s.totalAmount || s.amount || 0),
                0
              );
              const rTotal = rItems.reduce(
                (sum, s) =>
                  // For retail sales, use saleAmount like wholesale for consistency
                  sum + Number(s.saleAmount || s.totalAmount || 0),
                0
              );
              const wCount = wItems.length;
              const rCount = rItems.length;
              computed = {
                wholesale: {
                  totalAmount: wTotal,
                  orderCount: wCount,
                  averageOrderValue: wCount ? wTotal / wCount : 0,
                },
                retail: {
                  totalAmount: rTotal,
                  orderCount: rCount,
                  averageOrderValue: rCount ? rTotal / rCount : 0,
                },
              };
            } catch {}
          }

          setSalesSummary(computed);
        } catch {
          // ignore sales summary errors to avoid blocking dashboard
        }

        // Ensure customers count visible using customer list if needed
        if (!summary.activeCustomers || Number.isNaN(summary.activeCustomers)) {
          try {
            const cResp = await customerApi.getAll({ page: 0, size: 1000 });
            const cList =
              cResp?.data?.content || cResp?.data || cResp?.responseData || [];
            summary.activeCustomers = Array.isArray(cList)
              ? cList.length
              : Number(summary.activeCustomers || 0);
          } catch {}
        }
      } catch (e) {
        setDashboardData({ summary: {}, transactions: [] });
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, [dateRange]);

  const formatCurrency = amount => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount || 0);
  };

  const formatDateRange = (startDate, endDate) => {
    const start = new Date(startDate);
    const end = new Date(endDate);

    // Helper function to format date as DD/MM/YYYY
    const formatDate = date => {
      const day = String(date.getDate()).padStart(2, '0');
      const month = String(date.getMonth() + 1).padStart(2, '0');
      const year = date.getFullYear();
      return `${day}/${month}/${year}`;
    };

    if (start.getFullYear() === end.getFullYear()) {
      if (
        start.getMonth() === 0 &&
        start.getDate() === 1 &&
        end.getMonth() === 11 &&
        end.getDate() === 31
      ) {
        return `Year ${start.getFullYear()}`;
      }
      return `${formatDate(start)} - ${formatDate(end)}`;
    }
    return `${formatDate(start)} - ${formatDate(end)}`;
  };

  const handleDateRangeChange = (newStartDate, newEndDate) => {
    setDateRange({
      startDate: newStartDate,
      endDate: newEndDate,
    });
  };

  // Predefined date ranges
  const predefinedRanges = [
    {
      label: 'This Year',
      startDate: new Date(new Date().getFullYear(), 0, 1),
      endDate: new Date(),
    },
    {
      label: 'Last Year',
      startDate: new Date(new Date().getFullYear() - 1, 0, 1),
      endDate: new Date(new Date().getFullYear() - 1, 11, 31),
    },
    {
      label: 'This Month',
      startDate: new Date(new Date().getFullYear(), new Date().getMonth(), 1),
      endDate: new Date(),
    },
    {
      label: 'Last Month',
      startDate: new Date(
        new Date().getFullYear(),
        new Date().getMonth() - 1,
        1
      ),
      endDate: new Date(new Date().getFullYear(), new Date().getMonth(), 0),
    },
    {
      label: 'Last 30 Days',
      startDate: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000),
      endDate: new Date(),
    },
  ];

  // Calculate net profit for display: Total Sales - Total Expenses
  const calculatedNetProfit =
    totals.netProfit ||
    (totals.totalSalesAmount || 0) - (totals.totalExpenses || 0);
  const isProfit = calculatedNetProfit >= 0.01; // Consider amounts less than 1 paisa as break-even

  // Pie chart data for expense categories
  const expensePieData = useMemo(() => {
    const categories = Object.keys(expenseCategories);
    const amounts = Object.values(expenseCategories);

    if (categories.length === 0) {
      return {
        labels: ['No Data'],
        datasets: [
          {
            data: [1],
            backgroundColor: ['#e5e7eb'],
            borderWidth: 0,
          },
        ],
      };
    }

    const colors = [
      '#ef4444',
      '#f97316',
      '#f59e0b',
      '#eab308',
      '#84cc16',
      '#22c55e',
      '#10b981',
      '#14b8a6',
      '#06b6d4',
      '#0ea5e9',
      '#3b82f6',
      '#6366f1',
      '#8b5cf6',
      '#a855f7',
      '#d946ef',
      '#ec4899',
      '#f43f5e',
    ];

    return {
      labels: categories,
      datasets: [
        {
          data: amounts,
          backgroundColor: colors.slice(0, categories.length),
          borderWidth: 2,
          borderColor: '#ffffff',
        },
      ],
    };
  }, [expenseCategories]);

  // Pie chart data for income categories
  const incomePieData = useMemo(() => {
    const categories = Object.keys(incomeCategories);
    const amounts = Object.values(incomeCategories);

    if (categories.length === 0) {
      return {
        labels: ['No Data'],
        datasets: [
          {
            data: [1],
            backgroundColor: ['#e5e7eb'],
            borderWidth: 0,
          },
        ],
      };
    }

    const incomeColors = [
      '#10b981',
      '#059669',
      '#047857',
      '#065f46',
      '#064e3b',
      '#22c55e',
      '#16a34a',
      '#15803d',
      '#166534',
      '#14532d',
      '#84cc16',
      '#65a30d',
      '#4d7c0f',
      '#365314',
      '#1a2e05',
    ];

    return {
      labels: categories,
      datasets: [
        {
          data: amounts,
          backgroundColor: incomeColors.slice(0, categories.length),
          borderWidth: 2,
          borderColor: '#ffffff',
        },
      ],
    };
  }, [incomeCategories]);

  const pieChartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'bottom',
        labels: {
          padding: 15,
          usePointStyle: true,
          font: { size: 11 },
        },
      },
      tooltip: {
        callbacks: {
          label: function (context) {
            const label = context.label || '';
            const value = formatCurrency(context.parsed);
            const total = context.dataset.data.reduce((a, b) => a + b, 0);
            const percentage = ((context.parsed / total) * 100).toFixed(1);
            return `${label}: ${value} (${percentage}%)`;
          },
        },
      },
    },
  };

  // Profit Trend Chart Configuration
  const profitTrendData = {
    labels: performanceData.monthlyLabels,
    datasets: [
      {
        label: 'Monthly Profit',
        data: performanceData.monthlyProfit,
        borderColor: '#fdbd0a',
        backgroundColor: 'rgba(253, 189, 10, 0.1)',
        borderWidth: 3,
        fill: true,
        tension: 0.4,
        pointBackgroundColor: '#fdbd0a',
        pointBorderColor: '#601e00',
        pointBorderWidth: 2,
        pointRadius: 5,
      },
    ],
  };

  const profitTrendOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: false },
      tooltip: {
        callbacks: {
          label: function (context) {
            return `Profit: ${formatCurrency(context.parsed.y)}`;
          },
        },
      },
    },
    scales: {
      y: {
        beginAtZero: true,
        grid: { color: '#f3f4f6' },
        ticks: {
          callback: function (value) {
            return formatCurrency(value);
          },
          font: { size: 10 },
        },
      },
      x: {
        grid: { display: false },
        ticks: { font: { size: 10 } },
      },
    },
  };

  // Sales vs Purchase Chart Configuration
  const salesVsPurchaseData = {
    labels: performanceData.monthlyLabels,
    datasets: [
      {
        label: 'Sales',
        data: performanceData.salesVsPurchase.map(d => d.sales),
        backgroundColor: '#3b82f6',
        borderColor: '#3b82f6',
        borderWidth: 1,
      },
      {
        label: 'Total Expenses',
        data: performanceData.salesVsPurchase.map(d => d.totalExpenses),
        backgroundColor: '#ef4444',
        borderColor: '#ef4444',
        borderWidth: 1,
      },
    ],
  };

  const salesVsPurchaseOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'top',
        labels: { font: { size: 11 } },
      },
      tooltip: {
        callbacks: {
          label: function (context) {
            return `${context.dataset.label}: ${formatCurrency(context.parsed.y)}`;
          },
        },
      },
    },
    scales: {
      y: {
        beginAtZero: true,
        grid: { color: '#f3f4f6' },
        ticks: {
          callback: function (value) {
            return formatCurrency(value);
          },
          font: { size: 10 },
        },
      },
      x: {
        grid: { display: false },
        ticks: { font: { size: 10 } },
      },
    },
  };

  const dateRangeText = totals.dateRange?.displayText || 'All Time';

  const summaryCards = [
    {
      title: `Total Purchase (${dateRangeText})`,
      value: formatCurrency(totals.totalPurchasesAmount || 0),
      change: null,
      changeType: 'positive',
      icon: (
        <svg
          className="w-6 h-6"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z"
          />
        </svg>
      ),
      onClick: () => navigate('/purchases'),
      group: 'secondary',
    },
    {
      title: `Total Sales (${dateRangeText})`,
      value: formatCurrency(totals.totalSalesAmount || 0),
      change: null,
      changeType: 'positive',
      icon: (
        <svg
          className="w-6 h-6"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M3 3v18h18M7 13l4 4 6-8"
          />
        </svg>
      ),
      onClick: () => navigate('/sales'),
      group: 'secondary',
    },
    {
      title: 'Total Outstanding',
      value: formatCurrency(totals.totalOutstanding || 0),
      change: null,
      changeType: 'positive',
      icon: (
        <svg
          className="w-6 h-6"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M12 8c-1.657 0-3 1.567-3 3.5S10.343 15 12 15s3-1.567 3-3.5S13.657 8 12 8z"
          />
        </svg>
      ),
      group: 'secondary',
    },
    {
      title: 'Sales Outstanding',
      value: formatCurrency(totals.totalSalesOutstanding || 0),
      change: null,
      changeType: 'positive',
      icon: (
        <svg
          className="w-6 h-6"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M3 3v18h18M7 13l4 4 6-8"
          />
        </svg>
      ),
      group: 'secondary',
    },
    {
      title: 'Purchase Outstanding',
      value: formatCurrency(totals.totalPurchaseOutstanding || 0),
      change: null,
      changeType: 'positive',
      icon: (
        <svg
          className="w-6 h-6"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z"
          />
        </svg>
      ),
      group: 'secondary',
    },
    {
      title: `Total Expenses (${dateRangeText})`,
      value: formatCurrency(
        totals.totalExpenses || dashboardData.summary.monthlyExpenses || 0
      ),
      change: null,
      changeType: 'negative',
      icon: (
        <svg
          className="w-6 h-6"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M9 7h6m0 10v-3m-3 3h.01M9 17h.01M9 14h.01M12 14h.01M15 11h.01M12 11h.01M9 11h.01M7 21h10a2 2 0 002-2V5a2 2 0 00-2-2H7a2 2 0 00-2 2v14a2 2 0 002 2z"
          />
        </svg>
      ),
      onClick: () => navigate('/expenses'),
      group: 'primary',
    },
    {
      title: `${isProfit ? 'Net Profit' : 'Net Loss'} (${dateRangeText})`,
      value: formatCurrency(Math.abs(calculatedNetProfit)),
      change: null,
      changeType: isProfit ? 'positive' : 'negative',
      cardColor: isProfit ? 'profit' : 'loss',
      icon: (
        <svg
          className="w-6 h-6"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d={
              isProfit
                ? 'M13 7h8m0 0v8m0-8l-8 8-4-4-6 6'
                : 'M17 7l-9.2 9.2M7 7v10h10'
            }
          />
        </svg>
      ),
      group: 'primary',
    },
    {
      title: 'Active Buyers',
      value: dashboardData.summary.activeCustomers || 0,
      change: null,
      changeType: 'positive',
      icon: (
        <svg
          className="w-6 h-6"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z"
          />
        </svg>
      ),
      onClick: () => navigate('/buyers'),
      group: 'secondary',
    },
    {
      title: 'Active Venders',
      value: dashboardData.summary.activeVendors || 0,
      change: null,
      changeType: 'positive',
      icon: (
        <svg
          className="w-6 h-6"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4"
          />
        </svg>
      ),
      onClick: () => navigate('/vendors'),
      group: 'secondary',
    },
    {
      title: `Monthly Expenses (${dateRangeText})`,
      value: formatCurrency(
        totals.monthlyExpenses || dashboardData.summary.monthlyExpenses || 0
      ),
      change: null,
      changeType: 'negative',
      icon: (
        <svg
          className="w-6 h-6"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M9 7h6m0 10v-3m-3 3h.01M9 17h.01M9 14h.01M12 14h.01M15 11h.01M12 11h.01M9 11h.01M7 21h10a2 2 0 002-2V5a2 2 0 00-2-2H7a2 2 0 00-2 2v14a2 2 0 002 2z"
          />
        </svg>
      ),
    },
    {
      title: "Today's Daily Sales",
      value: formatCurrency(dailySales.amount || 0),
      change: `${dailySales.count} entries • Profit: ${formatCurrency(dailySales.profit || 0)}`,
      changeType: 'positive',
      cardColor: 'daily-sales',
      icon: (
        <svg
          className="w-6 h-6"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"
          />
        </svg>
      ),
      onClick: () => navigate('/sales/daily'),
      group: 'primary',
    },
  ];

  return (
    <div className="min-h-screen bg-gray-50 p-4">
      <div className="max-w-7xl mx-auto space-y-4">
        {/* Compact Header with Date Filter */}
        <div className="bg-white rounded-lg shadow-sm border p-4">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
              <p className="text-sm text-gray-600 mt-1">
                Real-time insights for your poultry business
              </p>
            </div>

            {/* Date Filter */}
            <div className="flex flex-col sm:flex-row gap-2 items-end">
              <div className="flex gap-2 items-center">
                <input
                  type="date"
                  value={dateRange.startDate.toISOString().split('T')[0]}
                  onChange={e =>
                    handleDateRangeChange(
                      new Date(e.target.value),
                      dateRange.endDate
                    )
                  }
                  className="px-2 py-1 border border-gray-300 rounded text-xs bg-white text-gray-900"
                  style={{ colorScheme: 'light' }}
                />
                <span className="text-xs text-gray-500">to</span>
                <input
                  type="date"
                  value={dateRange.endDate.toISOString().split('T')[0]}
                  onChange={e =>
                    handleDateRangeChange(
                      dateRange.startDate,
                      new Date(e.target.value)
                    )
                  }
                  className="px-2 py-1 border border-gray-300 rounded text-xs bg-white text-gray-900"
                  style={{ colorScheme: 'light' }}
                />
              </div>
              <select
                onChange={e => {
                  const range = predefinedRanges[e.target.value];
                  if (range)
                    handleDateRangeChange(range.startDate, range.endDate);
                }}
                className="px-2 py-1 border-2 border-gray-300 rounded text-xs bg-white text-gray-900 font-medium focus:outline-none focus:ring-2 focus:ring-yellow-500 focus:border-yellow-500"
                defaultValue="0"
                style={{
                  colorScheme: 'light',
                  color: '#1f2937 !important',
                  backgroundColor: '#ffffff !important',
                }}
              >
                {predefinedRanges.map((range, index) => (
                  <option
                    key={index}
                    value={index}
                    style={{ color: '#1f2937', backgroundColor: '#ffffff' }}
                  >
                    {range.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Date Range Indicator and Manage Daily Updates Button - Same Line */}
          <div className="mt-3 flex justify-between items-center">
            {/* Date Range Indicator */}
            <div
              className="px-3 py-1 bg-yellow-50 border border-yellow-300 rounded-md inline-block"
              style={{ backgroundColor: '#fffbeb', borderColor: '#fdbd0a' }}
            >
              <span className="text-xs font-medium" style={{ color: '#601e00' }}>
                📅 {dateRangeText}
              </span>
            </div>

            {/* Manage Daily Updates Button */}
            <button
              onClick={() => navigate('/sales/daily')}
              className="px-4 py-2 text-white text-sm font-semibold rounded-lg shadow-md hover:shadow-lg focus:outline-none focus:ring-2 focus:ring-offset-2 transition-all duration-200 flex items-center gap-2"
              style={{ 
                backgroundColor: '#601e00',
                borderColor: '#fdbd0a',
                border: '2px solid #fdbd0a'
              }}
              onMouseEnter={(e) => {
                e.target.style.backgroundColor = '#fdbd0a';
                e.target.style.color = '#601e00';
              }}
              onMouseLeave={(e) => {
                e.target.style.backgroundColor = '#601e00';
                e.target.style.color = 'white';
              }}
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
              </svg>
              Manage Daily Updates
            </button>
          </div>
        </div>

        {/* Overview Section */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200">
          <div
            className="px-4 py-2 border-b border-gray-200"
            style={{ backgroundColor: '#fdbd0a' }}
          >
            <h2 className="text-lg font-semibold" style={{ color: '#601e00' }}>
              📊 Financial Overview
            </h2>
          </div>
          <div className="p-4">
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              {summaryCards
                .filter(c =>
                  [
                    'Total Purchase',
                    'Total Sales',
                    'Total Expenses',
                    'Net Profit',
                    'Net Loss',
                    "Today's Daily Sales",
                  ].some(
                    title =>
                      c.title.includes(title.split(' ')[1]) || c.title === title
                  )
                )
                .map((card, index) => (
                  <div
                    key={index}
                    className={`bg-white rounded-lg p-3 border-2 ${card.onClick ? 'cursor-pointer hover:shadow-md transition-shadow' : ''}`}
                    style={{ borderColor: '#fdbd0a' }}
                    onClick={card.onClick}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex-1">
                        <p
                          className="text-xs font-medium mb-1"
                          style={{ color: '#601e00' }}
                        >
                          {card.title.replace(` (${dateRangeText})`, '')}
                        </p>
                        {card.change && (
                          <p className="text-xs text-gray-600 mt-1">
                            {card.change}
                          </p>
                        )}
                        <p
                          className={`text-lg font-bold ${card.cardColor === 'profit' ? 'text-green-700' : card.cardColor === 'loss' ? 'text-red-700' : card.cardColor === 'daily-sales' ? 'text-yellow-700' : ''}`}
                          style={{
                            color:
                              card.cardColor === 'profit'
                                ? '#16a34a'
                                : card.cardColor === 'loss'
                                  ? '#dc2626'
                                  : card.cardColor === 'daily-sales'
                                    ? '#601e00'
                                    : '#601e00',
                          }}
                        >
                          {card.value}
                        </p>
                      </div>
                      <div
                        className="w-8 h-8 rounded-lg flex items-center justify-center"
                        style={{
                          backgroundColor:
                            card.cardColor === 'profit'
                              ? '#dcfce7'
                              : card.cardColor === 'loss'
                                ? '#fef2f2'
                                : card.cardColor === 'daily-sales'
                                  ? '#fdbd0a'
                                  : '#fffbeb',
                          color:
                            card.cardColor === 'profit'
                              ? '#16a34a'
                              : card.cardColor === 'loss'
                                ? '#dc2626'
                                : card.cardColor === 'daily-sales'
                                  ? '#601e00'
                                  : '#601e00',
                        }}
                      >
                        {card.icon}
                      </div>
                    </div>
                  </div>
                ))}
            </div>
          </div>
        </div>

        {/* Performance & Trends Section */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {/* Profit Trend Chart */}
          <div className="bg-white rounded-lg shadow-sm border border-gray-200">
            <div
              className="px-4 py-2 border-b border-gray-200"
              style={{ backgroundColor: '#fffbeb' }}
            >
              <h3
                className="text-md font-semibold"
                style={{ color: '#601e00' }}
              >
                📈 Profit Trend (6 Months)
              </h3>
            </div>
            <div className="p-4">
              <div className="h-48">
                <Line data={profitTrendData} options={profitTrendOptions} />
              </div>
            </div>
          </div>

          {/* Sales vs Expenses Chart */}
          <div className="bg-white rounded-lg shadow-sm border border-gray-200">
            <div
              className="px-4 py-2 border-b border-gray-200"
              style={{ backgroundColor: '#fffbeb' }}
            >
              <h3
                className="text-md font-semibold"
                style={{ color: '#601e00' }}
              >
                📊 Sales vs Expenses
              </h3>
            </div>
            <div className="p-4">
              <div className="h-48">
                <Bar
                  data={salesVsPurchaseData}
                  options={salesVsPurchaseOptions}
                />
              </div>
            </div>
          </div>
        </div>

        {/* Outstanding & Active Section */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          {/* Outstanding Section */}
          <div className="lg:col-span-2 bg-white rounded-lg shadow-sm border border-gray-200">
            <div
              className="px-4 py-2 border-b border-gray-200"
              style={{ backgroundColor: '#fdbd0a' }}
            >
              <h2
                className="text-lg font-semibold"
                style={{ color: '#601e00' }}
              >
                💰 Outstanding Amounts
              </h2>
            </div>
            <div className="p-4">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {summaryCards
                  .filter(c => c.title.includes('Outstanding'))
                  .map((card, index) => (
                    <div
                      key={index}
                      className="bg-white rounded-lg p-3 border-2"
                      style={{
                        borderColor: '#fdbd0a',
                        backgroundColor: '#fffbeb',
                      }}
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex-1">
                          <p
                            className="text-xs font-medium mb-1"
                            style={{ color: '#601e00' }}
                          >
                            {card.title}
                          </p>
                          <p
                            className="text-lg font-bold"
                            style={{ color: '#601e00' }}
                          >
                            {card.value}
                          </p>
                        </div>
                        <div
                          className="w-8 h-8 rounded-lg flex items-center justify-center"
                          style={{
                            backgroundColor: '#fdbd0a',
                            color: '#601e00',
                          }}
                        >
                          {card.icon}
                        </div>
                      </div>
                    </div>
                  ))}
              </div>
            </div>
          </div>

          {/* Active Buyers & Vendors */}
          <div className="bg-white rounded-lg shadow-sm border border-gray-200">
            <div
              className="px-4 py-2 border-b border-gray-200"
              style={{ backgroundColor: '#fdbd0a' }}
            >
              <h2
                className="text-lg font-semibold"
                style={{ color: '#601e00' }}
              >
                👥 Active Partners
              </h2>
            </div>
            <div className="p-4 space-y-3">
              {summaryCards
                .filter(c => c.title.includes('Active'))
                .map((card, index) => (
                  <div
                    key={index}
                    className="bg-white rounded-lg p-3 border-2 cursor-pointer transition-colors hover:shadow-md"
                    style={{
                      borderColor: '#fdbd0a',
                      backgroundColor: '#fffbeb',
                    }}
                    onClick={card.onClick}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex-1">
                        <p
                          className="text-xs font-medium mb-1"
                          style={{ color: '#601e00' }}
                        >
                          {card.title}
                        </p>
                        <p
                          className="text-xl font-bold"
                          style={{ color: '#601e00' }}
                        >
                          {card.value}
                        </p>
                      </div>
                      <div
                        className="w-8 h-8 rounded-lg flex items-center justify-center"
                        style={{ backgroundColor: '#fdbd0a', color: '#601e00' }}
                      >
                        {card.icon}
                      </div>
                    </div>
                  </div>
                ))}
            </div>
          </div>
        </div>

        {/* Analytics Section */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {/* Expense Distribution */}
          {Object.keys(expenseCategories).length > 0 && (
            <div className="bg-white rounded-lg shadow-sm border border-gray-200">
              <div
                className="px-4 py-2 border-b border-gray-200"
                style={{ backgroundColor: '#fdbd0a' }}
              >
                <h3
                  className="text-md font-semibold"
                  style={{ color: '#601e00' }}
                >
                  🥧 Expense Distribution
                </h3>
              </div>
              <div className="p-4">
                <div className="h-48">
                  <Pie data={expensePieData} options={pieChartOptions} />
                </div>
              </div>
            </div>
          )}

          {/* Recent Sales with Tabs */}
          <div className="bg-white rounded-lg shadow-sm border border-gray-200">
            <div
              className="px-4 py-2 border-b border-gray-200"
              style={{ backgroundColor: '#fdbd0a' }}
            >
              <div className="flex items-center justify-between">
                <h3
                  className="text-md font-semibold"
                  style={{ color: '#601e00' }}
                >
                  💰 Recent Sales
                </h3>
                <button
                  onClick={() => navigate('/sales')}
                  className="text-xs px-2 py-1 rounded border hover:shadow-sm transition-colors"
                  style={{
                    borderColor: '#fdbd0a',
                    color: '#601e00',
                    backgroundColor: '#fffbeb',
                  }}
                >
                  View All
                </button>
              </div>
            </div>

            {/* Tab Navigation */}
            <div className="px-4 pt-3 pb-0">
              <div className="flex space-x-1">
                <button
                  onClick={() => setActiveSalesTab('wholesale')}
                  className={`px-3 py-2 text-xs font-medium rounded-t-lg transition-colors ${
                    activeSalesTab === 'wholesale'
                      ? 'text-white'
                      : 'hover:bg-gray-100'
                  }`}
                  style={{
                    backgroundColor:
                      activeSalesTab === 'wholesale'
                        ? '#3b82f6'
                        : 'transparent',
                    color: activeSalesTab === 'wholesale' ? 'white' : '#601e00',
                    borderBottom:
                      activeSalesTab === 'wholesale'
                        ? 'none'
                        : '1px solid #e5e7eb',
                  }}
                >
                  🏪 Wholesale ({recentWholesaleSales.length})
                </button>
                <button
                  onClick={() => setActiveSalesTab('retail')}
                  className={`px-3 py-2 text-xs font-medium rounded-t-lg transition-colors ${
                    activeSalesTab === 'retail'
                      ? 'text-white'
                      : 'hover:bg-gray-100'
                  }`}
                  style={{
                    backgroundColor:
                      activeSalesTab === 'retail' ? '#10b981' : 'transparent',
                    color: activeSalesTab === 'retail' ? 'white' : '#601e00',
                    borderBottom:
                      activeSalesTab === 'retail'
                        ? 'none'
                        : '1px solid #e5e7eb',
                  }}
                >
                  🛒 Retail ({recentRetailSales.length})
                </button>
              </div>
            </div>

            {/* Tab Content */}
            <div className="p-4 pt-3">
              {activeSalesTab === 'wholesale' && (
                <div className="space-y-3">
                  {recentWholesaleSales.slice(0, 5).map(sale => (
                    <div
                      key={`ws-${sale.id}`}
                      className="flex items-center justify-between p-3 bg-blue-50 border border-blue-200 rounded-lg hover:shadow-sm transition-all duration-200"
                    >
                      <div className="flex items-center space-x-3">
                        <div className="w-8 h-8 rounded-full bg-blue-500 flex items-center justify-center">
                          <span className="text-white text-sm font-bold">
                            🏪
                          </span>
                        </div>
                        <div>
                          <p className="text-sm font-semibold text-gray-900">
                            {sale.description}
                          </p>
                          <p className="text-xs text-gray-500">
                            {sale.customer}
                          </p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="text-sm font-bold text-green-600">
                          +{formatCurrency(sale.amount)}
                        </p>
                        <p className="text-xs text-gray-400">{sale.date}</p>
                      </div>
                    </div>
                  ))}
                  {recentWholesaleSales.length === 0 && (
                    <div className="text-center py-8">
                      <div className="w-12 h-12 mx-auto bg-blue-100 rounded-full flex items-center justify-center mb-3">
                        <span className="text-blue-600 text-xl">🏪</span>
                      </div>
                      <p className="text-sm text-gray-500">
                        No wholesale sales
                      </p>
                    </div>
                  )}
                </div>
              )}

              {activeSalesTab === 'retail' && (
                <div className="space-y-3">
                  {recentRetailSales.slice(0, 5).map(sale => (
                    <div
                      key={`rs-${sale.id}`}
                      className="flex items-center justify-between p-3 bg-green-50 border border-green-200 rounded-lg hover:shadow-sm transition-all duration-200"
                    >
                      <div className="flex items-center space-x-3">
                        <div className="w-8 h-8 rounded-full bg-green-500 flex items-center justify-center">
                          <span className="text-white text-sm font-bold">
                            🛒
                          </span>
                        </div>
                        <div>
                          <p className="text-sm font-semibold text-gray-900">
                            {sale.description}
                          </p>
                          <p className="text-xs text-gray-500">
                            {sale.customer}
                          </p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="text-sm font-bold text-green-600">
                          +{formatCurrency(sale.amount)}
                        </p>
                        <p className="text-xs text-gray-400">{sale.date}</p>
                      </div>
                    </div>
                  ))}
                  {recentRetailSales.length === 0 && (
                    <div className="text-center py-8">
                      <div className="w-12 h-12 mx-auto bg-green-100 rounded-full flex items-center justify-center mb-3">
                        <span className="text-green-600 text-xl">🛒</span>
                      </div>
                      <p className="text-sm text-gray-500">No retail sales</p>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Quick Actions & Recent Purchases Section */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {/* Quick Actions */}
          <div className="bg-white rounded-lg shadow-sm border border-gray-200">
            <div
              className="px-4 py-2 border-b border-gray-200"
              style={{ backgroundColor: '#fdbd0a' }}
            >
              <h2
                className="text-lg font-semibold"
                style={{ color: '#601e00' }}
              >
                ⚡ Quick Actions
              </h2>
            </div>
            <div className="p-4">
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                <button
                  onClick={() => navigate('/purchases/new')}
                  className="p-3 border-2 rounded-lg transition-colors text-center hover:shadow-md"
                  style={{
                    backgroundColor: '#fffbeb',
                    borderColor: '#fdbd0a',
                    color: '#601e00',
                  }}
                >
                  <div className="mb-1" style={{ color: '#601e00' }}>
                    📦
                  </div>
                  <span className="text-xs font-medium">New Purchase</span>
                </button>
                <button
                  onClick={() => navigate('/sales/new')}
                  className="p-3 border-2 rounded-lg transition-colors text-center hover:shadow-md"
                  style={{
                    backgroundColor: '#fffbeb',
                    borderColor: '#fdbd0a',
                    color: '#601e00',
                  }}
                >
                  <div className="mb-1" style={{ color: '#601e00' }}>
                    💰
                  </div>
                  <span className="text-xs font-medium">New Sale</span>
                </button>
                <button
                  onClick={() => setIsAddPaymentModalOpen(true)}
                  className="p-3 border-2 rounded-lg transition-colors text-center hover:shadow-md"
                  style={{
                    backgroundColor: '#fffbeb',
                    borderColor: '#fdbd0a',
                    color: '#601e00',
                  }}
                >
                  <div className="mb-1" style={{ color: '#601e00' }}>
                    💳
                  </div>
                  <span className="text-xs font-medium">Add Payment</span>
                </button>
                <button
                  onClick={() => navigate('/vendors/new')}
                  className="p-3 border-2 rounded-lg transition-colors text-center hover:shadow-md"
                  style={{
                    backgroundColor: '#fffbeb',
                    borderColor: '#fdbd0a',
                    color: '#601e00',
                  }}
                >
                  <div className="mb-1" style={{ color: '#601e00' }}>
                    👥
                  </div>
                  <span className="text-xs font-medium">Add Vendor</span>
                </button>
                <button
                  onClick={() => navigate('/customers/new')}
                  className="p-3 border-2 rounded-lg transition-colors text-center hover:shadow-md sm:col-span-1"
                  style={{
                    backgroundColor: '#fffbeb',
                    borderColor: '#fdbd0a',
                    color: '#601e00',
                  }}
                >
                  <div className="mb-1" style={{ color: '#601e00' }}>
                    👤
                  </div>
                  <span className="text-xs font-medium">Add Buyers</span>
                </button>
              </div>
            </div>
          </div>

          {/* Recent Purchases */}
          <div className="bg-white rounded-lg shadow-sm border border-gray-200">
            <div
              className="px-4 py-2 border-b border-gray-200"
              style={{ backgroundColor: '#fdbd0a' }}
            >
              <div className="flex items-center justify-between">
                <h3
                  className="text-md font-semibold"
                  style={{ color: '#601e00' }}
                >
                  📦 Recent Purchases
                </h3>
                <button
                  onClick={() => navigate('/purchases')}
                  className="text-xs px-2 py-1 rounded border hover:shadow-sm transition-colors"
                  style={{
                    borderColor: '#fdbd0a',
                    color: '#601e00',
                    backgroundColor: '#fffbeb',
                  }}
                >
                  View All
                </button>
              </div>
            </div>
            <div className="p-4">
              <div className="space-y-3">
                {recentPurchases.slice(0, 5).map(purchase => (
                  <div
                    key={purchase.id}
                    className="flex items-center justify-between p-3 bg-red-50 border border-red-200 rounded-lg hover:shadow-sm transition-all duration-200"
                  >
                    <div className="flex items-center space-x-3">
                      <div className="w-8 h-8 rounded-full bg-red-500 flex items-center justify-center">
                        <span className="text-white text-sm font-bold">📦</span>
                      </div>
                      <div>
                        <p className="text-sm font-semibold text-gray-900">
                          {purchase.description}
                        </p>
                        <div className="flex items-center space-x-2 mt-1">
                          <span className="text-xs px-2 py-0.5 rounded-full bg-red-100 text-red-800">
                            Purchase
                          </span>
                          <span className="text-xs text-gray-500">
                            {purchase.vendor}
                          </span>
                        </div>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-bold text-red-600">
                        -{formatCurrency(purchase.amount)}
                      </p>
                      <p className="text-xs text-gray-400">{purchase.date}</p>
                    </div>
                  </div>
                ))}
                {recentPurchases.length === 0 && (
                  <div className="text-center py-8">
                    <div className="w-12 h-12 mx-auto bg-red-100 rounded-full flex items-center justify-center mb-3">
                      <span className="text-red-600 text-xl">📦</span>
                    </div>
                    <p className="text-sm text-gray-500">No recent purchases</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Add Payment Modal */}
      <AddPaymentModal
        isOpen={isAddPaymentModalOpen}
        onClose={() => setIsAddPaymentModalOpen(false)}
        onSuccess={() => {
          // Optionally refresh dashboard data after successful payment
          // You can add a refresh function here if needed
        }}
      />
    </div>
  );
};

export default DashboardPage;
