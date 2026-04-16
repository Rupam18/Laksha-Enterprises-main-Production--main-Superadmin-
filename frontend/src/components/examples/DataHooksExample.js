/**
 * Data Hooks Usage Example
 * Demonstrates how to use the custom data management hooks
 */

import React, { useEffect, useState } from 'react';
import {
  usePurchase,
  useSales,
  useVendor,
  useCustomer,
  useExpense,
  useDataManager,
} from '../../hooks';
import { ResponsiveCard, ResponsiveGrid } from '../common';

const DataHooksExample = () => {
  const [dashboardStats, setDashboardStats] = useState(null);
  const [recentActivities, setRecentActivities] = useState([]);
  const [alerts, setAlerts] = useState([]);

  // Individual hooks
  const { purchases, loadPurchases, createPurchase, getPurchaseStats } =
    usePurchase();

  const { sales, loadSales, getSalesStats } = useSales();

  const { vendors, loadVendors } = useVendor();

  const { customers, loadCustomers } = useCustomer();

  const { expenses, loadExpenses } = useExpense();

  // Unified data manager
  const { getDashboardStats, getRecentActivities, getAlerts, globalSearch } =
    useDataManager();

  // Load initial data
  useEffect(() => {
    const loadInitialData = async () => {
      // Load data for all modules
      await Promise.all([
        loadPurchases(),
        loadSales(),
        loadVendors(),
        loadCustomers(),
        loadExpenses(),
      ]);

      // Get dashboard statistics
      const stats = await getDashboardStats();
      setDashboardStats(stats);

      // Get recent activities
      const activities = await getRecentActivities(5);
      setRecentActivities(activities);

      // Get alerts
      const alertsData = await getAlerts();
      setAlerts(alertsData);
    };

    loadInitialData();
  }, []);

  // Example: Create a new purchase
  const handleCreatePurchase = async () => {
    try {
      const newPurchase = {
        date: new Date().toISOString().split('T')[0],
        vendor: 'Example Vendor',
        vendorId: 1,
        quantity: 50,
        rate: 30.0,
        amount: 1500,
        status: 'pending',
        notes: 'Example purchase created from hooks',
        vehicleNumber: 'EX-123',
        mortality: 0,
      };

      await createPurchase(newPurchase);
      console.log('Purchase created successfully');
    } catch (error) {
      console.error('Failed to create purchase:', error);
    }
  };

  // Example: Search functionality
  const handleSearch = async searchTerm => {
    try {
      const searchResults = await globalSearch(searchTerm);
      console.log('Search results:', searchResults);
      return searchResults;
    } catch (error) {
      console.error('Search failed:', error);
      return { results: [], total: 0 };
    }
  };

  return (
    <div className="max-w-7xl mx-auto p-6 space-y-6">
      <div className="border-b border-gray-200 pb-4">
        <h1 className="text-2xl font-bold text-gray-900">Data Hooks Example</h1>
        <p className="mt-2 text-gray-600">
          Demonstration of custom data management hooks usage
        </p>
      </div>

      {/* Dashboard Statistics */}
      {dashboardStats && (
        <ResponsiveCard title="Dashboard Statistics">
          <ResponsiveGrid columns={{ base: 1, md: 2, lg: 4 }}>
            \n{' '}
            <div className="bg-blue-50 p-4 rounded-lg">
              <h3 className="text-sm font-medium text-blue-900">
                Total Revenue
              </h3>
              <p className="text-2xl font-bold text-blue-600">
                ${dashboardStats.revenue.total.toLocaleString()}
              </p>
              <p className="text-sm text-blue-700">
                Profit Margin: {dashboardStats.revenue.profitMargin}%
              </p>
            </div>
            <div className="bg-green-50 p-4 rounded-lg">
              <h3 className="text-sm font-medium text-green-900">
                Total Purchases
              </h3>
              <p className="text-2xl font-bold text-green-600">
                {dashboardStats.purchases.total}
              </p>
              <p className="text-sm text-green-700">
                Amount: ${dashboardStats.purchases.totalAmount.toLocaleString()}
              </p>
            </div>
            <div className="bg-purple-50 p-4 rounded-lg">
              <h3 className="text-sm font-medium text-purple-900">
                Active Vendors
              </h3>
              <p className="text-2xl font-bold text-purple-600">
                {dashboardStats.vendors.activeVendors}
              </p>
              <p className="text-sm text-purple-700">
                Outstanding: $
                {dashboardStats.vendors.totalOutstanding.toLocaleString()}
              </p>
            </div>
            <div className="bg-orange-50 p-4 rounded-lg">
              <h3 className="text-sm font-medium text-orange-900">
                Active Customers
              </h3>
              <p className="text-2xl font-bold text-orange-600">
                {dashboardStats.customers.activeCustomers}
              </p>
              <p className="text-sm text-orange-700">
                Receivables: $
                {dashboardStats.customers.totalReceivables.toLocaleString()}
              </p>
            </div>
          </ResponsiveGrid>
        </ResponsiveCard>
      )}

      {/* Recent Activities */}
      {recentActivities.length > 0 && (
        <ResponsiveCard title="Recent Activities">
          <div className="space-y-3">
            {recentActivities.map(activity => (
              <div
                key={activity.id}
                className="flex items-center justify-between p-3 bg-gray-50 rounded-lg"
              >
                <div>
                  <h4 className="font-medium text-gray-900">
                    {activity.title}
                  </h4>
                  <p className="text-sm text-gray-600">
                    {activity.description}
                  </p>
                  <p className="text-xs text-gray-500">{activity.date}</p>
                </div>
                <div className="text-right">
                  <p className="font-medium text-gray-900">
                    ${activity.amount.toLocaleString()}
                  </p>
                  <span
                    className={`inline-flex px-2 py-1 text-xs font-medium rounded-full ${
                      activity.status === 'completed'
                        ? 'bg-green-100 text-green-800'
                        : activity.status === 'pending'
                          ? 'bg-yellow-100 text-yellow-800'
                          : 'bg-gray-100 text-gray-800'
                    }`}
                  >
                    {activity.status}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </ResponsiveCard>
      )}

      {/* Alerts */}
      {alerts.length > 0 && (
        <ResponsiveCard title="Alerts & Notifications">
          <div className="space-y-3">
            {alerts.map(alert => (
              <div
                key={alert.id}
                className={`p-4 rounded-lg border-l-4 ${
                  alert.type === 'warning'
                    ? 'bg-yellow-50 border-yellow-400'
                    : alert.type === 'error'
                      ? 'bg-red-50 border-red-400'
                      : 'bg-blue-50 border-blue-400'
                }`}
              >
                <div className="flex justify-between items-start">
                  <div>
                    <h4 className="font-medium text-gray-900">{alert.title}</h4>
                    <p className="text-sm text-gray-600 mt-1">
                      {alert.message}
                    </p>
                  </div>
                  {alert.action && (
                    <button className="text-sm font-medium text-blue-600 hover:text-blue-500">
                      {alert.action}
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </ResponsiveCard>
      )}

      {/* Data Lists */}
      <ResponsiveGrid columns={{ base: 1, lg: 2 }}>
        {/* Purchases */}
        <ResponsiveCard title="Recent Purchases">
          <div className="space-y-2">
            {purchases.slice(0, 3).map(purchase => (
              <div
                key={purchase.id}
                className="flex justify-between items-center p-2 bg-gray-50 rounded"
              >
                <div>
                  <p className="font-medium text-sm">{purchase.vendor}</p>
                  <p className="text-xs text-gray-600">{purchase.date}</p>
                </div>
                <div className="text-right">
                  <p className="font-medium text-sm">${purchase.amount}</p>
                  <p className="text-xs text-gray-600">
                    {purchase.quantity} units
                  </p>
                </div>
              </div>
            ))}
            <button
              onClick={handleCreatePurchase}
              className="w-full mt-3 px-4 py-2 text-sm font-medium text-blue-600 bg-blue-50 rounded hover:bg-blue-100"
            >
              Create Example Purchase
            </button>
          </div>
        </ResponsiveCard>

        {/* Sales */}
        <ResponsiveCard title="Recent Sales">
          <div className="space-y-2">
            {sales.slice(0, 3).map(sale => (
              <div
                key={sale.id}
                className="flex justify-between items-center p-2 bg-gray-50 rounded"
              >
                <div>
                  <p className="font-medium text-sm">{sale.customer}</p>
                  <p className="text-xs text-gray-600">{sale.date}</p>
                </div>
                <div className="text-right">
                  <p className="font-medium text-sm">${sale.amount}</p>
                  <p className="text-xs text-green-600">
                    Profit: ${sale.profit}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </ResponsiveCard>
      </ResponsiveGrid>

      {/* Hook Usage Examples */}
      <ResponsiveCard title="Hook Usage Examples">
        <div className="space-y-4">
          <div className="bg-gray-50 p-4 rounded-lg">
            <h4 className="font-medium text-gray-900 mb-2">
              Individual Hook Usage
            </h4>
            <pre className="text-sm text-gray-600 overflow-x-auto">
              {`// Import individual hooks
import { usePurchase, useSales } from '../../hooks';

// Use in component
const { purchases, loadPurchases, createPurchase } = usePurchase();
const { sales, getSalesStats } = useSales();

// Load data
useEffect(() => {
  loadPurchases();
}, []);

// Create new purchase
const handleCreate = async () => {
  await createPurchase(purchaseData);
};`}
            </pre>
          </div>

          <div className="bg-gray-50 p-4 rounded-lg">
            <h4 className="font-medium text-gray-900 mb-2">
              Unified Data Manager Usage
            </h4>
            <pre className="text-sm text-gray-600 overflow-x-auto">
              {`// Import unified hook
import { useDataManager } from '../../hooks';

// Use in component
const { 
  getDashboardStats, 
  getRecentActivities, 
  globalSearch,
  purchase,  // Access to purchase hook
  sales      // Access to sales hook
} = useDataManager();

// Get comprehensive stats
const stats = await getDashboardStats();

// Search across all data
const results = await globalSearch('search term');`}
            </pre>
          </div>
        </div>
      </ResponsiveCard>
    </div>
  );
};

export default DataHooksExample;
