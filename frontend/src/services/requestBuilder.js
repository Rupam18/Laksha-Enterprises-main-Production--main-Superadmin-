/**
 * Request Builder Utility
 * Helps construct API requests with proper configuration
 */

import {
  API_ENDPOINTS,
  buildUrl,
  buildPaginationParams,
  buildDateRangeParams,
  TIMEOUT_CONFIG,
  CONTENT_TYPES,
} from './apiConfig';

/**
 * Request Builder class for constructing API requests
 */
class RequestBuilder {
  constructor() {
    this.config = {
      method: 'GET',
      url: '',
      data: null,
      params: {},
      headers: {},
      timeout: TIMEOUT_CONFIG.DEFAULT,
    };
  }

  /**
   * Set HTTP method
   * @param {string} method - HTTP method
   * @returns {RequestBuilder} Builder instance
   */
  method(method) {
    this.config.method = method.toUpperCase();
    return this;
  }

  /**
   * Set request URL
   * @param {string} url - Request URL
   * @returns {RequestBuilder} Builder instance
   */
  url(url) {
    this.config.url = url;
    return this;
  }

  /**
   * Set request data (for POST, PUT, PATCH)
   * @param {Object} data - Request data
   * @returns {RequestBuilder} Builder instance
   */
  data(data) {
    this.config.data = data;
    return this;
  }

  /**
   * Set query parameters
   * @param {Object} params - Query parameters
   * @returns {RequestBuilder} Builder instance
   */
  params(params) {
    this.config.params = { ...this.config.params, ...params };
    return this;
  }

  /**
   * Set request headers
   * @param {Object} headers - Request headers
   * @returns {RequestBuilder} Builder instance
   */
  headers(headers) {
    this.config.headers = { ...this.config.headers, ...headers };
    return this;
  }

  /**
   * Set request timeout
   * @param {number} timeout - Timeout in milliseconds
   * @returns {RequestBuilder} Builder instance
   */
  timeout(timeout) {
    this.config.timeout = timeout;
    return this;
  }

  /**
   * Add pagination parameters
   * @param {number} page - Page number
   * @param {number} size - Page size
   * @param {string} sortBy - Sort field
   * @param {string} sortDirection - Sort direction
   * @returns {RequestBuilder} Builder instance
   */
  paginate(page, size, sortBy, sortDirection) {
    const paginationParams = buildPaginationParams(
      page,
      size,
      sortBy,
      sortDirection
    );
    return this.params(paginationParams);
  }

  /**
   * Add date range parameters
   * @param {Date} startDate - Start date
   * @param {Date} endDate - End date
   * @returns {RequestBuilder} Builder instance
   */
  dateRange(startDate, endDate) {
    const dateParams = buildDateRangeParams(startDate, endDate);
    return this.params(dateParams);
  }

  /**
   * Set content type to JSON
   * @returns {RequestBuilder} Builder instance
   */
  json() {
    return this.headers({ 'Content-Type': CONTENT_TYPES.JSON });
  }

  /**
   * Set content type to form data
   * @returns {RequestBuilder} Builder instance
   */
  formData() {
    return this.headers({ 'Content-Type': CONTENT_TYPES.FORM_DATA });
  }

  /**
   * Set timeout for file upload
   * @returns {RequestBuilder} Builder instance
   */
  uploadTimeout() {
    return this.timeout(TIMEOUT_CONFIG.UPLOAD);
  }

  /**
   * Set timeout for file download
   * @returns {RequestBuilder} Builder instance
   */
  downloadTimeout() {
    return this.timeout(TIMEOUT_CONFIG.DOWNLOAD);
  }

  /**
   * Set timeout for report generation
   * @returns {RequestBuilder} Builder instance
   */
  reportTimeout() {
    return this.timeout(TIMEOUT_CONFIG.REPORT);
  }

  /**
   * Build the final request configuration
   * @returns {Object} Request configuration
   */
  build() {
    return { ...this.config };
  }

  /**
   * Create a new RequestBuilder instance
   * @returns {RequestBuilder} New builder instance
   */
  static create() {
    return new RequestBuilder();
  }
}

