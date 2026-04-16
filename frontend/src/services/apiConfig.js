/**
 * API Configuration and Endpoints
 * Centralized configuration for all API endpoints
 */

import { API_CONFIG } from '../utils/constants';

/**
 * API Endpoints configuration
 */
export const API_ENDPOINTS = {
  // Authentication endpoints
  AUTH: {
    LOGIN: '/auth/login',
    LOGOUT: '/auth/logout',
    REFRESH: '/auth/refresh',
    CHANGE_PASSWORD: '/auth/change-password',
    RESET_PASSWORD: '/auth/reset-password',
    RESET_PASSWORD_CONFIRM: '/auth/reset-password/confirm',
    PROFILE: '/auth/profile',
  },

  // User management endpoints
  USERS: {
    BASE: '/users',
    BY_ID: id => `/users/${id}`,
    PROFILE: '/users/profile',
    CHANGE_PASSWORD: '/users/change-password',
    PERMISSIONS: '/users/permissions',
    ROLES: '/users/roles',
  },

  // Purchase endpoints
  PURCHASES: {
    BASE: '/purchases',
    BY_ID: id => `/purchases/${id}`,
    BY_VENDOR: vendorId => `/purchases/vendor/${vendorId}`,
    REPORTS: '/purchases/reports',
    SUMMARY: '/purchases/summary',
    PAYMENTS: '/purchases/payments',
    PAYMENT_BY_ID: id => `/purchases/payments/${id}`,
    EXPORT: '/purchases/export',
  },

  // Sales endpoints
  SALES: {
    BASE: '/sales',
    BY_ID: id => `/sales/${id}`,
    BY_CUSTOMER: customerId => `/sales/customer/${customerId}`,
    REPORTS: '/sales/reports',
    SUMMARY: '/sales/summary',
    PAYMENTS: '/sales/payments',
    PAYMENT_BY_ID: id => `/sales/payments/${id}`,
    PROFIT_ANALYSIS: '/sales/profit-analysis',
    EXPORT: '/sales/export',
  },

  // Vendor endpoints
  VENDORS: {
    BASE: '/vendors',
    BY_ID: id => `/vendors/${id}`,
    SUMMARY: '/vendors/summary',
    LEDGER: id => `/vendors/${id}/ledger`,
    PAYMENTS: id => `/vendors/${id}/payments`,
    PERFORMANCE: id => `/vendors/${id}/performance`,
    EXPORT: '/vendors/export',
  },

  // Customer endpoints
  CUSTOMERS: {
    BASE: '/customers',
    BY_ID: id => `/customers/${id}`,
    SUMMARY: '/customers/summary',
    LEDGER: id => `/customers/${id}/ledger`,
    PAYMENTS: id => `/customers/${id}/payments`,
    PERFORMANCE: id => `/customers/${id}/performance`,
    CREDIT_LIMIT: id => `/customers/${id}/credit-limit`,
    EXPORT: '/customers/export',
  },

  // Expense endpoints
  EXPENSES: {
    BASE: '/expenses',
    BY_ID: id => `/expenses/${id}`,
    CATEGORIES: '/expenses/categories',
    REPORTS: '/expenses/reports',
    SUMMARY: '/expenses/summary',
    RECURRING: '/expenses/recurring',
    RECURRING_BY_ID: id => `/expenses/recurring/${id}`,
    BUDGET: '/expenses/budget',
    EXPORT: '/expenses/export',
  },

  // Dashboard endpoints
  DASHBOARD: {
    SUMMARY: '/dashboard/summary',
    RECENT_TRANSACTIONS: '/dashboard/recent-transactions',
    ALERTS: '/dashboard/alerts',
    METRICS: '/dashboard/metrics',
  },

  // Reports endpoints
  REPORTS: {
    BUSINESS: '/reports/business',
    PROFIT_LOSS: '/reports/profit-loss',
    CASH_FLOW: '/reports/cash-flow',
    INVENTORY: '/reports/inventory',
    TAX: '/reports/tax',
    CUSTOM: '/reports/custom',
  },

  // File upload endpoints
  FILES: {
    UPLOAD: '/files/upload',
    DOWNLOAD: id => `/files/${id}/download`,
    DELETE: id => `/files/${id}`,
    INVOICE_UPLOAD: '/files/invoices/upload',
    RECEIPT_UPLOAD: '/files/receipts/upload',
  },

  // Settings endpoints
  SETTINGS: {
    COMPANY: '/settings/company',
    PREFERENCES: '/settings/preferences',
    NOTIFICATIONS: '/settings/notifications',
    BACKUP: '/settings/backup',
    RESTORE: '/settings/restore',
  },
};

/**
 * HTTP Methods enum
 */
export const HTTP_METHODS = {
  GET: 'GET',
  POST: 'POST',
  PUT: 'PUT',
  PATCH: 'PATCH',
  DELETE: 'DELETE',
};

/**
 * Request timeout configurations for different types of requests
 */
