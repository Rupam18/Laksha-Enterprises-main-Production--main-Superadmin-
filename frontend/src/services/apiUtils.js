/**
 * API utility functions for handling responses, errors, and common operations
 */

import { createApiResponse, createPaginationInfo } from '../types/common';

/**
 * API Response Handler utility class
 */
export class ApiResponseHandler {
  /**
   * Handle successful API response
   * @param {Object} response - API response
   * @returns {Object} Formatted response
   */
  static handleSuccess(response) {
    // Support backend ApiResponse wrapper
    const isWrapped =
      response &&
      (Object.prototype.hasOwnProperty.call(response, 'responseData') ||
        Object.prototype.hasOwnProperty.call(response, 'responseMessage'));

    const data = isWrapped
      ? response.responseData
      : (response.data ?? response);
    const message = isWrapped
      ? response.responseMessage || 'Operation successful'
      : response.message || 'Operation successful';

    return {
      ...createApiResponse(),
      success: true,
      data,
      message,
      timestamp: Date.now(),
    };
  }

  /**
   * Handle API error response
   * @param {Object} error - API error
   * @returns {Object} Formatted error response
   */
  static handleError(error) {
    const errorResponse = {
      ...createApiResponse(),
      success: false,
      message: error.message || 'An error occurred',
      errors: error.errors || [],
      timestamp: Date.now(),
    };

    // Add specific error details based on error type
    if (error.code) {
      errorResponse.code = error.code;
    }

    if (error.status) {
      errorResponse.status = error.status;
    }

    return errorResponse;
  }

  /**
   * Handle paginated response
   * @param {Object} response - Paginated API response
   * @returns {Object} Formatted paginated response
   */
  static handlePaginatedResponse(response) {
    // Unwrap backend ApiResponse if needed
    const pageObj =
      response && response.responseData ? response.responseData : response;

    // Support both Spring Page responses and simple array/list responses
    let content, number, size, totalElements, totalPages, first, last;

    if (Array.isArray(pageObj)) {
      // Backend returned a simple list (non-paginated)
      content = pageObj;
      number = 0;
      size = pageObj.length;
      totalElements = pageObj.length;
      totalPages = 1;
      first = true;
      last = true;
    } else {
      ({ content, number, size, totalElements, totalPages, first, last } =
        pageObj || {});
      // If content is missing but pageObj itself is a list-like structure, fallback
      if (!content && Array.isArray(pageObj?.data)) {
        content = pageObj.data;
      }
    }

    return {
      ...this.handleSuccess({ data: content || [] }),
      pagination: {
        ...createPaginationInfo(),
        page: number ?? 0,
        size: size ?? (content ? content.length : 0),
        totalElements: totalElements ?? (content ? content.length : 0),
        totalPages: totalPages ?? 1,
        first: first ?? true,
        last: last ?? true,
      },
    };
  }

  /**
   * Extract data from API response
   * @param {Object} response - API response
   * @returns {*} Response data
   */
  static extractData(response) {
    if (response.success) {
      return response.data;
    }
    throw new Error(response.message || 'API request failed');
  }

  /**
   * Check if response indicates success
   * @param {Object} response - API response
   * @returns {boolean} Success status
   */
  static isSuccess(response) {
    return response && response.success === true;
  }

  /**
   * Get error message from response
   * @param {Object} response - API response
   * @returns {string} Error message
   */
  static getErrorMessage(response) {
    if (response.errors && response.errors.length > 0) {
      return response.errors.map(error => error.message || error).join(', ');
    }
    return response.message || 'Unknown error occurred';
  }
}

/**
 * API Request Builder utility class
 */
export class ApiRequestBuilder {
  constructor() {
    this.params = {};
    this.headers = {};
    this.data = null;
  }

  /**
   * Add query parameter
   * @param {string} key - Parameter key
   * @param {*} value - Parameter value
   * @returns {ApiRequestBuilder} Builder instance
   */
  addParam(key, value) {
    if (value !== null && value !== undefined && value !== '') {
      this.params[key] = value;
    }
    return this;
  }

  /**
   * Add multiple query parameters
   * @param {Object} params - Parameters object
   * @returns {ApiRequestBuilder} Builder instance
   */
  addParams(params) {
    Object.entries(params).forEach(([key, value]) => {
      this.addParam(key, value);
    });
    return this;
  }

  /**
   * Add header
   * @param {string} key - Header key
   * @param {string} value - Header value
   * @returns {ApiRequestBuilder} Builder instance
   */
  addHeader(key, value) {
    this.headers[key] = value;
    return this;
  }

  /**
   * Add multiple headers
   * @param {Object} headers - Headers object
   * @returns {ApiRequestBuilder} Builder instance
   */
  addHeaders(headers) {
    Object.assign(this.headers, headers);
    return this;
  }

  /**
   * Set request data
   * @param {*} data - Request data
   * @returns {ApiRequestBuilder} Builder instance
   */
  setData(data) {
    this.data = data;
    return this;
  }

  /**
   * Add pagination parameters
   * @param {number} page - Page number
   * @param {number} size - Page size
   * @returns {ApiRequestBuilder} Builder instance
   */
  addPagination(page = 0, size = 10) {
    return this.addParam('page', page).addParam('size', size);
  }

