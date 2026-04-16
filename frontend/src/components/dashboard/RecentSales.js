/**
 * Recent Sales Component
 * Displays recent sales with tabs for wholesale and retail
 */

import React, { useState, useEffect } from 'react';
import { Card, Button, LoadingSpinner } from '../common';
import salesApi from '../../services/api/salesApi';
import retailSalesApi from '../../services/api/retailSalesApi';
import customerApi from '../../services/api/customerApi';

const RecentSales = ({
  className = '',
  onViewAllWholesale,
  onViewAllRetail,
}) => {
  const [activeTab, setActiveTab] = useState('wholesale');
  const [wholesaleSales, setWholesaleSales] = useState([]);
  const [retailSales, setRetailSales] = useState([]);
  const [loading, setLoading] = useState(true);
  const [customers, setCustomers] = useState([]);

  useEffect(() => {
    const fetchRecentSales = async () => {
      setLoading(true);
      try {
        // Fetch customers first to enrich sales data
        const customersResp = await customerApi.getAll().catch((error) => {
          console.error('Error fetching customers:', error);
          return { data: [] };
        });
        const customersData = customersResp?.data?.content || customersResp?.data || customersResp?.responseData || [];
        setCustomers(customersData);
        console.log('Customers data:', customersData);

        // Fetch recent wholesale sales - use simple getAll without date parameters
        const wholesaleResp = await salesApi.getAll().catch((error) => {
          console.error('Error fetching wholesale sales:', error);
          return { data: [] };
        });
        
        const wholesaleData = wholesaleResp?.data?.content || wholesaleResp?.data || wholesaleResp?.responseData || [];
        console.log('Wholesale sales data:', wholesaleData);
        const sortedWholesale = Array.isArray(wholesaleData) 
          ? wholesaleData
              .sort((a, b) => {
                const dateA = new Date(a.saleDate || a.createdAt || a.date);
                const dateB = new Date(b.saleDate || b.createdAt || b.date);
                return dateB - dateA;
              })
              .slice(0, 5)
          : [];
        setWholesaleSales(sortedWholesale);

        // Fetch recent retail sales
        const retailResp = await retailSalesApi.getAll().catch((error) => {
          console.error('Error fetching retail sales:', error);
          return { data: [] };
        });
        
        const retailData = retailResp?.data || retailResp?.responseData || retailResp || [];
        console.log('Retail sales data:', retailData);
        const sortedRetail = Array.isArray(retailData) 
          ? retailData
              .sort((a, b) => {
                const dateA = new Date(a.saleDate || a.createdAt || a.date);
                const dateB = new Date(b.saleDate || b.createdAt || b.date);
                return dateB - dateA;
              })
              .slice(0, 5)
          : [];
        setRetailSales(sortedRetail);
      } catch (error) {
        console.error('Error fetching recent sales:', error);
        setWholesaleSales([]);
        setRetailSales([]);
      } finally {
        setLoading(false);
      }
    };

    fetchRecentSales();
  }, []);

  const formatAmount = (amount) => {
    if (amount === null || amount === undefined) return '₹0';
    
    const numAmount = Number(amount);
    if (isNaN(numAmount)) return '₹0';
    
    const formattedAmount = new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0,
    }).format(numAmount);
    
    return formattedAmount;
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    
    let date;
    
    // Handle different date formats from backend
    if (Array.isArray(dateString)) {
      // Handle array format [year, month, day, hour, minute, second]
      const [y, m, day, hh = 0, mm = 0, ss = 0] = dateString;
      if (y && m && day) {
        date = new Date(y, m - 1, day, hh, mm, ss);
      } else {
        return 'N/A';
      }
    } else if (typeof dateString === 'string' || dateString instanceof Date) {
      date = new Date(dateString);
      
      // Handle invalid dates
      if (isNaN(date.getTime())) {
        // Try to fix common date format issues
        try {
          const trimmed = String(dateString).replace(/Z$/, '').replace(/\..*$/, '');
          date = new Date(trimmed);
          if (isNaN(date.getTime())) {
            return 'N/A';
          }
        } catch (_) {
          return 'N/A';
        }
      }
    } else {
      return 'N/A';
    }
    
    const now = new Date();
    const diffTime = Math.abs(now - date);
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

    if (diffDays === 1) {
      return 'Today';
    } else if (diffDays === 2) {
      return 'Yesterday';
    } else if (diffDays <= 7) {
      return `${diffDays - 1} days ago`;
    } else {
      return date.toLocaleDateString();
    }
  };

  const getStatusColor = (status) => {
    const statusLower = String(status || '').toLowerCase();
    if (statusLower === 'paid' || statusLower === 'completed') {
      return 'bg-green-100 text-green-800';
    } else if (statusLower === 'partial') {
      return 'bg-yellow-100 text-yellow-800';
    } else {
      return 'bg-yellow-100 text-yellow-800';
    }
  };

  const getStatusText = (status) => {
    const statusLower = String(status || '').toLowerCase();
    if (statusLower === 'paid' || statusLower === 'completed') {
      return 'completed';
    } else if (statusLower === 'partial') {
      return 'partial';
    } else {
      return 'pending';
    }
  };

  const getCustomerName = (sale) => {
    // First try direct customer name fields
    if (sale.customerName) return sale.customerName;
    if (sale.customer?.name) return sale.customer.name;
    
    // Try to find customer by ID
    if (sale.customerId && customers.length > 0) {
      const customer = customers.find(c => String(c.id) === String(sale.customerId));
      if (customer?.name) return customer.name;
    }
    
    return 'Unknown Customer';
  };

  const renderSalesList = (sales, type) => {
    if (loading) {
      return (
        <div className="flex justify-center py-8">
          <LoadingSpinner size="md" text={`Loading ${type} sales...`} />
        </div>
      );
    }

    if (sales.length === 0) {
      return (
        <div className="text-center py-8">
          <div className="text-gray-400 mb-2 text-2xl">
            {type === 'wholesale' ? '📦' : '🛒'}
          </div>
          <p className="text-gray-500 text-sm">No {type} sales found</p>
          <p className="text-gray-400 text-xs mt-1">Recent {type} sales will appear here</p>
        </div>
      );
    }

    console.log(`Rendering ${type} sales:`, sales);

    return (
      <div className="space-y-3">
        {sales.map((sale, index) => (
          <div key={sale.id || index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors border border-gray-200">
            <div className="flex items-center space-x-3">
              <div className="flex-shrink-0">
                <div className={`w-8 h-8 rounded-md flex items-center justify-center ${
                  type === 'wholesale' ? 'bg-blue-500' : 'bg-green-500'
                }`}>
                  <span className="text-white text-sm font-medium">
                    {type === 'wholesale' ? 'W' : 'R'}
                  </span>
                </div>
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center space-x-2">
                  <p className="text-sm font-medium text-gray-900 truncate">
                    {type === 'wholesale' ? `Sale #${sale.id}` : `Retail #${sale.id}`}
                  </p>
                  <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-semibold ${getStatusColor(sale.paymentStatus)}`}>
                    {getStatusText(sale.paymentStatus)}
                  </span>
                </div>
                <div className="flex items-center justify-between mt-1">
                  <p className="text-xs text-gray-500">
                    {formatDate(sale.saleDate || sale.createdAt || sale.date)}
                  </p>
                  <p className="text-xs text-gray-500 truncate ml-2 max-w-32">
                    {getCustomerName(sale)}
                  </p>
                </div>
              </div>
            </div>
            <div className="flex-shrink-0 text-right">
              <p className="text-sm font-semibold text-gray-900">
                {formatAmount(sale.saleAmount || sale.totalAmount)}
              </p>
              {sale.quantity && (
                <p className="text-xs text-gray-500">
                  {sale.quantity} units
                </p>
              )}
            </div>
          </div>
        ))}
      </div>
    );
  };

  return (
    <Card
      className={className}
      title="Recent Sales"
      actions={
        <div className="flex space-x-2">
          {activeTab === 'wholesale' && onViewAllWholesale && (
            <Button variant="outline" size="sm" onClick={onViewAllWholesale}>
              View All
            </Button>
          )}
          {activeTab === 'retail' && onViewAllRetail && (
            <Button variant="outline" size="sm" onClick={onViewAllRetail}>
              View All
            </Button>
          )}
        </div>
      }
    >
      {/* Tabs */}
      <div className="border-b border-gray-200 mb-4">
        <nav className="-mb-px flex space-x-8">
          <button
            onClick={() => setActiveTab('wholesale')}
            className={`py-2 px-1 border-b-2 font-medium text-sm transition-colors ${
              activeTab === 'wholesale'
                ? 'border-blue-500 text-blue-600'
                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
            }`}
          >
            <div className="flex items-center space-x-2">
              <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
              <span>Wholesale</span>
              {!loading && (
                <span className="bg-blue-100 text-blue-800 text-xs px-2 py-0.5 rounded-full">
                  {wholesaleSales.length}
                </span>
              )}
            </div>
          </button>
          <button
            onClick={() => setActiveTab('retail')}
            className={`py-2 px-1 border-b-2 font-medium text-sm transition-colors ${
              activeTab === 'retail'
                ? 'border-green-500 text-green-600'
                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
            }`}
          >
            <div className="flex items-center space-x-2">
              <div className="w-2 h-2 bg-green-500 rounded-full"></div>
              <span>Retail</span>
              {!loading && (
                <span className="bg-green-100 text-green-800 text-xs px-2 py-0.5 rounded-full">
                  {retailSales.length}
                </span>
              )}
            </div>
          </button>
        </nav>
      </div>

      {/* Tab Content */}
      {activeTab === 'wholesale' && renderSalesList(wholesaleSales, 'wholesale')}
      {activeTab === 'retail' && renderSalesList(retailSales, 'retail')}
    </Card>
  );
};

export default RecentSales;
