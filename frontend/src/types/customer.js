/**
 * Customer related type definitions and data models
 */

import { createAddress } from './common';

/**
 * Customer data model
 * @typedef {Object} Customer
 * @property {string} id - Unique customer ID
 * @property {string} name - Customer name
 * @property {string} contactNumber - Primary contact number
 * @property {string} email - Email address
 * @property {Object} address - Customer address
 * @property {string} gstNumber - GST registration number
 * @property {string} paymentTerms - Payment terms description
 * @property {number} receivableBalance - Outstanding receivable amount
 * @property {number} totalSales - Total sales amount
 * @property {number} totalTransactions - Total number of transactions
 * @property {boolean} isActive - Whether customer is active
 * @property {Date} createdAt - Creation timestamp
 * @property {Date} updatedAt - Last update timestamp
 * @property {string} notes - Additional notes
 */
export const createCustomer = () => ({
  id: '',
  name: '',
  contactNumber: '',
  email: '',
  address: createAddress(),
  gstNumber: '',
  paymentTerms: '',
  receivableBalance: 0,
  totalSales: 0,
  totalTransactions: 0,
  isActive: true,
  createdAt: new Date(),
  updatedAt: new Date(),
  notes: '',
});

/**
 * Create customer request data model
 * @typedef {Object} CreateCustomerRequest
 */
export const createCustomerRequest = () => ({
  name: '',
  contactNumber: '',
  email: '',
  address: createAddress(),
  gstNumber: '',
  paymentTerms: '',
  notes: '',
});

/**
 * Update customer request data model
 * @typedef {Object} UpdateCustomerRequest
 */
export const createUpdateCustomerRequest = () => ({
  name: '',
  contactNumber: '',
  email: '',
  address: createAddress(),
  gstNumber: '',
  paymentTerms: '',
  isActive: true,
  notes: '',
});

/**
 * Customer filters for search and filtering
 * @typedef {Object} CustomerFilters
 */
export const createCustomerFilters = () => ({
  name: '',
  city: '',
  state: '',
  hasReceivables: null,
  isActive: true,
  minReceivable: 0,
  maxReceivable: 0,
  page: 0,
  size: 10,
  sortBy: 'name',
  sortDirection: 'asc',
});

/**
 * Customer payment entry
 * @typedef {Object} CustomerPaymentEntry
 */
export const createCustomerPaymentEntry = () => ({
  id: '',
  customerId: '',
  saleId: '',
  amount: 0,
  paymentDate: new Date(),
  paymentMethod: '', // CASH, BANK_TRANSFER, CHEQUE, UPI
  reference: '',
  notes: '',
  createdAt: new Date(),
  updatedAt: new Date(),
});

/**
 * Customer summary for reports
 * @typedef {Object} CustomerSummary
 */
export const createCustomerSummary = () => ({
  totalCustomers: 0,
  activeCustomers: 0,
  totalReceivables: 0,
  averageReceivable: 0,
  topCustomersBySales: [],
  topCustomersByReceivables: [],
});

/**
 * Customer ledger entry for transaction history
 * @typedef {Object} CustomerLedgerEntry
 */
export const createCustomerLedgerEntry = () => ({
  id: '',
  customerId: '',
  transactionType: '', // SALE, PAYMENT, ADJUSTMENT
  referenceId: '',
  date: new Date(),
  description: '',
  debitAmount: 0,
  creditAmount: 0,
  balance: 0,
  createdAt: new Date(),
});

/**
 * Customer performance metrics
 * @typedef {Object} CustomerPerformance
 */
export const createCustomerPerformance = () => ({
  customerId: '',
  totalSales: 0,
  totalAmount: 0,
  averageOrderValue: 0,
  paymentReliability: 0, // Percentage
  profitContribution: 0,
  lastSaleDate: null,
  monthlyTrends: [],
  preferredProducts: [],
});

/**
 * Customer credit limit information
 * @typedef {Object} CustomerCreditLimit
 */
export const createCustomerCreditLimit = () => ({
  customerId: '',
  creditLimit: 0,
  availableCredit: 0,
  usedCredit: 0,
  creditUtilization: 0, // Percentage
  lastReviewDate: new Date(),
  nextReviewDate: new Date(),
});

/**
 * Validate customer data
 * @param {Object} customer - Customer object to validate
 * @returns {Object} Validation result with isValid and errors
 */
export const validateCustomer = customer => {
  const errors = [];

  if (!customer.name || customer.name.trim().length < 2) {
    errors.push('Customer name must be at least 2 characters');
  }
  if (!customer.contactNumber || !/^[6-9]\d{9}$/.test(customer.contactNumber)) {
    errors.push('Valid contact number is required');
  }
  if (customer.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(customer.email)) {
    errors.push('Valid email address is required');
  }
  if (!customer.address?.street) errors.push('Street address is required');
  if (!customer.address?.city) errors.push('City is required');
  if (!customer.address?.state) errors.push('State is required');
  if (
    !customer.address?.pincode ||
    !/^[1-9][0-9]{5}$/.test(customer.address.pincode)
  ) {
    errors.push('Valid pincode is required');
  }
  if (
    customer.gstNumber &&
    !/^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/.test(
      customer.gstNumber
    )
  ) {
    errors.push('Valid GST number is required');
  }

  return {
    isValid: errors.length === 0,
    errors,
  };
};
