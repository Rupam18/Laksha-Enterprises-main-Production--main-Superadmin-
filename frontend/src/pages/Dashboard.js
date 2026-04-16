/**
 * Dashboard Page
 * Main dashboard with business overview and key metrics
 */

import React, { useEffect, useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { Logo } from '../components/common';
import RecentSales from '../components/dashboard/RecentSales';
import customerApi from '../services/api/customerApi';
import salesApi from '../services/api/salesApi';
import retailSalesApi from '../services/api/retailSalesApi';
import httpClient from '../services/httpClient';
import { API_ENDPOINTS } from '../services/apiEndpoints';
import { useCompany } from '../contexts/CompanyContext';

const Dashboard = () => {
  const navigate = useNavigate();
  const { companyData } = useCompany();
  const [activeBuyers, setActiveBuyers] = useState(0);
  const [wholesale, setWholesale] = useState({ total: 0, count: 0, avg: 0 });
  const [retail,   setRetail]   = useState({ total: 0, count: 0, avg: 0 });
  const [loading, setLoading] = useState(true);
  const [purchaseSummary, setPurchaseSummary] = useState({ totalPurchases: 0, totalAmount: 0, outstandingBalance: 0, paidAmount: 0 });
  const [vendorSummary, setVendorSummary] = useState({ activeVendors: 0 });
  const [dailySales, setDailySales] = useState({ amount: 0, profit: 0, count: 0 });

  const monthRange = useMemo(() => {
    const now = new Date();
    const start = new Date(now.getFullYear(), now.getMonth(), 1);
    const end = new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59, 999);
    return { start, end };
  }, []);

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      try {
        // Active buyers
        const customersResp = await customerApi.getAll().catch(() => ({ data: [] }));
        const customers = customersResp?.data ?? customersResp?.responseData ?? customersResp ?? [];
        const active = Array.isArray(customers) ? customers.filter(c => c.isActive !== false).length : 0;
        setActiveBuyers(active);

        // Purchase summary (backend endpoint)
        try {
          const resp = await httpClient.get(API_ENDPOINTS.PURCHASES.SUMMARY || '/purchases/summary').catch(() => null);
          const data = resp?.responseData || resp?.data || null;
          if (data) setPurchaseSummary({
            totalPurchases: data.totalPurchases || 0,
            totalAmount: data.totalAmount || 0,
            outstandingBalance: data.outstandingBalance || 0,
            paidAmount: data.paidAmount || 0,
          });
        } catch (_) {}

        // Vendor performance summary (if available)
        try {
          const resp = await httpClient.get('/vendors/performance/summary').catch(() => null);
          const data = resp?.responseData || resp?.data || null;
          if (data) setVendorSummary({ activeVendors: data.activeVendors || data.totalActive || 0 });
        } catch (_) {}

        // Wholesale sales summary (backend endpoint) - format dates properly
        try {
          const startDate = monthRange.start.toISOString().slice(0, 19); // Remove timezone info
          const endDate = monthRange.end.toISOString().slice(0, 19);
          const resp = await httpClient.get(API_ENDPOINTS.SALES.SUMMARY, { 
            params: { startDate, endDate } 
          });
          const data = resp?.responseData || resp?.data || null;
          if (data) setWholesale({ total: Number(data.totalAmount || 0), count: Number(data.orderCount || 0), avg: Number(data.averageOrderValue || 0) });
        } catch (_) {}

        // Retail sales summary (backend endpoint) - format dates properly
        try {
          const startDate = monthRange.start.toISOString().slice(0, 19); // Remove timezone info
          const endDate = monthRange.end.toISOString().slice(0, 19);
          const resp = await httpClient.get(API_ENDPOINTS.RETAIL_SALES.SUMMARY, { 
            params: { startDate, endDate } 
          });
          const data = resp?.responseData || resp?.data || null;
          if (data) setRetail({ total: Number(data.totalAmount || 0), count: Number(data.orderCount || 0), avg: Number(data.averageOrderValue || 0) });
        } catch (_) {}

        // Today's daily sales data
        try {
          const today = new Date().toISOString().split('T')[0]; // YYYY-MM-DD format
          const todaySalesResp = await retailSalesApi.getRetailSalesByDate(today);
          const todaySales = todaySalesResp?.data || [];
          
          if (Array.isArray(todaySales)) {
            const todayAmount = todaySales.reduce((sum, sale) => sum + Number(sale.amount || sale.saleAmount || 0), 0);
            const todayProfit = todaySales.reduce((sum, sale) => sum + Number(sale.difference || sale.profit || 0), 0);
            const todayCount = todaySales.length;
            
            setDailySales({ amount: todayAmount, profit: todayProfit, count: todayCount });
          }
        } catch (error) {
          console.log('Error fetching today\'s daily sales:', error);
          // Set default values if error
          setDailySales({ amount: 0, profit: 0, count: 0 });
        }
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [monthRange]);

  const formatCurrency = (n) => new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(n || 0);

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-7xl mx-auto">
        <div className="mb-8">
          <div className="flex items-center mb-6">
            <div className="p-2 rounded-xl bg-gradient-to-br from-[#fff7e0] to-[#fdbd0a] shadow-lg mr-4">
              <Logo src={companyData.logo || "/images/logo-horizontal.png"} size="lg" />
            </div>
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
              <p className="text-gray-600 mt-1">
                Welcome to your PoultryPro360 dashboard
              </p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6 mb-8">
          {/* Summary Cards */}
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <div className="w-8 h-8 bg-blue-500 rounded-md flex items-center justify-center">
                  <span className="text-white text-sm font-medium">P</span>
                </div>
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">
                  Total Purchases
                </p>
                <p className="text-2xl font-bold text-gray-900">{purchaseSummary.totalPurchases}</p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <div className="w-8 h-8 bg-green-500 rounded-md flex items-center justify-center">
                  <span className="text-white text-sm font-medium">S</span>
                </div>
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Total Sales</p>
                <p className="text-2xl font-bold text-gray-900">{formatCurrency(wholesale.total + retail.total)}</p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <div className="w-8 h-8 bg-yellow-500 rounded-md flex items-center justify-center">
                  <span className="text-white text-sm font-medium">V</span>
                </div>
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">
                  Active Vendors
                </p>
                <p className="text-2xl font-bold text-gray-900">{vendorSummary.activeVendors}</p>
              </div>
            </div>
          </div>

          {/* Active Buyers */}
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <div className="w-8 h-8 rounded-md flex items-center justify-center" style={{ backgroundColor: '#fdbd0a' }}>
                  <span className="text-sm font-bold" style={{ color: '#601e00' }}>B</span>
                </div>
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">
                  Active Buyers
                </p>
                <p className="text-2xl font-bold text-gray-900">{activeBuyers}</p>
              </div>
            </div>
          </div>

          {/* Today's Daily Sales */}
          <div 
            className="bg-white rounded-lg shadow p-6 cursor-pointer hover:shadow-lg transition-shadow duration-200 border-2 border-transparent hover:border-yellow-400"
            onClick={() => navigate('/sales/daily')}
            style={{ backgroundColor: '#fdbd0a' }}
          >
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <div className="w-8 h-8 rounded-md flex items-center justify-center" style={{ backgroundColor: '#601e00' }}>
                  <span className="text-white text-sm font-bold">📊</span>
                </div>
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium" style={{ color: '#601e00' }}>
                  Today's Sales
                </p>
                <p className="text-lg font-bold" style={{ color: '#601e00' }}>{formatCurrency(dailySales.amount)}</p>
                <p className="text-xs" style={{ color: '#601e00', opacity: 0.8 }}>
                  Profit: {formatCurrency(dailySales.profit)} • {dailySales.count} entries
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
          {/* Recent Sales */}
          <RecentSales
            onViewAllWholesale={() => {
              // Navigate to wholesale sales page
              window.location.href = '/sales';
            }}
            onViewAllRetail={() => {
              // Navigate to retail sales page
              window.location.href = '/retail-sales';
            }}
          />

          {/* Recent Transactions */}
          <div className="bg-white rounded-lg shadow">
            <div className="px-6 py-4 border-b border-gray-200">
              <h3 className="text-lg font-medium text-gray-900">
                Recent Transactions
              </h3>
            </div>
            <div className="p-6">
              <p className="text-gray-500 text-center py-8">
                Transaction data will be displayed here
              </p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Sales Overview (Wholesale vs Retail) */}
          <div className="bg-white rounded-lg shadow">
            <div className="px-6 py-4 border-b border-gray-200">
              <h3 className="text-lg font-medium text-gray-900">Sales Overview</h3>
            </div>
            <div className="p-6">
              <div className="grid grid-cols-2 gap-4">
                <div className="p-4 border rounded-lg">
                  <div className="flex items-center justify-between">
                    <div className="text-sm font-medium text-gray-600">Wholesale</div>
                    <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-semibold" style={{ backgroundColor: '#fff4cc', color: '#601e00' }}>This Month</span>
                  </div>
                  <div className="mt-2 text-2xl font-bold text-gray-900">{formatCurrency(wholesale.total)}</div>
                  <div className="mt-1 text-xs text-gray-500">{wholesale.count} orders • Avg {formatCurrency(wholesale.avg)}</div>
                </div>
                <div className="p-4 border rounded-lg">
                  <div className="flex items-center justify-between">
                    <div className="text-sm font-medium text-gray-600">Retail</div>
                    <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-semibold" style={{ backgroundColor: '#fff4cc', color: '#601e00' }}>This Month</span>
                  </div>
                  <div className="mt-2 text-2xl font-bold text-gray-900">{formatCurrency(retail.total)}</div>
                  <div className="mt-1 text-xs text-gray-500">{retail.count} orders • Avg {formatCurrency(retail.avg)}</div>
                </div>
              </div>
            </div>
          </div>

          {/* Quick Actions */}
          <div className="bg-white rounded-lg shadow">
            <div className="px-6 py-4 border-b border-gray-200">
              <h3 className="text-lg font-medium text-gray-900">Quick Actions</h3>
            </div>
            <div className="p-6">
              <div className="grid grid-cols-2 gap-4">
                <button className="p-4 border border-gray-300 rounded-lg hover:bg-gray-50 text-center">
                  <div className="mb-2" style={{ color: '#601e00' }}>📦</div>
                  <span className="text-sm font-medium">New Purchase</span>
                </button>
                <button className="p-4 border border-gray-300 rounded-lg hover:bg-gray-50 text-center">
                  <div className="mb-2" style={{ color: '#601e00' }}>💰</div>
                  <span className="text-sm font-medium">New Sale</span>
                </button>
                <button className="p-4 border border-gray-300 rounded-lg hover:bg-gray-50 text-center">
                  <div className="mb-2" style={{ color: '#601e00' }}>👥</div>
                  <span className="text-sm font-medium">Add Vendor</span>
                </button>
                <button className="p-4 border border-gray-300 rounded-lg hover:bg-gray-50 text-center">
                  <div className="mb-2" style={{ color: '#601e00' }}>👤</div>
                  <span className="text-sm font-medium">Add Buyer</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
