/**
 * API Endpoints configuration for the Poultry Management System
 * Centralized endpoint definitions for all API routes
 */

/**
 * Base API endpoints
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
    PROFILE: id => `/users/${id}/profile`,
    PERMISSIONS: id => `/users/${id}/permissions`,
    ACTIVATE: id => `/users/${id}/activate`,
    DEACTIVATE: id => `/users/${id}/deactivate`,
  },

  // Vendor management endpoints
  VENDORS: {
    BASE: '/vendors',
    BY_ID: id => `/vendors/${id}`,
    SEARCH: '/vendors/search',
    PAYMENTS: id => `/vendors/${id}/payments`,
    LEDGER: id => `/vendors/${id}/ledger`,
    PERFORMANCE: id => `/vendors/${id}/performance`,
    OUTSTANDING: '/vendors/outstanding',
    SUMMARY: '/vendors/summary',
  },

  // Vendor payment endpoints
  VENDOR_PAYMENTS: {
    CREATE: '/vendor-payments',
    GET_ALL: '/vendor-payments',
    GET_BY_ID: id => `/vendor-payments/${id}`,
    GET_BY_VENDOR_ID: vendorId => `/vendor-payments/vendor/${vendorId}`,
    GET_BY_DATE_RANGE: '/vendor-payments/date-range',
    GET_BY_PAYMENT_MODE: paymentMode => `/vendor-payments/payment-mode/${paymentMode}`,
    UPDATE: id => `/vendor-payments/${id}`,
    DELETE: id => `/vendor-payments/${id}`,
    GET_TOTAL_BY_VENDOR_ID: vendorId => `/vendor-payments/total/vendor/${vendorId}`,
    GET_TOTAL_BY_DATE_RANGE: '/vendor-payments/total/date-range',
    GET_TOTAL_BY_PAYMENT_MODE: paymentMode => `/vendor-payments/total/payment-mode/${paymentMode}`,
    GET_RECENT: '/vendor-payments/recent',
  },

  // Customer management endpoints
  CUSTOMERS: {
    BASE: '/customers',
    BY_ID: id => `/customers/${id}`,
    SEARCH: '/customers/search',
    PAYMENTS: id => `/customers/${id}/payments`,
    LEDGER: id => `/customers/${id}/ledger`,
    PERFORMANCE: id => `/customers/${id}/performance`,
    RECEIVABLES: '/customers/receivables',
    SUMMARY: '/customers/summary',
    CREDIT_LIMIT: id => `/customers/${id}/credit-limit`,
  },

  // Purchase management endpoints
  PURCHASES: {
    BASE: '/purchases',
    BY_ID: id => `/purchases/${id}`,
    BY_VENDOR: vendorId => `/purchases/vendor/${vendorId}`,
    SEARCH: '/purchases/search',
    REPORTS: '/purchases/reports',
    SUMMARY: '/purchases/summary',
    VENDOR_SUMMARY: vendorId => `/purchases/vendor/${vendorId}/summary`,
    PAYMENTS: id => `/purchases/${id}/payments`,
    ATTACHMENTS: id => `/purchases/${id}/attachments`,
    UPLOAD_INVOICE: id => `/purchases/${id}/upload-invoice`,
    PAGINATED: '/purchases/paginated',
  },

  PURCHASE_PAYMENTS: {
    BASE: '/purchase-payments',
    BY_ID: id => `/purchase-payments/${id}`,
    BY_PURCHASE: purchaseId => `/purchase-payments/purchase/${purchaseId}`,
    PAGINATED_BY_PURCHASE: purchaseId => `/purchase-payments/purchase/${purchaseId}/paginated`,
    VENDOR_SUMMARY: vendorId => `/purchase-payments/vendor/${vendorId}/summary`,
    BY_VENDOR: vendorId => `/purchase-payments/vendor/${vendorId}`,
    REPLACE_FOR_PURCHASE: purchaseId => `/purchase-payments/purchase/${purchaseId}/replace`,
  },

  // Vehicle management endpoints
  VEHICLES: {
    BASE: '/vehicles',
    BY_ID: id => `/vehicles/${id}`,
  },

  // Sales management endpoints
  SALES: {
    BASE: '/sales',
    BY_ID: id => `/sales/${id}`,
    BY_CUSTOMER: customerId => `/sales/customer/${customerId}`,
    SUMMARY: '/sales/summary',
    REPORTS: '/sales/reports',
    PAYMENTS: id => `/sales/${id}/payments`,
    ATTACHMENTS: id => `/sales/${id}/attachments`,
    UPLOAD_INVOICE: id => `/sales/${id}/upload-invoice`,
    PROFIT_ANALYSIS: '/sales/profit-analysis',
  },

  // Retail sales endpoints
  RETAIL_SALES: {
    BASE: '/retail-sales',
    BY_ID: id => `/retail-sales/${id}`,
    INVOICES: '/retail-sales/invoices',
    INVOICE_BY_ID: id => `/retail-sales/invoices/${id}`,
    SUMMARY: '/retail-sales/summary',
  },

  RETAIL_SALE_PAYMENTS: {
    BASE: '/retail-sale-payments',
    BY_ID: id => `/retail-sale-payments/${id}`,
    BY_RETAIL_SALE: id => `/retail-sale-payments/retail-sale/${id}`,
    DATE_RANGE: '/retail-sale-payments/date-range',
    BY_MODE: mode => `/retail-sale-payments/payment-mode/${mode}`,
    TOTAL_BY_RETAIL_SALE: id => `/retail-sale-payments/total/retail-sale/${id}`,
    TOTAL_DATE_RANGE: '/retail-sale-payments/total/date-range',
    TOTAL_BY_MODE: mode => `/retail-sale-payments/total/payment-mode/${mode}`,
    RECENT: '/retail-sale-payments/recent',
  },

  // Expense management endpoints
  EXPENSES: {
    BASE: '/expenses',
    BY_ID: id => `/expenses/${id}`,
    BY_CATEGORY: category => `/expenses/category/${category}`,
    SEARCH: '/expenses/search',
    REPORTS: '/expenses/reports',
    SUMMARY: '/expenses/summary',
    CATEGORIES: '/expenses/categories',
    RECURRING: '/expenses/recurring',
    RECURRING_BY_ID: id => `/expenses/recurring/${id}`,
    BUDGET: '/expenses/budget',
    BUDGET_BY_CATEGORY: category => `/expenses/budget/${category}`,
    ATTACHMENTS: id => `/expenses/${id}/attachments`,
    UPLOAD_RECEIPT: id => `/expenses/${id}/upload-receipt`,
  },

  // Income management endpoints
  INCOME: {
    BASE: '/income',
    BY_ID: id => `/income/${id}`,
    SUM: '/income/sum',
  },

  // Income category management endpoints
  INCOME_CATEGORIES: {
    BASE: '/income-categories',
    BY_ID: id => `/income-categories/${id}`,
    ACTIVE: '/income-categories/active',
  },

  // Expense category management endpoints
  EXPENSE_CATEGORIES: {
    BASE: '/expense-categories',
    BY_ID: id => `/expense-categories/${id}`,
    ACTIVE: '/expense-categories/active',
    CHECK_NAME: name => `/expense-categories/check-name/${encodeURIComponent(name)}`,
    BY_NAME: name => `/expense-categories/by-name/${encodeURIComponent(name)}`,
  },

  // Reports endpoints
  REPORTS: {
    DASHBOARD: '/reports/dashboard',
    VENDOR_OUTSTANDING: '/reports/outstanding/vendors',
    CUSTOMER_OUTSTANDING: '/reports/outstanding/customers',
    DASHBOARD_DATE_RANGE: '/reports/dashboard/date-range',
    BUSINESS_SUMMARY: '/reports/business-summary',
    PROFIT_LOSS: '/reports/profit-loss',
    CASH_FLOW: '/reports/cash-flow',
    VENDOR_ANALYSIS: '/reports/vendor-analysis',
    CUSTOMER_ANALYSIS: '/reports/customer-analysis',
    EXPENSE_ANALYSIS: '/reports/expense-analysis',
    
    // Purchase reports
    PURCHASE_TREND_MONTHLY: '/reports/purchases/trend/monthly',
    PURCHASE_TREND_DAILY: '/reports/purchases/trend/daily',

    // Sales reports
    SALES_TREND_MONTHLY: '/reports/sales/trend/monthly',
    SALES_TREND_DAILY: '/reports/sales/trend/daily',
    SALES_BY_CUSTOMER: '/reports/sales/by-customer',
    
    // Vehicle transport reports
    VEHICLE_TRANSPORT_SUMMARY: '/reports/vehicles/transport-summary',
    VEHICLE_TRANSPORT_DETAILS: '/reports/vehicles',
    
    // Profit & Loss
    PROFIT_LOSS_STATEMENT: '/reports/profit-loss',
    
    // Mortality analysis
    MORTALITY_ANALYSIS: '/reports/mortality/analysis',
    
    // Outstanding reports
    VENDOR_OUTSTANDING: '/reports/outstanding/vendors',
    CUSTOMER_OUTSTANDING: '/reports/outstanding/customers',
    
    // Export functionality
    EXPORT: {
      EXCEL: '/reports/export/excel',
      PDF: '/reports/export/pdf',
      CSV: '/reports/export/csv',
    },
  },

  // File management endpoints
  FILES: {
    UPLOAD: '/files/upload',
    DOWNLOAD: id => `/files/${id}/download`,
    DELETE: id => `/files/${id}`,
    BY_ID: id => `/files/${id}`,
    BY_ENTITY: (entityType, entityId) => `/files/${entityType}/${entityId}`,
  },

  // Notification endpoints
  NOTIFICATIONS: {
    BASE: '/notifications',
    BY_ID: id => `/notifications/${id}`,
    MARK_READ: id => `/notifications/${id}/read`,
    MARK_ALL_READ: '/notifications/mark-all-read',
    UNREAD_COUNT: '/notifications/unread-count',
    SETTINGS: '/notifications/settings',
  },

  // System endpoints
  SYSTEM: {
    HEALTH: '/system/health',
    VERSION: '/system/version',
    CONFIG: '/system/config',
    BACKUP: '/system/backup',
    RESTORE: '/system/restore',
  },
};

/**
 * Build URL with parameters
 * @param {string} endpoint - Base endpoint
 * @param {Object} params - URL parameters
 * @returns {string} Complete URL
 */
