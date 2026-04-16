import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Card, Button, LoadingSpinner, Table, Input, Select } from '../../components/common';
import { ConfirmModal } from '../../components/common';
import customerApi from '../../services/api/customerApi';
import salesApi from '../../services/api/salesApi';
import retailSalesApi from '../../services/api/retailSalesApi';
import salePaymentApi from '../../services/api/salePaymentApi';
import retailSalePaymentApi from '../../services/api/retailSalePaymentApi';
import httpClient from '../../services/httpClient';
import { API_ENDPOINTS } from '../../services/apiEndpoints';
import { Pie } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  ArcElement,
  Tooltip,
  Legend,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
} from 'chart.js';
import { exportCustomerPaymentLedgerToExcel } from '../../utils/excelExport';
import CustomerLedger from '../../components/features/customer/CustomerLedger';
import CustomerInvoice from '../../components/features/customer/CustomerInvoice';

ChartJS.register(
  ArcElement,
  Tooltip,
  Legend,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement
);

const CustomerDetailPage = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const [customer, setCustomer] = useState(null);
  const [salesHistory, setSalesHistory] = useState([]);
  const [salesLoading, setSalesLoading] = useState(false);
  const [payments, setPayments] = useState([]);
  const [paymentsLoading, setPaymentsLoading] = useState(false);
  const [salesPayments, setSalesPayments] = useState([]);
  const [paymentForm, setPaymentForm] = useState({
    paymentDate: new Date().toISOString().slice(0, 10),
    amount: '',
    paymentAmount: '',
    paymentMethod: 'CASH',
    referenceNumber: '',
    remarks: '',
  });
  const [loading, setLoading] = useState(true);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [activeTab, setActiveTab] = useState('overview');
  const [profitGroupBy, setProfitGroupBy] = useState('MONTH'); // WEEK | MONTH | QUARTER | YEAR

  // Load customer data (backend)
  useEffect(() => {
    const fetchCustomerData = async () => {
      setLoading(true);
      try {
        // Use enhanced customer details API
        const resp = await customerApi.getCustomerDetails(id);
        const customerData = resp?.data || resp?.responseData || resp;
        setCustomer(customerData);

        // Sales history will be loaded separately by loadSalesHistory function

        // Compute summary using available data and reports
        try {
          // Outstanding from reports
          const outResp = await httpClient.get(API_ENDPOINTS.REPORTS.CUSTOMER_OUTSTANDING).catch(() => null);
          const outMap = outResp?.responseData || outResp?.data || {};
          const outstanding = outMap ? Number(outMap[id] || 0) : 0;

          // These will be calculated when salesHistory is loaded
          const totalSales = 0;
          const avgOrderValue = 0;
          const lastSaleDate = null;
          
          // Calculate days since last order
          const daysSinceLastOrder = lastSaleDate ? 
            Math.floor((new Date() - new Date(lastSaleDate)) / (1000 * 60 * 60 * 24)) : 0;
          
          setCustomer(prev => ({
            ...prev,
            totalSales,
            outstandingBalance: outstanding,
            totalPaid: (prev?.totalPaid || 0),
            averageOrderValue: avgOrderValue,
            lastSaleDate,
            daysSinceLastOrder,
          }));
        } catch (error) {
          console.error('Error loading customer outstanding:', error);
        }

      } catch (e) {
        console.error('Error loading customer', e);
      } finally {
        setLoading(false);
      }
    };

    fetchCustomerData();
  }, [id]);

  // Load payments
  const loadPayments = async () => {
    setPaymentsLoading(true);
    try {
      const resp = await customerApi.getCustomerPayments(id);
      const list = Array.isArray(resp?.data) ? resp.data : Array.isArray(resp) ? resp : (resp?.content || []);
      setPayments(list || []);
    } catch (e) {
      console.error('Error loading customer payments', e);
      setPayments([]);
    } finally {
      setPaymentsLoading(false);
    }
  };

  // Load sales payments for this customer
  const loadSalesPayments = async () => {
    try {
      const allSalesPayments = [];
      
      // Get payments for each sale in the sales history
      for (const sale of salesHistory) {
        try {
          // Decide which API to call based on sale type (wholesale vs retail)
          const isRetail = String(sale.source).toLowerCase() === 'retail';
          const resp = isRetail
            ? await retailSalePaymentApi.getByRetailSaleId(sale.id)
            : await salePaymentApi.getBySaleId(sale.id);
          const salePayments = resp?.data || resp?.responseData || resp || [];
          if (Array.isArray(salePayments)) {
            allSalesPayments.push(...salePayments.map(payment => ({
              ...payment,
              source: isRetail ? 'retail-sale' : 'wholesale-sale',
              saleId: sale.id,
              date: payment.paymentDate,
              amount: payment.paymentAmount,
              method: payment.paymentMode,
              reference: payment.referenceNumber,
              remarks: payment.remarks
            })));
          }
        } catch (e) {
          console.error(`Error loading payments for sale ${sale.id}:`, e);
        }
      }
      
      setSalesPayments(allSalesPayments);
    } catch (e) {
      console.error('Error loading sales payments', e);
      setSalesPayments([]);
    }
  };

  // Combine customer payments and sales payments
  const getCombinedPayments = () => {
    const customerPaymentsList = payments.map(payment => ({
      ...payment,
      source: 'customer',
      date: payment.paymentDate,
      amount: payment.amount || payment.paymentAmount,
      method: payment.paymentMethod,
      reference: payment.referenceNumber,
      remarks: payment.remarks,
      saleId: null
    }));

    return [...customerPaymentsList, ...salesPayments].sort((a, b) => 
      new Date(b.date) - new Date(a.date)
    );
  };

  // Calculate summary values from current data
  const calculateSummaryValues = useCallback(() => {
    if (!customer || !salesHistory || !payments) return;

    // Calculate total sales
    const totalSales = salesHistory.reduce((sum, sale) => {
      const saleAmount = Number(sale.saleAmount || 0);
      return sum + saleAmount;
    }, 0);

    // Calculate total paid from customer payments
    const customerPaymentsTotal = payments.reduce((sum, p) => sum + Number(p.amount || p.paymentAmount || 0), 0);
    
    // Calculate total paid from sales payments
    const salesPaymentsTotal = salesHistory.reduce((sum, sale) => {
      return sum + Number(sale.paidAmount || 0);
    }, 0);
    
    // Total paid is the sum of both customer payments and sales payments
    const totalPaid = customerPaymentsTotal + salesPaymentsTotal;

    // Calculate average order value
    const avgOrderValue = salesHistory.length ? totalSales / salesHistory.length : 0;

    // Calculate last sale date
    const parseDate = (dateValue) => {
      if (!dateValue) return null;
      
      if (Array.isArray(dateValue)) {
        const [year, month, day, hour = 0, minute = 0, second = 0] = dateValue;
        if (year && month && day) {
          return new Date(year, month - 1, day, hour, minute, second);
        }
        return null;
      }
      
      const date = new Date(dateValue);
      return isNaN(date.getTime()) ? null : date;
    };
    
    const validSales = salesHistory.filter(sale => {
      const parsedDate = parseDate(sale.saleDate);
      return parsedDate !== null;
    });
    
    // Debug logging for last sale date calculation
    console.log('Last Sale Date Debug:', {
      totalSalesHistory: salesHistory.length,
      validSalesCount: validSales.length,
      sampleSaleDates: salesHistory.slice(0, 3).map(s => ({ id: s.id, saleDate: s.saleDate, parsed: parseDate(s.saleDate) })),
      lastSaleRaw: validSales.length > 0 ? validSales[0].saleDate : null
    });
    
    const lastSaleDate = validSales.length > 0 ? validSales[0].saleDate : null;
    const daysSinceLastOrder = lastSaleDate ? 
      Math.floor((new Date() - parseDate(lastSaleDate)) / (1000 * 60 * 60 * 24)) : 0;

    // Get correct outstanding balance from ledger API instead of calculating from sales
    loadCorrectOutstandingBalance().then(correctOutstanding => {
      // Update customer state with calculated values
      setCustomer(prev => ({
        ...prev,
        totalSales: correctOutstanding.totalSales || totalSales, // Use ledger total sales if available
        averageOrderValue: avgOrderValue,
        lastSaleDate,
        daysSinceLastOrder,
        outstandingBalance: correctOutstanding.balance,
        totalPaid,
      }));
    });
  }, [customer, salesHistory, payments]);

  // Load correct outstanding balance from ledger API (same logic as reports)
  const loadCorrectOutstandingBalance = async () => {
    try {
      console.log('🔍 Loading correct outstanding balance from ledger API for customer:', id);
      
      // Call the ledger API to get accurate balance
      const response = await httpClient.get(`/customers/${id}/ledger`);
      const ledgerData = response?.responseData || response?.data || {};
      
      console.log('🔍 Customer ledger data:', ledgerData);
      
      // Use the corrected values from backend API (now fixed)
      const balance = Number(ledgerData.closingBalance || 0);
      const totalSales = Number(ledgerData.totalSales || 0);
      
      console.log('🔍 Using corrected API values:', { 
        customerId: id,
        balance, 
        totalSales,
        apiClosingBalance: ledgerData.closingBalance,
        apiTotalSales: ledgerData.totalSales
      });
      
      return { balance, totalSales };
    } catch (error) {
      console.error('Error loading customer ledger for outstanding balance:', error);
      
      // Fallback to original calculation
      const opening = Number(customer.outstandingOpeningBalance || 0);
      const totalSales = salesHistory.reduce((sum, sale) => sum + Number(sale.saleAmount || 0), 0);
      const totalPaid = payments.reduce((sum, p) => sum + Number(p.amount || p.paymentAmount || 0), 0);
      const balance = Math.max(0, opening + totalSales - totalPaid);
      
      return { balance, totalSales };
    }
  };

  // Load sales history (filter by customer on client if needed)
  const loadSalesHistory = async () => {
    setSalesLoading(true);
    try {
      // Try to get sales by customer ID from the API first
      // Fetch sales data from both APIs
      const [wholesaleResp, retailResp] = await Promise.all([
        salesApi.getSalesByCustomer(id).catch((err) => {
          console.error('Error loading wholesale sales:', err);
          return { data: [] };
        }),
        retailSalesApi.getAll().catch((err) => {
          console.error('Error loading retail sales:', err);
          return { data: [] };
        })
      ]);

      const wholesaleSales = wholesaleResp?.data || wholesaleResp?.responseData || wholesaleResp || [];
      const retailSales = retailResp?.data || retailResp?.responseData || retailResp || [];

      // Combine and normalize sales data
      const allSales = [
        ...(Array.isArray(wholesaleSales) ? wholesaleSales.map(sale => ({
          ...sale,
          source: 'wholesale',
          saleDate: sale.saleDate || sale.createdAt || sale.date,
          saleAmount: sale.saleAmount, // Use the correct field name from backend
          quantity: sale.quantity,
          rate: sale.ratePerUnit,
          paymentStatus: sale.paymentStatus || 'PENDING'
        })) : []),
        ...(Array.isArray(retailSales) ? retailSales.map(sale => ({
          ...sale,
          source: 'retail',
          saleDate: sale.saleDate || sale.createdAt || sale.date,
          saleAmount: sale.saleAmount, // Use the correct field name from backend
          quantity: sale.quantity,
          rate: sale.ratePerUnit,
          paymentStatus: sale.paymentStatus || 'PENDING'
        })) : [])
      ];

      // Additional client-side filtering to ensure we only show sales for this customer
      const filteredSales = allSales.filter(sale => {
        const saleCustomerId = sale.customerId || sale.customer?.id;
        return String(saleCustomerId) === String(id);
      });

      // Sort by date (most recent first), handling invalid dates
      filteredSales.sort((a, b) => {
        const dateA = new Date(a.saleDate);
        const dateB = new Date(b.saleDate);
        // If dates are invalid, put them at the end
        if (isNaN(dateA.getTime()) && isNaN(dateB.getTime())) return 0;
        if (isNaN(dateA.getTime())) return 1;
        if (isNaN(dateB.getTime())) return -1;
        return dateB - dateA;
      });
      setSalesHistory(filteredSales);
    } catch (e) {
      console.error('Error loading sales by customer', e);
      setSalesHistory([]);
    } finally {
      setSalesLoading(false);
    }
  };

  // Initial loads for tabs
  useEffect(() => {
    loadPayments();
    loadSalesHistory();
  }, [id]);

  // Reload sales history when customer data changes
  useEffect(() => {
    if (customer) {
      loadSalesHistory();
    }
  }, [customer?.id]);

  // Load sales payments when sales history changes
  useEffect(() => {
    if (salesHistory.length > 0) {
      loadSalesPayments();
    }
  }, [salesHistory]);

  // Calculate summary values whenever data changes
  useEffect(() => {
    calculateSummaryValues();
  }, [calculateSummaryValues]);

  const getActiveBadge = isActive => {
    const cls = isActive ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800';
    return (
      <span className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium ${cls}`}>
        {isActive ? 'Active' : 'Inactive'}
      </span>
    );
  };

  const getPaymentStatusBadge = status => {
    const statusClasses = {
      PAID: 'bg-green-100 text-green-800',
      PARTIAL: 'bg-yellow-100 text-yellow-800',
      PENDING: 'bg-red-100 text-red-800',
    };
    const key = (status || '').toString().toUpperCase();
    const cls = statusClasses[key] || 'bg-gray-100 text-gray-800';
    return (
      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${cls}`}>
        {key || 'N/A'}
      </span>
    );
  };

  const getCreditRiskBadge = risk => {
    const riskClasses = {
      low: 'bg-green-100 text-green-800',
      medium: 'bg-yellow-100 text-yellow-800',
      high: 'bg-red-100 text-red-800',
    };

    return (
      <span
        className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium ${riskClasses[risk]}`}
      >
        {risk.charAt(0).toUpperCase() + risk.slice(1)} Risk
      </span>
    );
  };

  const getRatingStars = rating => {
    const stars = [];
    const fullStars = Math.floor(rating);
    const hasHalfStar = rating % 1 !== 0;

    for (let i = 0; i < fullStars; i++) {
      stars.push(
        <svg
          key={i}
          className="w-5 h-5 text-yellow-400 fill-current"
          viewBox="0 0 20 20"
        >
          <path d="M10 15l-5.878 3.09 1.123-6.545L.489 6.91l6.572-.955L10 0l2.939 5.955 6.572.955-4.756 4.635 1.123 6.545z" />
        </svg>
      );
    }

    if (hasHalfStar) {
      stars.push(
        <svg
          key="half"
          className="w-5 h-5 text-yellow-400 fill-current"
          viewBox="0 0 20 20"
        >
          <defs>
            <linearGradient id="half">
              <stop offset="50%" stopColor="currentColor" />
              <stop offset="50%" stopColor="transparent" />
            </linearGradient>
          </defs>
          <path
            fill="url(#half)"
            d="M10 15l-5.878 3.09 1.123-6.545L.489 6.91l6.572-.955L10 0l2.939 5.955 6.572.955-4.756 4.635 1.123 6.545z"
          />
        </svg>
      );
    }

    const emptyStars = 5 - Math.ceil(rating);
    for (let i = 0; i < emptyStars; i++) {
      stars.push(
        <svg
          key={`empty-${i}`}
          className="w-5 h-5 text-gray-300 fill-current"
          viewBox="0 0 20 20"
        >
          <path d="M10 15l-5.878 3.09 1.123-6.545L.489 6.91l6.572-.955L10 0l2.939 5.955 6.572.955-4.756 4.635 1.123 6.545z" />
        </svg>
      );
    }

    return (
      <div className="flex items-center space-x-1">
        <div className="flex">{stars}</div>
        <span className="text-sm text-gray-600">({rating})</span>
      </div>
    );
  };

  const formatCurrency = amount => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(amount ?? 0);
  };

  const formatDate = dateString => {
    if (!dateString) return 'N/A';
    try {
      let date;
      
      // Handle array format dates [year, month, day, hour, minute, second]
      if (Array.isArray(dateString)) {
        const [year, month, day, hour = 0, minute = 0, second = 0] = dateString;
        if (year && month && day) {
          date = new Date(year, month - 1, day, hour, minute, second);
        } else {
          return 'N/A';
        }
      } else if (typeof dateString === 'string') {
        // Try parsing as ISO string first
        date = new Date(dateString);
        if (isNaN(date.getTime())) {
          // Try parsing as timestamp
          const timestamp = parseInt(dateString);
          if (!isNaN(timestamp)) {
            date = new Date(timestamp);
          }
        }
      } else if (typeof dateString === 'number') {
        date = new Date(dateString);
      } else {
        date = new Date(dateString);
      }
      
      if (isNaN(date.getTime())) {
        console.warn('Invalid date:', dateString);
        return 'N/A';
      }
      
      // Return in DD/MM/YYYY format
      const day = String(date.getDate()).padStart(2, '0');
      const month = String(date.getMonth() + 1).padStart(2, '0');
      const year = date.getFullYear();
      return `${day}/${month}/${year}`;
    } catch (error) {
      console.error('Error formatting date:', dateString, error);
      return 'N/A';
    }
  };

  const formatDateTime = dateString => {
    return new Date(dateString).toLocaleString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const salesColumns = [
    {
      key: 'saleDate',
      title: 'Date',
      render: value => formatDate(value),
    },
    {
      key: 'source',
      title: 'Type',
      render: value => (
        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
          value === 'wholesale' 
            ? 'bg-indigo-100 text-indigo-800' 
            : 'bg-pink-100 text-pink-800'
        }`}>
          {value === 'wholesale' ? 'Wholesale' : 'Retail'}
        </span>
      ),
    },
    {
      key: 'quantity',
      title: 'Quantity',
      render: value => `${(value || 0).toLocaleString()} units`,
    },
    {
      key: 'totalWeight',
      title: 'Weight',
      render: (value, row) => row.source === 'retail' ? `${Number(value || 0).toFixed(2)} kg` : '—',
    },
    {
      key: 'paperRate',
      title: 'Paper Rate',
      render: (value, row) => row.source === 'retail' ? formatCurrency(row.paperRate || 0) : '—',
    },
    {
      key: 'minusRate',
      title: 'Minus',
      render: (value, row) => row.source === 'retail' ? formatCurrency(row.minusRate || 0) : '—',
    },
    {
      key: 'actualRate',
      title: 'Actual Rate',
      render: (value, row) => row.source === 'retail' ? formatCurrency(row.actualRate || 0) : '—',
    },
    {
      key: 'amount',
      title: 'Amount',
      render: (value, row) => row.source === 'retail' ? formatCurrency(row.amount || 0) : '—',
    },
    {
      key: 'lifRate',
      title: 'LIF Rate',
      render: (value, row) => row.source === 'retail' ? formatCurrency(row.lifRate || 0) : '—',
    },
    {
      key: 'lifAmount',
      title: 'LIF Amount',
      render: (value, row) => row.source === 'retail' ? formatCurrency(row.lifAmount || 0) : '—',
    },
    {
      key: 'difference',
      title: 'Diff',
      render: (value, row) => {
        if (row.source !== 'retail') return '—';
        const val = row.difference || 0;
        return (
          <span className={val >= 0 ? 'text-green-700 font-semibold' : 'text-red-700 font-semibold'}>
            {formatCurrency(val)}
          </span>
        );
      },
    },
    {
      key: 'difference',
      title: 'Profit',
      render: (value, row) => {
        if (row.source !== 'retail') {
          // For wholesale, use the original profit calculation
          const val = value != null ? Number(value) : null;
          return val == null ? '—' : (
            <span className={val >= 0 ? 'text-green-700 font-semibold' : 'text-red-700 font-semibold'}>
              {formatCurrency(val)}
            </span>
          );
        } else {
          // For retail, profit = difference
          const val = row.difference || 0;
          return (
            <span className={val >= 0 ? 'text-green-700 font-semibold' : 'text-red-700 font-semibold'}>
              {formatCurrency(val)}
            </span>
          );
        }
      },
    },
    {
      key: 'paymentStatus',
      title: 'Payment Status',
      render: value => getPaymentStatusBadge(value),
    },
    {
      key: 'actions',
      title: 'Actions',
      render: (_, row) => (
        <Button
          variant="outline"
          size="sm"
                  onClick={() => {
                    if (row.source === 'retail') {
                      navigate(`/sales/retail/${row.id}`);
                    } else {
                      navigate(`/sales/${row.id}`);
                    }
                  }}
        >
          View
        </Button>
      ),
    },
  ];

  const paymentMethodOptions = [
    { value: 'CASH', label: 'Cash' },
    { value: 'BANK_TRANSFER', label: 'Bank Transfer' },
    { value: 'UPI', label: 'UPI' },
    { value: 'CHEQUE', label: 'Cheque' },
  ];

  const handlePaymentChange = (key, val) => {
    setPaymentForm(prev => ({ ...prev, [key]: val }));
  };

  const submitPayment = async () => {
    if (!paymentForm.amount && !paymentForm.paymentAmount) return;
    try {
      const payload = {
        paymentDate: paymentForm.paymentDate,
        amount: Number(paymentForm.amount || paymentForm.paymentAmount),
        paymentAmount: Number(paymentForm.paymentAmount || paymentForm.amount),
        paymentMethod: paymentForm.paymentMethod,
        referenceNumber: paymentForm.referenceNumber || undefined,
        remarks: paymentForm.remarks || undefined,
      };
    
      await customerApi.addCustomerPayment(id, payload);
      setPaymentForm(prev => ({ ...prev, amount: '', paymentAmount: '', referenceNumber: '', remarks: '' }));
      await loadPayments();
    } catch (e) {
      console.error('Failed to add payment', e);
    }
  };

  const ledgerColumns = [
    {
      key: 'date',
      title: 'Date',
      render: value => formatDate(value),
    },
    {
      key: 'type',
      title: 'Type',
      render: value => (
        <span
          className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
            value === 'payment'
              ? 'bg-green-100 text-green-800'
              : 'bg-blue-100 text-blue-800'
          }`}
        >
          {value.charAt(0).toUpperCase() + value.slice(1)}
        </span>
      ),
    },
    {
      key: 'description',
      title: 'Description',
    },
    {
      key: 'amount',
      title: 'Amount',
      render: value => (
        <span
          className={`font-semibold ${value > 0 ? 'text-red-600' : 'text-green-600'}`}
        >
          {value > 0 ? '+' : ''}
          {formatCurrency(Math.abs(value))}
        </span>
      ),
    },
    {
      key: 'balance',
      title: 'Balance',
      render: value => (
        <span className="font-semibold">{formatCurrency(value)}</span>
      ),
    },
  ];

  const handleEdit = () => {
    navigate(`/buyers/${id}/edit`);
  };

  const handleDelete = async () => {
    setDeleting(true);

    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 2000));

      // Navigate back to list
      navigate('/buyers');
    } catch (error) {
      console.error('Error deleting customer:', error);
    } finally {
      setDeleting(false);
      setShowDeleteModal(false);
    }
  };

  const handleNewSale = () => {
    // Open a lightweight picker modal
    setNewSalePickerOpen(true);
  };

  const [newSalePickerOpen, setNewSalePickerOpen] = useState(false);

  const handleReceivePayment = () => {
    // Navigate to payment form or open payment modal
    console.log('Receive payment for customer:', customer.id);
  };

  const handleExportPaymentLedger = () => {
    const combinedPayments = getCombinedPayments();
    exportCustomerPaymentLedgerToExcel(combinedPayments, customer.name);
  };



  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-96">
        <LoadingSpinner size="lg" text="Loading buyer details..." />
      </div>
    );
  }

  if (!customer) {
    return (
      <div className="text-center py-12">
        <h2 className="text-2xl font-bold text-gray-900">Buyer Not Found</h2>
        <p className="mt-2 text-gray-600">
          The buyer you're looking for doesn't exist.
        </p>
        <Button
          variant="primary"
          className="mt-4"
          onClick={() => navigate('/buyers')}
        >
          Back to Buyers
        </Button>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <div className="flex items-center space-x-3">
            <h1 className="text-2xl font-bold text-gray-900">
              {customer.name}
            </h1>
            {getActiveBadge(customer.isActive)}
          </div>
          <p className="mt-2 text-gray-600">
            Buyer ID: {customer.id}
          </p>
        </div>

        <div className="flex items-center space-x-3">
          <Button variant="outline" onClick={() => navigate('/buyers')}>
            Back to List
          </Button>
          <Button variant="outline" onClick={handleNewSale}>
            New Sale
          </Button>
          {/* Receive Payment button removed as requested */}
          <Button variant="outline" onClick={handleEdit}>
            Edit
          </Button>
          <Button variant="danger" onClick={() => setShowDeleteModal(true)}>
            Delete
          </Button>
        </div>
      </div>

      {/* New Sale Picker (global, so it works on any tab) */}
      {newSalePickerOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-30">
          <div className="bg-white rounded-lg shadow-xl w-full max-w-sm">
            <div className="px-5 py-4 border-b">
              <h4 className="text-lg font-semibold text-gray-900">Choose Sale Type</h4>
            </div>
            <div className="p-5 space-y-3">
              <Button
                className="w-full"
                onClick={() => {
                  setNewSalePickerOpen(false);
                  navigate('/sales/new', { state: { preselectedCustomer: customer, type: 'wholesale' } });
                }}
              >
                Wholesale Sale
              </Button>
              <Button
                variant="secondary"
                className="w-full"
                onClick={() => {
                  setNewSalePickerOpen(false);
                  navigate('/sales/new-retail', { state: { preselectedCustomer: customer, type: 'retail' } });
                }}
              >
                Retail Sale
              </Button>
            </div>
            <div className="px-5 py-3 border-t flex justify-end">
              <Button variant="outline" onClick={() => setNewSalePickerOpen(false)}>Cancel</Button>
            </div>
          </div>
        </div>
      )}

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
        <Card className="p-4">
          <div className="text-center">
            <p className="text-lg font-bold text-red-600 whitespace-nowrap overflow-hidden text-ellipsis">
              {formatCurrency(customer.outstandingBalance || 0)}
            </p>
            <p className="text-xs text-gray-600 whitespace-nowrap">Outstanding Balance</p>
          </div>
        </Card>
        <Card className="p-4">
          <div className="text-center">
            <p className="text-lg font-bold text-blue-600 whitespace-nowrap overflow-hidden text-ellipsis">
              {formatCurrency(customer.outstandingOpeningBalance || 0)}
            </p>
            <p className="text-xs text-gray-600 whitespace-nowrap">Opening Balance</p>
          </div>
        </Card>
        <Card className="p-4">
          <div className="text-center">
            <p className="text-lg font-bold text-indigo-600 whitespace-nowrap overflow-hidden text-ellipsis">
              {formatCurrency(customer.totalSales || 0)}
            </p>
            <p className="text-xs text-gray-600 whitespace-nowrap">Total Sales</p>
          </div>
        </Card>
        <Card className="p-4">
          <div className="text-center">
            <p className="text-lg font-bold text-green-600 whitespace-nowrap overflow-hidden text-ellipsis">
              {formatCurrency(customer.totalPaid || 0)}
            </p>
            <p className="text-xs text-gray-600 whitespace-nowrap">Total Paid</p>
          </div>
        </Card>
        <Card className="p-4">
          <div className="text-center">
            <p className="text-lg font-bold text-purple-600 whitespace-nowrap overflow-hidden text-ellipsis">
              {formatCurrency(customer.averageOrderValue || 0)}
            </p>
            <p className="text-xs text-gray-600 whitespace-nowrap">Average Order Value</p>
          </div>
        </Card>
      </div>

      {/* Tabs */}
      <div className="border-b border-gray-200">
        <nav className="-mb-px flex space-x-8">
          <button
            onClick={() => setActiveTab('overview')}
            className={`py-2 px-1 border-b-2 font-medium text-sm ${
              activeTab === 'overview'
                ? 'border-blue-500 text-blue-600'
                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
            }`}
          >
            Overview
          </button>
          <button
            onClick={() => setActiveTab('sales')}
            className={`py-2 px-1 border-b-2 font-medium text-sm ${
              activeTab === 'sales'
                ? 'border-blue-500 text-blue-600'
                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
            }`}
          >
            Sales History
          </button>
          <button
            onClick={() => setActiveTab('payments')}
            className={`py-2 px-1 border-b-2 font-medium text-sm ${
              activeTab === 'payments'
                ? 'border-blue-500 text-blue-600'
                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
            }`}
          >
            Payments
          </button>
          <button
            onClick={() => setActiveTab('ledger')}
            className={`py-2 px-1 border-b-2 font-medium text-sm ${
              activeTab === 'ledger'
                ? 'border-blue-500 text-blue-600'
                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
            }`}
          >
            Complete Ledger
          </button>
          <button
            onClick={() => setActiveTab('invoice')}
            className={`py-2 px-1 border-b-2 font-medium text-sm ${
              activeTab === 'invoice'
                ? 'border-blue-500 text-blue-600'
                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
            }`}
          >
            Invoice
          </button>
        </nav>
      </div>

      {/* Tab Content */}
      {activeTab === 'overview' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Contact Information */}
          <Card>
            <div className="px-6 py-4 border-b border-gray-200">
              <h3 className="text-lg font-medium text-gray-900">
                Contact Information
              </h3>
            </div>
            <div className="px-6 py-4 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-500">
                  Email
                </label>
                <p className="mt-1 text-sm text-gray-900">
                  <a
                    href={`mailto:${customer.email}`}
                    className="text-blue-600 hover:text-blue-800"
                  >
                    {customer.email}
                  </a>
                </p>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-500">
                  Phone
                </label>
                <p className="mt-1 text-sm text-gray-900">
                  <a
                    href={`tel:${customer.phone}`}
                    className="text-blue-600 hover:text-blue-800"
                  >
                    {customer.phone}
                  </a>
                </p>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-500">
                  Address
                </label>
                <p className="mt-1 text-sm text-gray-900">{customer.address}</p>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-500">
                  Contact Person
                </label>
                <p className="mt-1 text-sm text-gray-900">
                  {customer.contactPerson || '-'}
                </p>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-500">
                  Buyer Type
                </label>
                <p className="mt-1 text-sm text-gray-900">
                  <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                    customer.buyerType === 'WHOLESALER' 
                      ? 'bg-indigo-100 text-indigo-800' 
                      : 'bg-pink-100 text-pink-800'
                  }`}>
                    {customer.buyerType === 'WHOLESALER' ? 'Wholesaler' : 'Retailer'}
                  </span>
                </p>
              </div>
            </div>
          </Card>

          {/* Payment Information */}
          <Card>
            <div className="px-6 py-4 border-b border-gray-200">
              <h3 className="text-lg font-medium text-gray-900">
                Payment Information
              </h3>
            </div>
            <div className="px-6 py-4 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-500">
                  Payment Terms
                </label>
                <p className="mt-1 text-sm text-gray-900">
                  {customer.paymentTerms || 'N/A'}
                </p>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-500">
                  GST Number
                </label>
                <p className="mt-1 text-sm text-gray-900">{customer.gstNumber || 'N/A'}</p>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-500">
                  Opening Balance
                </label>
                <p className="mt-1 text-lg font-bold text-blue-600">
                  {formatCurrency(customer.outstandingOpeningBalance || 0)}
                </p>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-500">
                  Outstanding Balance
                </label>
                <p className="mt-1 text-sm text-gray-900 font-semibold text-red-600">
                  {formatCurrency(customer.outstandingBalance || 0)}
                </p>
                <p className="mt-1 text-xs text-gray-500">
                  Opening: {formatCurrency(customer.outstandingOpeningBalance || 0)} + 
                  Sales: {formatCurrency(customer.totalSales || 0)} - 
                  Paid: {formatCurrency(customer.totalPaid || 0)}
                </p>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-500">
                  Total Sales
                </label>
                <p className="mt-1 text-sm text-gray-900 font-semibold text-blue-600">
                  {formatCurrency(customer.totalSales || 0)}
                </p>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-500">
                  Total Paid
                </label>
                <p className="mt-1 text-sm text-gray-900 font-semibold text-green-600">
                  {formatCurrency(customer.totalPaid || 0)}
                </p>
                <div className="mt-2 text-xs text-gray-500 space-y-1">
                  <div>Customer Payments: {formatCurrency(payments.reduce((sum, p) => sum + Number(p.amount || p.paymentAmount || 0), 0))}</div>
                  <div>Sales Payments: {formatCurrency(salesHistory.reduce((sum, sale) => sum + Number(sale.paidAmount || 0), 0))}</div>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-500">
                  Payment Status
                </label>
                <p className="mt-1 text-sm text-gray-900">
                  {customer.outstandingBalance > 0 ? (
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-red-100 text-red-800">
                      Outstanding
                    </span>
                  ) : (
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                      Up to Date
                    </span>
                  )}
                </p>
              </div>
            </div>
          </Card>

          {/* Buyer Performance */}
          <Card className="lg:col-span-2">
            <div className="px-6 py-4 border-b border-gray-200">
              <h3 className="text-lg font-medium text-gray-900">
                Buyer Performance
              </h3>
            </div>
            <div className="px-6 py-4">
              <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                <div className="text-center">
                  <p className="text-2xl font-bold text-blue-600">
                    {formatCurrency(customer.averageOrderValue || 0)}
                  </p>
                  <p className="text-sm text-gray-600 mt-1">
                    Average Order Value
                  </p>
                </div>
                <div className="text-center">
                  <p className="text-2xl font-bold text-green-600">
                    {customer.daysSinceLastOrder || 0}
                  </p>
                  <p className="text-sm text-gray-600 mt-1">
                    Days Since Last Order
                  </p>
                </div>
                <div className="text-center">
                  <p className="text-2xl font-bold text-purple-600">
                    {customer.lastSaleDate ? formatDate(customer.lastSaleDate) : 'N/A'}
                  </p>
                  <p className="text-sm text-gray-600 mt-1">Last Sale Date</p>
                </div>
                <div className="text-center">
                  <p className="text-2xl font-bold text-orange-600">
                    {salesHistory.length}
                  </p>
                  <p className="text-sm text-gray-600 mt-1">Total Orders</p>
                </div>
              </div>
            </div>
          </Card>

          {/* Notes */}
          {customer.notes && (
            <Card className="lg:col-span-2">
              <div className="px-6 py-4 border-b border-gray-200">
                <h3 className="text-lg font-medium text-gray-900">Notes</h3>
              </div>
              <div className="px-6 py-4">
                <p className="text-sm text-gray-900 whitespace-pre-wrap">
                  {customer.notes}
                </p>
              </div>
            </Card>
          )}
        </div>
      )}

      {activeTab === 'sales' && (
        <div className="space-y-6">
        <Card>
          <div className="px-6 py-4 border-b border-gray-200">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-medium text-gray-900">Sales History</h3>
                <Button variant="primary" size="sm" onClick={handleNewSale}>New Sale</Button>
            </div>
          </div>
          {salesLoading ? (
            <div className="px-6 py-8 flex justify-center"><LoadingSpinner /></div>
          ) : (
            <Table
              data={salesHistory}
              columns={salesColumns}
              pagination
              pageSize={10}
                emptyMessage="No sales found for this buyer."
            />
          )}
        </Card>

          {/* New Sale Picker */}
          {newSalePickerOpen && (
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-30">
              <div className="bg-white rounded-lg shadow-xl w-full max-w-sm">
                <div className="px-5 py-4 border-b">
                  <h4 className="text-lg font-semibold text-gray-900">Choose Sale Type</h4>
                </div>
                <div className="p-5 space-y-3">
                  <Button
                    className="w-full"
                    onClick={() => {
                      setNewSalePickerOpen(false);
                      navigate('/sales/new', { state: { preselectedCustomer: customer, type: 'wholesale' } });
                    }}
                  >
                    Wholesale Sale
                  </Button>
                  <Button
                    variant="secondary"
                    className="w-full"
                    onClick={() => {
                      setNewSalePickerOpen(false);
                      navigate('/sales/new-retail', { state: { preselectedCustomer: customer, type: 'retail' } });
                    }}
                  >
                    Retail Sale
                  </Button>
                </div>
                <div className="px-5 py-3 border-t flex justify-end">
                  <Button variant="outline" onClick={() => setNewSalePickerOpen(false)}>Cancel</Button>
                </div>
              </div>
            </div>
          )}

          {/* Analytics removed as requested */}

          {/* Profit Analytics */}
          <Card className="overflow-hidden">
            <div
              className="px-6 py-4 border-b flex items-center justify-between"
              style={{
                background: 'linear-gradient(90deg, rgba(253,189,10,0.18) 0%, rgba(96,30,0,0.08) 100%)',
                borderColor: '#fdbd0a',
              }}
            >
              <h3 className="text-lg font-semibold" style={{ color: '#601e00' }}>Profit Analytics</h3>
              <div className="flex items-center gap-2">
                {['WEEK','MONTH','QUARTER','YEAR'].map(g => (
                  <button
                    key={g}
                    className={`px-3 py-1 rounded-full border shadow-sm`}
                    style={profitGroupBy===g
                      ? { background: '#fdbd0a', color: '#601e00', borderColor: '#601e00' }
                      : { background: '#ffffff', color: '#601e00', borderColor: '#601e00' }}
                    onClick={() => setProfitGroupBy(g)}
                  >
                    {g.charAt(0)+g.slice(1).toLowerCase()}
                  </button>
                ))}
              </div>
            </div>
            {(() => {
              // Helpers for bucketing
              const startOfWeek = d => {
                const nd = new Date(d); const day = (nd.getDay()+6)%7; nd.setDate(nd.getDate()-day); nd.setHours(0,0,0,0); return nd;
              };
              const startOfMonth = d => { const nd = new Date(d); nd.setDate(1); nd.setHours(0,0,0,0); return nd; };
              const startOfQuarter = d => { const nd = new Date(d); const q = Math.floor(nd.getMonth()/3); nd.setMonth(q*3,1); nd.setHours(0,0,0,0); return nd; };
              const startOfYear = d => { const nd = new Date(d); nd.setMonth(0,1); nd.setHours(0,0,0,0); return nd; };
              const endPlus = (start, type) => { const nd = new Date(start); if(type==='WEEK') nd.setDate(nd.getDate()+6); if(type==='MONTH') { nd.setMonth(nd.getMonth()+1); nd.setDate(0);} if(type==='QUARTER'){ nd.setMonth(nd.getMonth()+3); nd.setDate(0);} if(type==='YEAR'){ nd.setFullYear(nd.getFullYear()+1); nd.setDate(0);} nd.setHours(23,59,59,999); return nd; };

              const normalizeDate = (value) => {
                if (!value) return null;
                try {
                  if (Array.isArray(value)) {
                    const [y, m, d] = value;
                    if (y && m && d) return new Date(y, m - 1, d);
                  }
                  const d = new Date(value);
                  if (!isNaN(d)) return d;
                } catch (_) {}
                return null;
              };

              const keyFor = (date) => {
                const d = normalizeDate(date);
                if (!d) return null;
                if (profitGroupBy==='WEEK') return startOfWeek(d).toISOString();
                if (profitGroupBy==='MONTH') return startOfMonth(d).toISOString();
                if (profitGroupBy==='QUARTER') return startOfQuarter(d).toISOString();
                return startOfYear(d).toISOString();
              };

              const groups = {};
              salesHistory.forEach(s => {
                const dt = s.saleDate || s.date; if(!dt) return;
                const key = keyFor(dt); if(!key) return;
                if (!groups[key]) groups[key] = { start: new Date(key), sales: 0, profit: 0 };
                const amount = Number(s.saleAmount ?? s.totalAmount ?? 0);
                groups[key].sales += amount;
                // Profit calc: retail = amount - (lifRate * weight); wholesale unknown -> 0
                let p = 0;
                if (String(s.source) === 'retail') {
                  const lif = Number(s.lifRate ?? s.lif_rate ?? 0);
                  const wt = Number(s.totalWeight ?? s.weight ?? 0);
                  p = amount - (lif * wt);
                } else if (s.profit != null) {
                  p = Number(s.profit);
                }
                groups[key].profit += (isFinite(p) ? p : 0);
              });

              const rows = Object.values(groups)
                .sort((a,b) => a.start - b.start)
                .map(g => ({
                  start: g.start,
                  end: endPlus(g.start, profitGroupBy),
                  sales: g.sales,
                  profit: g.profit,
                }));

              if (rows.length === 0) {
                return <div className="p-6 text-sm text-gray-500">No data</div>;
              }

              return (
                <div className="overflow-x-auto p-4">
                  <table className="min-w-full divide-y divide-gray-200">
                    <thead>
                      <tr style={{ backgroundColor: '#fff4cc' }}>
                        <th className="px-4 py-2 text-left text-xs font-medium uppercase tracking-wider" style={{ color: '#601e00' }}>Period</th>
                        <th className="px-4 py-2 text-left text-xs font-medium uppercase tracking-wider" style={{ color: '#601e00' }}>Date Range</th>
                        <th className="px-4 py-2 text-left text-xs font-medium uppercase tracking-wider" style={{ color: '#601e00' }}>Total Sales</th>
                        <th className="px-4 py-2 text-left text-xs font-medium uppercase tracking-wider" style={{ color: '#601e00' }}>Profit</th>
                      </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                      {rows.map((r,idx) => (
                        <tr key={idx}>
                          <td className="px-4 py-2 text-sm" style={{ color: '#601e00' }}>{profitGroupBy.charAt(0)+profitGroupBy.slice(1).toLowerCase()}</td>
                          <td className="px-4 py-2 text-sm" style={{ color: '#601e00' }}>{r.start.toLocaleDateString()} - {r.end.toLocaleDateString()}</td>
                          <td className="px-4 py-2 text-sm font-medium" style={{ color: '#601e00' }}>{new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' }).format(r.sales)}</td>
                          <td className={`px-4 py-2 text-sm font-semibold ${r.profit >= 0 ? '' : 'text-red-700'}`} style={r.profit >= 0 ? { color: '#601e00' } : undefined}>{new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' }).format(r.profit)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              );
            })()}
          </Card>
        </div>
      )}

      {activeTab === 'payments' && (
        <Card>
          <div className="px-6 py-4 border-b border-gray-200">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-medium text-gray-900">Payments</h3>
              <Button 
                variant="primary" 
                size="sm" 
                onClick={handleExportPaymentLedger}
              >
                Export Excel
              </Button>
            </div>
          </div>
          <div className="px-6 py-4 space-y-4">
            {/* Payment Information Note */}
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
              <div className="flex items-start">
                <div className="flex-shrink-0">
                  <svg className="h-5 w-5 text-blue-400" viewBox="0 0 20 20" fill="currentColor">
                    <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
                  </svg>
                </div>
                <div className="ml-3">
                  <h3 className="text-sm font-medium text-blue-800">
                    Payment Information
                  </h3>
                  <div className="mt-2 text-sm text-blue-700">
                    <p>Payments for this buyer include both direct customer payments and payments made through sales. To add new payments, please go to the specific sale and add payments there.</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Combined Payments Table */}
            {paymentsLoading ? (
              <div className="py-6 flex justify-center"><LoadingSpinner /></div>
            ) : (
              <Table
                data={getCombinedPayments()}
                columns={[
                  { key: 'date', title: 'Date', render: v => formatDate(v) },
                  { key: 'amount', title: 'Amount', render: v => formatCurrency(v) },
                  { key: 'method', title: 'Method' },
                  { key: 'reference', title: 'Reference' },
                  { key: 'remarks', title: 'Remarks' },
                  { key: 'source', title: 'Source', render: v => (
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                      v === 'customer' ? 'bg-blue-100 text-blue-800'
                        : v === 'retail-sale' ? 'bg-pink-100 text-pink-800'
                        : 'bg-indigo-100 text-indigo-800'
                    }`}>
                      {v === 'customer' ? 'Direct Payment' : v === 'retail-sale' ? 'Retail Sale Payment' : 'Wholesale Sale Payment'}
                    </span>
                  )},
                  { key: 'saleId', title: 'Sale ID', render: (v, row) => v ? (
                    <button 
                      onClick={() => navigate(row.source === 'retail-sale' ? `/sales/retail/${v}` : `/sales/${v}`)}
                      className="text-blue-600 hover:text-blue-800 underline"
                    >
                      {v}
                    </button>
                  ) : '-' },
                ]}
                pagination
                pageSize={10}
                emptyMessage="No payments recorded yet."
              />
            )}
          </div>
        </Card>
      )}

      {/* Complete Ledger Tab */}
      {activeTab === 'ledger' && customer && (
        <CustomerLedger customerId={id} customerName={customer.name} />
      )}

      {/* Invoice Tab */}
      {activeTab === 'invoice' && customer && (
        <CustomerInvoice customerId={id} customerName={customer.name} />
      )}

      {/* Delete Confirmation Modal */}
      <ConfirmModal
        isOpen={showDeleteModal}
        onClose={() => setShowDeleteModal(false)}
        onConfirm={handleDelete}
        title="Delete Buyer"
        message={`Are you sure you want to delete buyer ${customer.name}? This action cannot be undone and will affect all related sales records.`}
        confirmText={deleting ? 'Deleting...' : 'Delete'}
        variant="danger"
      />
    </div>
  );
};

export default CustomerDetailPage;
