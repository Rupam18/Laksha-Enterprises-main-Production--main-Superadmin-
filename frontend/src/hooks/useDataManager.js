/**
 * Comprehensive Data Manager Hook
 * Provides unified access to all business data operations
 */

import { useMemo } from 'react';
import usePurchase from './usePurchase';
import useSales from './useSales';
import useVendor from './useVendor';
import useCustomer from './useCustomer';
import useExpense from './useExpense';

const useDataManager = () => {
  // Initialize all data hooks
  const purchaseHook = usePurchase();
  const salesHook = useSales();
  const vendorHook = useVendor();
  const customerHook = useCustomer();
  const expenseHook = useExpense();

  // Comprehensive dashboard statistics
  const getDashboardStats = useMemo(
    () => async () => {
      try {
        const [
          purchaseStats,
          salesStats,
          vendorStats,
          customerStats,
          expenseStats,
        ] = await Promise.all([
          purchaseHook.getPurchaseStats(),
          salesHook.getSalesStats(),
          vendorHook.getVendorStats(),
          customerHook.getCustomerStats(),
          expenseHook.getExpenseStats(),
        ]);

        // Calculate overall business metrics
        const totalRevenue = salesStats?.totalRevenue || 0;
        const totalExpenses = expenseStats?.totalAmount || 0;
        const totalProfit = salesStats?.totalProfit || 0;
        const netProfit = totalRevenue - totalExpenses;
        const profitMargin =
          totalRevenue > 0 ? (netProfit / totalRevenue) * 100 : 0;

        return {
          // Revenue & Profit
          revenue: {
            total: totalRevenue,
            profit: totalProfit,
            netProfit,
            profitMargin: parseFloat(profitMargin.toFixed(2)),
          },

          // Purchases
          purchases: {
            total: purchaseStats?.total || 0,
            totalAmount: purchaseStats?.totalAmount || 0,
            totalQuantity: purchaseStats?.totalQuantity || 0,
            averageRate: purchaseStats?.averageRate || 0,
          },

          // Sales
          sales: {
            total: salesStats?.total || 0,
            totalRevenue: salesStats?.totalRevenue || 0,
            totalQuantity: salesStats?.totalQuantity || 0,
            averageRate: salesStats?.averageRate || 0,
          },

          // Vendors
          vendors: {
            total: vendorStats?.total || 0,
            totalOutstanding: vendorStats?.totalOutstanding || 0,
            activeVendors: vendorStats?.statusBreakdown?.active || 0,
          },

          // Customers
          customers: {
            total: customerStats?.total || 0,
            totalReceivables: customerStats?.totalReceivables || 0,
            activeCustomers: customerStats?.statusBreakdown?.active || 0,
          },

          // Expenses
          expenses: {
            total: expenseStats?.total || 0,
            totalAmount: expenseStats?.totalAmount || 0,
            pendingApprovals: expenseStats?.statusBreakdown?.pending || 0,
          },

          // Cash Flow
          cashFlow: {
            receivables: customerStats?.totalReceivables || 0,
            payables: vendorStats?.totalOutstanding || 0,
            netCashFlow:
              (customerStats?.totalReceivables || 0) -
              (vendorStats?.totalOutstanding || 0),
          },
        };
      } catch (error) {
        console.error('Failed to calculate dashboard stats:', error);
        return null;
      }
    },
    [purchaseHook, salesHook, vendorHook, customerHook, expenseHook]
  );

  // Get recent activities across all modules
  const getRecentActivities = useMemo(
    () =>
      async (limit = 10) => {
        try {
          const activities = [];

          // Get recent purchases
          if (purchaseHook.purchases.length > 0) {
            purchaseHook.purchases.slice(0, 3).forEach(purchase => {
              activities.push({
                id: `purchase-${purchase.id}`,
                type: 'purchase',
                title: `Purchase from ${purchase.vendor}`,
                description: `${purchase.quantity} units at $${purchase.rate} each`,
                amount: purchase.amount,
                date: purchase.date,
                status: purchase.status,
                icon: 'shopping-cart',
              });
            });
          }

          // Get recent sales
          if (salesHook.sales.length > 0) {
            salesHook.sales.slice(0, 3).forEach(sale => {
              activities.push({
                id: `sale-${sale.id}`,
                type: 'sale',
                title: `Sale to ${sale.customer}`,
                description: `${sale.quantity} units at $${sale.rate} each`,
                amount: sale.amount,
                date: sale.date,
                status: sale.status,
                icon: 'currency-dollar',
              });
            });
          }

          // Get recent expenses
          if (expenseHook.expenses.length > 0) {
            expenseHook.expenses.slice(0, 3).forEach(expense => {
              activities.push({
                id: `expense-${expense.id}`,
                type: 'expense',
                title: `${expense.category} Expense`,
                description: expense.description,
                amount: expense.amount,
                date: expense.date,
                status: expense.status,
                icon: 'receipt-tax',
              });
            });
          }

          // Sort by date and limit results
          return activities
            .sort((a, b) => new Date(b.date) - new Date(a.date))
            .slice(0, limit);
        } catch (error) {
          console.error('Failed to get recent activities:', error);
          return [];
        }
      },
    [purchaseHook.purchases, salesHook.sales, expenseHook.expenses]
  );

  // Get alerts and notifications
  const getAlerts = useMemo(
    () => async () => {
      try {
        const alerts = [];

        // Low stock alerts (mock implementation)
        // In real app, this would check inventory levels

        // Overdue payments
        const overdueCustomers = await customerHook.getOverdueCustomers();
        if (overdueCustomers.length > 0) {
          alerts.push({
            id: 'overdue-customers',
            type: 'warning',
            title: 'Overdue Payments',
            message: `${overdueCustomers.length} customers have overdue payments`,
            action: 'View Customers',
            actionUrl: '/customers',
          });
        }

        // Pending expense approvals
        const pendingExpenses = await expenseHook.getPendingExpenses();
        if (pendingExpenses.length > 0) {
          alerts.push({
            id: 'pending-expenses',
            type: 'info',
            title: 'Pending Approvals',
            message: `${pendingExpenses.length} expenses awaiting approval`,
            action: 'Review Expenses',
            actionUrl: '/expenses',
          });
        }

        // High outstanding vendor balances
        const vendorStats = await vendorHook.getVendorStats();
        if (vendorStats && vendorStats.totalOutstanding > 10000) {
          alerts.push({
            id: 'high-payables',
            type: 'warning',
            title: 'High Payables',
            message: `Total outstanding vendor payments: $${vendorStats.totalOutstanding.toLocaleString()}`,
            action: 'View Vendors',
            actionUrl: '/vendors',
          });
        }

        return alerts;
      } catch (error) {
        console.error('Failed to get alerts:', error);
        return [];
      }
    },
    [customerHook, expenseHook, vendorHook]
  );

  // Search across all data types
  const globalSearch = useMemo(
    () => async searchTerm => {
      if (!searchTerm || searchTerm.trim() === '') {
        return { results: [], total: 0 };
      }

      try {
        const results = [];
        const term = searchTerm.toLowerCase();

        // Search purchases
        purchaseHook.purchases.forEach(purchase => {
          if (
            purchase.vendor.toLowerCase().includes(term) ||
            purchase.notes.toLowerCase().includes(term) ||
            purchase.vehicleNumber.toLowerCase().includes(term)
          ) {
            results.push({
              id: purchase.id,
              type: 'purchase',
              title: `Purchase from ${purchase.vendor}`,
              subtitle: `$${purchase.amount} - ${purchase.date}`,
              url: `/purchases/${purchase.id}`,
            });
          }
        });

        // Search sales
        salesHook.sales.forEach(sale => {
          if (
            sale.customer.toLowerCase().includes(term) ||
            sale.notes.toLowerCase().includes(term) ||
            sale.invoiceNumber.toLowerCase().includes(term)
          ) {
            results.push({
              id: sale.id,
              type: 'sale',
              title: `Sale to ${sale.customer}`,
              subtitle: `$${sale.amount} - ${sale.date}`,
              url: `/sales/${sale.id}`,
            });
          }
        });

        // Search vendors
        vendorHook.vendors.forEach(vendor => {
          if (
            vendor.name.toLowerCase().includes(term) ||
            vendor.email.toLowerCase().includes(term) ||
            vendor.contactPerson.toLowerCase().includes(term)
          ) {
            results.push({
              id: vendor.id,
              type: 'vendor',
              title: vendor.name,
              subtitle: `${vendor.email} - Outstanding: $${vendor.outstandingBalance}`,
              url: `/vendors/${vendor.id}`,
            });
          }
        });

        // Search customers
        customerHook.customers.forEach(customer => {
          if (
            customer.name.toLowerCase().includes(term) ||
            customer.email.toLowerCase().includes(term) ||
            customer.contactPerson.toLowerCase().includes(term)
          ) {
            results.push({
              id: customer.id,
              type: 'customer',
              title: customer.name,
              subtitle: `${customer.email} - Receivables: $${customer.outstandingBalance}`,
              url: `/customers/${customer.id}`,
            });
          }
        });

        // Search expenses
        expenseHook.expenses.forEach(expense => {
          if (
            expense.description.toLowerCase().includes(term) ||
            expense.vendor.toLowerCase().includes(term) ||
            expense.category.toLowerCase().includes(term)
          ) {
            results.push({
              id: expense.id,
              type: 'expense',
              title: expense.description,
              subtitle: `${expense.category} - $${expense.amount}`,
              url: `/expenses/${expense.id}`,
            });
          }
        });

        return {
          results: results.slice(0, 20), // Limit to 20 results
          total: results.length,
        };
      } catch (error) {
        console.error('Global search failed:', error);
        return { results: [], total: 0 };
      }
    },
    [
      purchaseHook.purchases,
      salesHook.sales,
      vendorHook.vendors,
      customerHook.customers,
      expenseHook.expenses,
    ]
  );

  // Export data across all modules
  const exportAllData = useMemo(
    () =>
      async (format = 'json') => {
        try {
          const allData = {
            purchases: purchaseHook.purchases,
            sales: salesHook.sales,
            vendors: vendorHook.vendors,
            customers: customerHook.customers,
            expenses: expenseHook.expenses,
            exportDate: new Date().toISOString(),
            summary: await getDashboardStats(),
          };

          return allData;
        } catch (error) {
          console.error('Failed to export all data:', error);
          throw error;
        }
      },
    [
      purchaseHook.purchases,
      salesHook.sales,
      vendorHook.vendors,
      customerHook.customers,
      expenseHook.expenses,
      getDashboardStats,
    ]
  );

  return {
    // Individual module hooks
    purchase: purchaseHook,
    sales: salesHook,
    vendor: vendorHook,
    customer: customerHook,
    expense: expenseHook,

    // Unified operations
    getDashboardStats,
    getRecentActivities,
    getAlerts,
    globalSearch,
    exportAllData,

    // Computed states
    isLoading:
      purchaseHook.isEmpty &&
      salesHook.isEmpty &&
      vendorHook.isEmpty &&
      customerHook.isEmpty &&
      expenseHook.isEmpty,

    hasData:
      !purchaseHook.isEmpty ||
      !salesHook.isEmpty ||
      !vendorHook.isEmpty ||
      !customerHook.isEmpty ||
      !expenseHook.isEmpty,
  };
};

export default useDataManager;
