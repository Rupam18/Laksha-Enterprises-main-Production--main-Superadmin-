/**
 * Vendor related type definitions and data models
 */

import { createAddress } from './common';

/**
 * Vendor data model
 * @typedef {Object} Vendor
 * @property {string} id - Unique vendor ID
 * @property {string} name - Vendor name
 * @property {string} contactNumber - Primary contact number
 * @property {string} email - Email address
 * @property {Object} address - Vendor address
 * @property {string} gstNumber - GST registration number
 * @property {string} paymentTerms - Payment terms description
 * @property {number} outstandingBalance - Outstanding payment amount
 * @property {number} totalPurchases - Total purchase amount
 * @property {number} totalTransactions - Total number of transactions
 * @property {boolean} isActive - Whether vendor is active
 * @property {Date} createdAt - Creation timestamp
 * @property {Date} updatedAt - Last update timestamp
 * @property {string} notes - Additional notes
 */
export const createVendor = () => ({
  id: '',
  name: '',
  contactNumber: '',
  email: '',
  address: createAddress(),
  gstNumber: '',
  paymentTerms: '',
  outstandingBalance: 0,
  totalPurchases: 0,
  totalTransactions: 0,
  isActive: true,
  createdAt: new Date(),
  updatedAt: new Date(),
  notes: '',
});

/**
 * Create vendor request data model
 * @typedef {Object} CreateVendorRequest
 */
export const createVendorRequest = () => ({
  name: '',
  contactNumber: '',
  email: '',
  address: createAddress(),
  gstNumber: '',
  paymentTerms: '',
  notes: '',
});

/**
 * Update vendor request data model
 * @typedef {Object} UpdateVendorRequest
 */
export const createUpdateVendorRequest = () => ({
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
 * Vendor filters for search and filtering
 * @typedef {Object} VendorFilters
 */
export const createVendorFilters = () => ({
  name: '',
  city: '',
  state: '',
  hasOutstanding: null,
  isActive: true,
  minOutstanding: 0,
  maxOutstanding: 0,
  page: 0,
  size: 10,
  sortBy: 'name',
  sortDirection: 'asc',
});

/**
 * Vendor payment ledger entry
 * @typedef {Object} VendorPaymentEntry
 */
export const createVendorPaymentEntry = () => ({
  id: '',
  vendorId: '',
  purchaseId: '',
  amount: 0,
  paymentDate: new Date(),
  paymentMethod: '', // CASH, BANK_TRANSFER, CHEQUE, UPI
  reference: '',
  notes: '',
  createdAt: new Date(),
  updatedAt: new Date(),
});

/**
 * Vendor summary for reports
 * @typedef {Object} VendorSummary
 */
export const createVendorSummary = () => ({
  totalVendors: 0,
  activeVendors: 0,
  totalOutstanding: 0,
  averageOutstanding: 0,
  topVendorsByPurchase: [],
  topVendorsByOutstanding: [],
});

/**
 * Vendor ledger entry for transaction history
 * @typedef {Object} VendorLedgerEntry
 */
export const createVendorLedgerEntry = () => ({
  id: '',
  vendorId: '',
  transactionType: '', // PURCHASE, PAYMENT, ADJUSTMENT
  referenceId: '',
  date: new Date(),
  description: '',
  debitAmount: 0,
  creditAmount: 0,
  balance: 0,
  createdAt: new Date(),
});

/**
 * Vendor performance metrics
 * @typedef {Object} VendorPerformance
 */
export const createVendorPerformance = () => ({
  vendorId: '',
  totalPurchases: 0,
  totalAmount: 0,
  averageOrderValue: 0,
  paymentReliability: 0, // Percentage
  qualityRating: 0, // 1-5 scale
  deliveryRating: 0, // 1-5 scale
  lastPurchaseDate: null,
  monthlyTrends: [],
});

/**
 * Validate vendor data
 * @param {Object} vendor - Vendor object to validate
 * @returns {Object} Validation result with isValid and errors
 */
export const validateVendor = vendor => {
  const errors = [];

  if (!vendor.name || vendor.name.trim().length < 2) {
    errors.push('Vendor name must be at least 2 characters');
  }
  if (!vendor.contactNumber || !/^[6-9]\d{9}$/.test(vendor.contactNumber)) {
    errors.push('Valid contact number is required');
  }
  if (vendor.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(vendor.email)) {
    errors.push('Valid email address is required');
  }
  if (!vendor.address?.street) errors.push('Street address is required');
  if (!vendor.address?.city) errors.push('City is required');
  if (!vendor.address?.state) errors.push('State is required');
  if (
    !vendor.address?.pincode ||
    !/^[1-9][0-9]{5}$/.test(vendor.address.pincode)
  ) {
    errors.push('Valid pincode is required');
  }
  if (
    vendor.gstNumber &&
    !/^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/.test(
      vendor.gstNumber
    )
  ) {
    errors.push('Valid GST number is required');
  }

  return {
    isValid: errors.length === 0,
    errors,
  };
};
