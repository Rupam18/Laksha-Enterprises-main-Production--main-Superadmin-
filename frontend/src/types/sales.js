/**
 * Sales related type definitions and data models
 */

import { PaymentStatus } from './common';

/**
 * Sale data model
 * @typedef {Object} Sale
 * @property {string} id - Unique sale ID
 * @property {string} customerId - Customer ID
 * @property {Date} saleDate - Date of sale
 * @property {string} vehicleNumber - Vehicle registration number
 * @property {number} quantity - Number of birds sold
 * @property {number} weight - Total weight in kg
 * @property {number} rate - Rate per kg
 * @property {number} mortalityAtCustomer - Number of dead birds at customer location
 * @property {number} saleAmount - Total sale amount
 * @property {string} paymentStatus - Payment status (PAID, PARTIAL, PENDING)
 * @property {number} profitMargin - Profit margin percentage
 * @property {number} profitAmount - Absolute profit amount
 * @property {Array<Object>} invoiceAttachments - Invoice file attachments
 * @property {Date} createdAt - Creation timestamp
 * @property {Date} updatedAt - Last update timestamp
 * @property {string} notes - Additional notes
 */
export const createSale = () => ({
  id: '',
  customerId: '',
  saleDate: new Date(),
  vehicleNumber: '',
  quantity: 0,
  weight: 0,
  rate: 0,
  mortalityAtCustomer: 0,
  saleAmount: 0,
  paymentStatus: PaymentStatus.PENDING,
  profitMargin: 0,
  profitAmount: 0,
  invoiceAttachments: [],
  createdAt: new Date(),
  updatedAt: new Date(),
  notes: '',
});

/**
 * Create sale request data model
 * @typedef {Object} CreateSaleRequest
 */
export const createSaleRequest = () => ({
  customerId: '',
  saleDate: new Date(),
  vehicleNumber: '',
  quantity: 0,
  weight: 0,
  rate: 0,
  mortalityAtCustomer: 0,
  invoiceAttachments: [],
  notes: '',
});

/**
 * Update sale request data model
 * @typedef {Object} UpdateSaleRequest
 */
export const createUpdateSaleRequest = () => ({
  customerId: '',
  saleDate: new Date(),
  vehicleNumber: '',
  quantity: 0,
  weight: 0,
  rate: 0,
  mortalityAtCustomer: 0,
  paymentStatus: PaymentStatus.PENDING,
  invoiceAttachments: [],
  notes: '',
});

/**
 * Sales filters for search and filtering
 * @typedef {Object} SalesFilters
 */
export const createSalesFilters = () => ({
  customerId: '',
  customerName: '',
  startDate: null,
  endDate: null,
  paymentStatus: '',
  minAmount: 0,
  maxAmount: 0,
  minProfitMargin: 0,
  maxProfitMargin: 0,
  vehicleNumber: '',
  page: 0,
  size: 10,
  sortBy: 'saleDate',
  sortDirection: 'desc',
});

/**
 * Sales report data model
 * @typedef {Object} SalesReport
 */
export const createSalesReport = () => ({
  totalSales: 0,
  totalAmount: 0,
  totalQuantity: 0,
  totalWeight: 0,
  averageRate: 0,
  averageProfitMargin: 0,
  totalProfit: 0,
  averageWeight: 0,
  paymentStatusBreakdown: {
    [PaymentStatus.PAID]: { count: 0, amount: 0 },
    [PaymentStatus.PARTIAL]: { count: 0, amount: 0 },
    [PaymentStatus.PENDING]: { count: 0, amount: 0 },
  },
  monthlyTrends: [],
  topCustomers: [],
  profitTrends: [],
  dateRange: {
    startDate: null,
    endDate: null,
  },
});

/**
 * Sales summary for dashboard
 * @typedef {Object} SalesSummary
 */
export const createSalesSummary = () => ({
  todaySales: 0,
  todayAmount: 0,
  todayProfit: 0,
  monthlySales: 0,
  monthlyAmount: 0,
  monthlyProfit: 0,
  pendingPayments: 0,
  pendingAmount: 0,
  averageDailySale: 0,
  averageProfitMargin: 0,
});

/**
 * Sales payment record
 * @typedef {Object} SalesPayment
 */
export const createSalesPayment = () => ({
  id: '',
  saleId: '',
  amount: 0,
  paymentDate: new Date(),
  paymentMethod: '', // CASH, BANK_TRANSFER, CHEQUE, UPI
  reference: '',
  notes: '',
  createdAt: new Date(),
});

/**
 * Profit analysis data model
 * @typedef {Object} ProfitAnalysis
 */
export const createProfitAnalysis = () => ({
  totalRevenue: 0,
  totalCost: 0,
  grossProfit: 0,
  profitMargin: 0,
  bestPerformingCustomers: [],
  profitByMonth: [],
  profitByProduct: [],
});

/**
 * Validate sale data
 * @param {Object} sale - Sale object to validate
 * @returns {Object} Validation result with isValid and errors
 */
export const validateSale = sale => {
  const errors = [];

  if (!sale.customerId) errors.push('Customer is required');
  if (!sale.saleDate) errors.push('Sale date is required');
  if (!sale.vehicleNumber) errors.push('Vehicle number is required');
  if (!sale.quantity || sale.quantity <= 0)
    errors.push('Quantity must be greater than 0');
  if (!sale.weight || sale.weight <= 0)
    errors.push('Weight must be greater than 0');
  if (!sale.rate || sale.rate <= 0) errors.push('Rate must be greater than 0');
  if (sale.mortalityAtCustomer < 0)
    errors.push('Mortality count cannot be negative');

  return {
    isValid: errors.length === 0,
    errors,
  };
};