  /**
   * Add sorting parameters
   * @param {string} field - Sort field
   * @param {string} direction - Sort direction (asc/desc)
   * @returns {ApiRequestBuilder} Builder instance
   */
  addSort(field, direction = 'asc') {
    return this.addParam('sort', `${field},${direction}`);
  }

  /**
   * Add date range filter
   * @param {Date} startDate - Start date
   * @param {Date} endDate - End date
   * @returns {ApiRequestBuilder} Builder instance
   */
  addDateRange(startDate, endDate) {
    const toLocalDate = (d) => {
      const t = new Date(d.getTime() - d.getTimezoneOffset() * 60000);
      return t.toISOString().split('T')[0];
    };
    if (startDate) {
      this.addParam('startDate', toLocalDate(startDate));
    }
    if (endDate) {
      this.addParam('endDate', toLocalDate(endDate));
    }
    return this;
  }

  /**
   * Add search parameter
   * @param {string} query - Search query
   * @returns {ApiRequestBuilder} Builder instance
   */
  addSearch(query) {
    return this.addParam('search', query);
  }

  /**
   * Build the request configuration
   * @returns {Object} Request configuration
   */
  build() {
    const config = {};

    if (Object.keys(this.params).length > 0) {
      config.params = this.params;
    }

    if (Object.keys(this.headers).length > 0) {
      config.headers = this.headers;
    }

    if (this.data !== null) {
      config.data = this.data;
    }

    return config;
  }

  /**
   * Reset builder to initial state
   * @returns {ApiRequestBuilder} Builder instance
   */
  reset() {
    this.params = {};
    this.headers = {};
    this.data = null;
    return this;
  }
}

/**
 * API Cache utility class
 */
export class ApiCache {
  constructor(ttl = 5 * 60 * 1000) {
    // 5 minutes default TTL
    this.cache = new Map();
    this.ttl = ttl;
  }

  /**
   * Generate cache key from URL and params
   * @param {string} url - Request URL
   * @param {Object} params - Request parameters
   * @returns {string} Cache key
   */
  generateKey(url, params = {}) {
    const paramString = Object.keys(params)
      .sort()
      .map(key => `${key}=${params[key]}`)
      .join('&');
    return `${url}${paramString ? '?' + paramString : ''}`;
  }

  /**
   * Get cached response
   * @param {string} key - Cache key
   * @returns {*} Cached response or null
   */
  get(key) {
    const cached = this.cache.get(key);
    if (!cached) return null;

    const { data, timestamp } = cached;
    const now = Date.now();

    if (now - timestamp > this.ttl) {
      this.cache.delete(key);
      return null;
    }

    return data;
  }

  /**
   * Set cached response
   * @param {string} key - Cache key
   * @param {*} data - Response data
   */
  set(key, data) {
    this.cache.set(key, {
      data,
      timestamp: Date.now(),
    });
  }

  /**
   * Clear cache
   * @param {string} pattern - Optional pattern to match keys
   */
  clear(pattern = null) {
    if (pattern) {
      const regex = new RegExp(pattern);
      for (const key of this.cache.keys()) {
        if (regex.test(key)) {
          this.cache.delete(key);
        }
      }
    } else {
      this.cache.clear();
    }
  }

  /**
   * Get cache size
   * @returns {number} Number of cached items
   */
  size() {
    return this.cache.size;
  }
}

/**
 * API Retry utility class
 */
export class ApiRetry {
  /**
   * Retry API request with exponential backoff
   * @param {Function} requestFn - Request function
   * @param {number} maxRetries - Maximum retry attempts
   * @param {number} baseDelay - Base delay in milliseconds
   * @returns {Promise} Request result
   */
  static async withRetry(requestFn, maxRetries = 3, baseDelay = 1000) {
    let lastError;

    for (let attempt = 0; attempt <= maxRetries; attempt++) {
      try {
        return await requestFn();
      } catch (error) {
        lastError = error;

        // Don't retry on client errors (4xx) except 429 (rate limit)
        if (error.status >= 400 && error.status < 500 && error.status !== 429) {
          throw error;
        }

        // Don't retry on last attempt
        if (attempt === maxRetries) {
          break;
        }

        // Calculate delay with exponential backoff
        const delay = baseDelay * Math.pow(2, attempt);
        await this.delay(delay);

        // eslint-disable-next-line no-console
        console.log(
          `Retrying request (attempt ${attempt + 2}/${maxRetries + 1}) after ${delay}ms`
        );
      }
    }

    throw lastError;
  }

  /**
   * Delay execution
   * @param {number} ms - Delay in milliseconds
   * @returns {Promise} Delay promise
   */
  static delay(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
  }
}

/**
 * Create a new API request builder
 * @returns {ApiRequestBuilder} New builder instance
 */
export const createRequestBuilder = () => new ApiRequestBuilder();

/**
 * Create a new API cache instance
 * @param {number} ttl - Time to live in milliseconds
 * @returns {ApiCache} New cache instance
 */
export const createApiCache = ttl => new ApiCache(ttl);

// Export default instances
export const defaultCache = new ApiCache();
export const requestBuilder = new ApiRequestBuilder();