export const buildUrl = (endpoint, params = {}) => {
  let url = endpoint;

  // Replace path parameters
  Object.entries(params).forEach(([key, value]) => {
    url = url.replace(`:${key}`, value);
  });

  return url;
};

/**
 * Get endpoint with ID parameter
 * @param {string} baseEndpoint - Base endpoint
 * @param {string} id - Resource ID
 * @returns {string} Endpoint with ID
 */
export const getEndpointWithId = (baseEndpoint, id) => {
  return `${baseEndpoint}/${id}`;
};

/**
 * Build query string from parameters
 * @param {Object} params - Query parameters
 * @returns {string} Query string
 */
export const buildQueryString = params => {
  const searchParams = new URLSearchParams();

  Object.entries(params).forEach(([key, value]) => {
    if (value !== null && value !== undefined && value !== '') {
      if (Array.isArray(value)) {
        value.forEach(item => searchParams.append(key, item));
      } else {
        searchParams.append(key, value);
      }
    }
  });

  const queryString = searchParams.toString();
  return queryString ? `?${queryString}` : '';
};

/**
 * Endpoint utilities
 */
export const EndpointUtils = {
  /**
   * Get all vendor endpoints
   * @param {string} vendorId - Vendor ID
   * @returns {Object} Vendor endpoints
   */
  getVendorEndpoints: vendorId => ({
    details: API_ENDPOINTS.VENDORS.BY_ID(vendorId),
    payments: API_ENDPOINTS.VENDORS.PAYMENTS(vendorId),
    ledger: API_ENDPOINTS.VENDORS.LEDGER(vendorId),
    performance: API_ENDPOINTS.VENDORS.PERFORMANCE(vendorId),
    purchases: API_ENDPOINTS.PURCHASES.BY_VENDOR(vendorId),
  }),

  /**
   * Get all customer endpoints
   * @param {string} customerId - Customer ID
   * @returns {Object} Customer endpoints
   */
  getCustomerEndpoints: customerId => ({
    details: API_ENDPOINTS.CUSTOMERS.BY_ID(customerId),
    payments: API_ENDPOINTS.CUSTOMERS.PAYMENTS(customerId),
    ledger: API_ENDPOINTS.CUSTOMERS.LEDGER(customerId),
    performance: API_ENDPOINTS.CUSTOMERS.PERFORMANCE(customerId),
    sales: API_ENDPOINTS.SALES.BY_CUSTOMER(customerId),
    creditLimit: API_ENDPOINTS.CUSTOMERS.CREDIT_LIMIT(customerId),
  }),

  /**
   * Get all purchase endpoints
   * @param {string} purchaseId - Purchase ID
   * @returns {Object} Purchase endpoints
   */
  getPurchaseEndpoints: purchaseId => ({
    details: API_ENDPOINTS.PURCHASES.BY_ID(purchaseId),
    payments: API_ENDPOINTS.PURCHASES.PAYMENTS(purchaseId),
    attachments: API_ENDPOINTS.PURCHASES.ATTACHMENTS(purchaseId),
    uploadInvoice: API_ENDPOINTS.PURCHASES.UPLOAD_INVOICE(purchaseId),
  }),

  /**
   * Get all sales endpoints
   * @param {string} saleId - Sale ID
   * @returns {Object} Sales endpoints
   */
  getSalesEndpoints: saleId => ({
    details: API_ENDPOINTS.SALES.BY_ID(saleId),
    payments: API_ENDPOINTS.SALES.PAYMENTS(saleId),
    attachments: API_ENDPOINTS.SALES.ATTACHMENTS(saleId),
    uploadInvoice: API_ENDPOINTS.SALES.UPLOAD_INVOICE(saleId),
  }),

  /**
   * Get all expense endpoints
   * @param {string} expenseId - Expense ID
   * @returns {Object} Expense endpoints
   */
  getExpenseEndpoints: expenseId => ({
    details: API_ENDPOINTS.EXPENSES.BY_ID(expenseId),
    attachments: API_ENDPOINTS.EXPENSES.ATTACHMENTS(expenseId),
    uploadReceipt: API_ENDPOINTS.EXPENSES.UPLOAD_RECEIPT(expenseId),
  }),
};

/**
 * API endpoint validation
 */
export const validateEndpoint = endpoint => {
  if (!endpoint || typeof endpoint !== 'string') {
    throw new Error('Invalid endpoint: must be a non-empty string');
  }

  if (!endpoint.startsWith('/')) {
    throw new Error('Invalid endpoint: must start with "/"');
  }

  return true;
};

export default API_ENDPOINTS;