/**
 * Pre-configured request builders for common operations
 */
export const RequestBuilders = {
  /**
   * GET request builder
   * @param {string} url - Request URL
   * @returns {RequestBuilder} Builder instance
   */
  get: url => RequestBuilder.create().method('GET').url(url),

  /**
   * POST request builder
   * @param {string} url - Request URL
   * @param {Object} data - Request data
   * @returns {RequestBuilder} Builder instance
   */
  post: (url, data) =>
    RequestBuilder.create().method('POST').url(url).data(data).json(),

  /**
   * PUT request builder
   * @param {string} url - Request URL
   * @param {Object} data - Request data
   * @returns {RequestBuilder} Builder instance
   */
  put: (url, data) =>
    RequestBuilder.create().method('PUT').url(url).data(data).json(),

  /**
   * PATCH request builder
   * @param {string} url - Request URL
   * @param {Object} data - Request data
   * @returns {RequestBuilder} Builder instance
   */
  patch: (url, data) =>
    RequestBuilder.create().method('PATCH').url(url).data(data).json(),

  /**
   * DELETE request builder
   * @param {string} url - Request URL
   * @returns {RequestBuilder} Builder instance
   */
  delete: url => RequestBuilder.create().method('DELETE').url(url),

  /**
   * File upload request builder
   * @param {string} url - Upload URL
   * @param {FormData} formData - Form data
   * @returns {RequestBuilder} Builder instance
   */
  upload: (url, formData) =>
    RequestBuilder.create()
      .method('POST')
      .url(url)
      .data(formData)
      .formData()
      .uploadTimeout(),

  /**
   * File download request builder
   * @param {string} url - Download URL
   * @returns {RequestBuilder} Builder instance
   */
  download: url =>
    RequestBuilder.create()
      .method('GET')
      .url(url)
      .downloadTimeout()
      .headers({ responseType: 'blob' }),

  /**
   * Paginated list request builder
   * @param {string} url - Request URL
   * @param {Object} filters - Filter parameters
   * @param {number} page - Page number
   * @param {number} size - Page size
   * @param {string} sortBy - Sort field
   * @param {string} sortDirection - Sort direction
   * @returns {RequestBuilder} Builder instance
   */
  list: (
    url,
    filters = {},
    page = 0,
    size = 10,
    sortBy = 'id',
    sortDirection = 'asc'
  ) =>
    RequestBuilder.create()
      .method('GET')
      .url(url)
      .params(filters)
      .paginate(page, size, sortBy, sortDirection),

  /**
   * Report request builder
   * @param {string} url - Report URL
   * @param {Object} filters - Report filters
   * @returns {RequestBuilder} Builder instance
   */
  report: (url, filters = {}) =>
    RequestBuilder.create()
      .method('GET')
      .url(url)
      .params(filters)
      .reportTimeout(),
};

/**
 * Common request configurations for different entities
 */
