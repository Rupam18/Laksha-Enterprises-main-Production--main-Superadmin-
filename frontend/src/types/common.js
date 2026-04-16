/**
 * Common type definitions and data models for the Poultry Management System
 * These serve as JavaScript equivalents of TypeScript interfaces
 */

/**
 * Address data model
 * @typedef {Object} Address
 * @property {string} street - Street address
 * @property {string} city - City name
 * @property {string} state - State name
 * @property {string} pincode - Postal code
 */
export const createAddress = () => ({
  street: '',
  city: '',
  state: '',
  pincode: '',
});

/**
 * Payment Status enumeration
 * @readonly
 * @enum {string}
 */
export const PaymentStatus = Object.freeze({
  PAID: 'PAID',
  PARTIAL: 'PARTIAL',
  PENDING: 'PENDING',
});

/**
 * User Role enumeration
 * @readonly
 * @enum {string}
 */
export const UserRole = Object.freeze({
  ADMIN: 'ADMIN',
  ACCOUNTANT: 'ACCOUNTANT',
  STAFF: 'STAFF',
});

/**
 * Expense Category enumeration
 * @readonly
 * @enum {string}
 */
export const ExpenseCategory = Object.freeze({
  FUEL: 'FUEL',
  MAINTENANCE: 'MAINTENANCE',
  FEED: 'FEED',
  LABOUR: 'LABOUR',
  MISCELLANEOUS: 'MISCELLANEOUS',
});

/**
 * API Response wrapper
 * @typedef {Object} ApiResponse
 * @property {boolean} success - Whether the request was successful
 * @property {*} data - Response data
 * @property {string} message - Response message
 * @property {Array} errors - Array of error messages
 * @property {number} timestamp - Response timestamp
 */
export const createApiResponse = () => ({
  success: false,
  data: null,
  message: '',
  errors: [],
  timestamp: Date.now(),
});

/**
 * Pagination information
 * @typedef {Object} PaginationInfo
 * @property {number} page - Current page number (0-based)
 * @property {number} size - Page size
 * @property {number} totalElements - Total number of elements
 * @property {number} totalPages - Total number of pages
 * @property {boolean} first - Whether this is the first page
 * @property {boolean} last - Whether this is the last page
 */
export const createPaginationInfo = () => ({
  page: 0,
  size: 10,
  totalElements: 0,
  totalPages: 0,
  first: true,
  last: true,
});

/**
 * Date range filter
 * @typedef {Object} DateRange
 * @property {Date|null} startDate - Start date
 * @property {Date|null} endDate - End date
 */
export const createDateRange = () => ({
  startDate: null,
  endDate: null,
});

/**
 * Sort configuration
 * @typedef {Object} SortConfig
 * @property {string} field - Field to sort by
 * @property {'asc'|'desc'} direction - Sort direction
 */
export const createSortConfig = (field = '', direction = 'asc') => ({
  field,
  direction,
});

/**
 * Filter configuration
 * @typedef {Object} FilterConfig
 * @property {string} field - Field to filter
 * @property {'equals'|'contains'|'startsWith'|'endsWith'|'greaterThan'|'lessThan'} operator - Filter operator
 * @property {*} value - Filter value
 */
export const createFilterConfig = (
  field = '',
  operator = 'equals',
  value = ''
) => ({
  field,
  operator,
  value,
});

/**
 * Error details for API responses
 * @typedef {Object} ErrorDetail
 * @property {string} field - Field that caused the error
 * @property {string} message - Error message
 * @property {string} code - Error code
 */
export const createErrorDetail = (field = '', message = '', code = '') => ({
  field,
  message,
  code,
});

/**
 * File attachment information
 * @typedef {Object} FileAttachment
 * @property {string} id - File ID
 * @property {string} name - Original filename
 * @property {string} url - File URL
 * @property {number} size - File size in bytes
 * @property {string} type - MIME type
 * @property {Date} uploadedAt - Upload timestamp
 */
export const createFileAttachment = () => ({
  id: '',
  name: '',
  url: '',
  size: 0,
  type: '',
  uploadedAt: new Date(),
});