export const TIMEOUT_CONFIG = {
  DEFAULT: API_CONFIG.TIMEOUT,
  UPLOAD: 60000, // 60 seconds for file uploads
  DOWNLOAD: 120000, // 2 minutes for file downloads
  REPORT: 30000, // 30 seconds for report generation
  QUICK: 5000, // 5 seconds for quick operations
};

/**
 * Content types
 */
export const CONTENT_TYPES = {
  JSON: 'application/json',
  FORM_DATA: 'multipart/form-data',
  URL_ENCODED: 'application/x-www-form-urlencoded',
  TEXT: 'text/plain',
  PDF: 'application/pdf',
  EXCEL: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
};

/**
 * Response status codes
 */
export const STATUS_CODES = {
  OK: 200,
  CREATED: 201,
  NO_CONTENT: 204,
  BAD_REQUEST: 400,
  UNAUTHORIZED: 401,
  FORBIDDEN: 403,
  NOT_FOUND: 404,
  CONFLICT: 409,
  UNPROCESSABLE_ENTITY: 422,
  INTERNAL_SERVER_ERROR: 500,
  BAD_GATEWAY: 502,
  SERVICE_UNAVAILABLE: 503,
};

/**
 * API Response status messages
 */
export const STATUS_MESSAGES = {
  [STATUS_CODES.OK]: 'Success',
  [STATUS_CODES.CREATED]: 'Created successfully',
  [STATUS_CODES.NO_CONTENT]: 'No content',
  [STATUS_CODES.BAD_REQUEST]: 'Bad request',
  [STATUS_CODES.UNAUTHORIZED]: 'Unauthorized',
  [STATUS_CODES.FORBIDDEN]: 'Forbidden',
  [STATUS_CODES.NOT_FOUND]: 'Not found',
  [STATUS_CODES.CONFLICT]: 'Conflict',
  [STATUS_CODES.UNPROCESSABLE_ENTITY]: 'Validation error',
  [STATUS_CODES.INTERNAL_SERVER_ERROR]: 'Internal server error',
  [STATUS_CODES.BAD_GATEWAY]: 'Bad gateway',
  [STATUS_CODES.SERVICE_UNAVAILABLE]: 'Service unavailable',
};

/**
 * Build URL with query parameters
 * @param {string} baseUrl - Base URL
 * @param {Object} params - Query parameters
 * @returns {string} URL with query parameters
 */
export const buildUrl = (baseUrl, params = {}) => {
  const url = new URL(baseUrl, API_CONFIG.BASE_URL);

  Object.keys(params).forEach(key => {
    const value = params[key];
    if (value !== null && value !== undefined && value !== '') {
      if (Array.isArray(value)) {
        value.forEach(item => url.searchParams.append(key, item));
      } else {
        url.searchParams.append(key, value);
      }
    }
  });

  return url.toString();
};

/**
 * Build pagination parameters
 * @param {number} page - Page number (0-based)
 * @param {number} size - Page size
 * @param {string} sortBy - Sort field
 * @param {string} sortDirection - Sort direction (asc/desc)
 * @returns {Object} Pagination parameters
 */
export const buildPaginationParams = (
  page = 0,
  size = 10,
  sortBy = 'id',
  sortDirection = 'asc'
) => {
  return {
    page,
    size,
    sort: `${sortBy},${sortDirection}`,
  };
};

/**
 * Build date range parameters
 * @param {Date} startDate - Start date
 * @param {Date} endDate - End date
 * @returns {Object} Date range parameters
 */
export const buildDateRangeParams = (startDate, endDate) => {
  const params = {};

  if (startDate) {
    params.startDate = startDate.toISOString().split('T')[0];
  }

  if (endDate) {
    params.endDate = endDate.toISOString().split('T')[0];
  }

  return params;
};

/**
 * Get error message from response
 * @param {Object} error - Error object
 * @returns {string} Error message
 */
export const getErrorMessage = error => {
  if (error.response?.data?.message) {
    return error.response.data.message;
  }

  if (error.response?.data?.error) {
    return error.response.data.error;
  }

  if (error.response?.status) {
    return STATUS_MESSAGES[error.response.status] || 'An error occurred';
  }

  return error.message || 'An unexpected error occurred';
};

/**
 * Check if error is retryable
 * @param {Object} error - Error object
 * @returns {boolean} Whether error is retryable
 */
export const isRetryableError = error => {
  if (!error.response) {
    return true; // Network errors are retryable
  }

  const status = error.response.status;
  return status >= 500 || status === 408 || status === 429;
};

/**
 * Default request configuration
 */
export const DEFAULT_CONFIG = {
  timeout: TIMEOUT_CONFIG.DEFAULT,
  headers: {
    'Content-Type': CONTENT_TYPES.JSON,
    Accept: CONTENT_TYPES.JSON,
  },
};

export default {
  API_ENDPOINTS,
  HTTP_METHODS,
  TIMEOUT_CONFIG,
  CONTENT_TYPES,
  STATUS_CODES,
  STATUS_MESSAGES,
  buildUrl,
  buildPaginationParams,
  buildDateRangeParams,
  getErrorMessage,
  isRetryableError,
  DEFAULT_CONFIG,
};