export const CommonRequests = {
  // Purchase requests
  purchases: {
    list: (filters, page, size, sortBy, sortDirection) =>
      RequestBuilders.list(
        API_ENDPOINTS.PURCHASES.BASE,
        filters,
        page,
        size,
        sortBy,
        sortDirection
      ),

    getById: id => RequestBuilders.get(API_ENDPOINTS.PURCHASES.BY_ID(id)),

    create: data => RequestBuilders.post(API_ENDPOINTS.PURCHASES.BASE, data),

    update: (id, data) =>
      RequestBuilders.put(API_ENDPOINTS.PURCHASES.BY_ID(id), data),

    delete: id => RequestBuilders.delete(API_ENDPOINTS.PURCHASES.BY_ID(id)),

    report: filters =>
      RequestBuilders.report(API_ENDPOINTS.PURCHASES.REPORTS, filters),
  },

  // Sales requests
  sales: {
    list: (filters, page, size, sortBy, sortDirection) =>
      RequestBuilders.list(
        API_ENDPOINTS.SALES.BASE,
        filters,
        page,
        size,
        sortBy,
        sortDirection
      ),

    getById: id => RequestBuilders.get(API_ENDPOINTS.SALES.BY_ID(id)),

    create: data => RequestBuilders.post(API_ENDPOINTS.SALES.BASE, data),

    update: (id, data) =>
      RequestBuilders.put(API_ENDPOINTS.SALES.BY_ID(id), data),

    delete: id => RequestBuilders.delete(API_ENDPOINTS.SALES.BY_ID(id)),

    report: filters =>
      RequestBuilders.report(API_ENDPOINTS.SALES.REPORTS, filters),
  },

  // Vendor requests
  vendors: {
    list: (filters, page, size, sortBy, sortDirection) =>
      RequestBuilders.list(
        API_ENDPOINTS.VENDORS.BASE,
        filters,
        page,
        size,
        sortBy,
        sortDirection
      ),

    getById: id => RequestBuilders.get(API_ENDPOINTS.VENDORS.BY_ID(id)),

    create: data => RequestBuilders.post(API_ENDPOINTS.VENDORS.BASE, data),

    update: (id, data) =>
      RequestBuilders.put(API_ENDPOINTS.VENDORS.BY_ID(id), data),

    delete: id => RequestBuilders.delete(API_ENDPOINTS.VENDORS.BY_ID(id)),
  },

  // Customer requests
  customers: {
    list: (filters, page, size, sortBy, sortDirection) =>
      RequestBuilders.list(
        API_ENDPOINTS.CUSTOMERS.BASE,
        filters,
        page,
        size,
        sortBy,
        sortDirection
      ),

    getById: id => RequestBuilders.get(API_ENDPOINTS.CUSTOMERS.BY_ID(id)),

    create: data => RequestBuilders.post(API_ENDPOINTS.CUSTOMERS.BASE, data),

    update: (id, data) =>
      RequestBuilders.put(API_ENDPOINTS.CUSTOMERS.BY_ID(id), data),

    delete: id => RequestBuilders.delete(API_ENDPOINTS.CUSTOMERS.BY_ID(id)),
  },

  // Expense requests
  expenses: {
    list: (filters, page, size, sortBy, sortDirection) =>
      RequestBuilders.list(
        API_ENDPOINTS.EXPENSES.BASE,
        filters,
        page,
        size,
        sortBy,
        sortDirection
      ),

    getById: id => RequestBuilders.get(API_ENDPOINTS.EXPENSES.BY_ID(id)),

    create: data => RequestBuilders.post(API_ENDPOINTS.EXPENSES.BASE, data),

    update: (id, data) =>
      RequestBuilders.put(API_ENDPOINTS.EXPENSES.BY_ID(id), data),

    delete: id => RequestBuilders.delete(API_ENDPOINTS.EXPENSES.BY_ID(id)),

    report: filters =>
      RequestBuilders.report(API_ENDPOINTS.EXPENSES.REPORTS, filters),
  },

  // Authentication requests
  auth: {
    login: credentials =>
      RequestBuilders.post(API_ENDPOINTS.AUTH.LOGIN, credentials),

    logout: () => RequestBuilders.post(API_ENDPOINTS.AUTH.LOGOUT),

    refresh: refreshToken =>
      RequestBuilders.post(API_ENDPOINTS.AUTH.REFRESH, { refreshToken }),

    changePassword: passwordData =>
      RequestBuilders.post(API_ENDPOINTS.AUTH.CHANGE_PASSWORD, passwordData),

    resetPassword: email =>
      RequestBuilders.post(API_ENDPOINTS.AUTH.RESET_PASSWORD, { email }),
  },

  // File requests
  files: {
    upload: (file, type = 'general') => {
      const formData = new FormData();
      formData.append('file', file);
      formData.append('type', type);
      return RequestBuilders.upload(API_ENDPOINTS.FILES.UPLOAD, formData);
    },

    download: id => RequestBuilders.download(API_ENDPOINTS.FILES.DOWNLOAD(id)),

    delete: id => RequestBuilders.delete(API_ENDPOINTS.FILES.DELETE(id)),
  },
};

export default RequestBuilder;
export { RequestBuilder };
