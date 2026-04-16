/**
 * Request Interceptors Manager
 * Manages axios request interceptors for authentication and common headers
 */

import { STORAGE_KEYS } from '../utils/constants';

/**
 * Request Interceptor Manager class
 */
class RequestInterceptorManager {
  constructor(axiosInstance) {
    this.axiosInstance = axiosInstance;
    this.interceptorIds = [];
  }

  /**
   * Setup common request interceptors
   * @returns {RequestInterceptorManager} Returns this for chaining
   */
  setupCommonInterceptors() {
    this.setupAuthInterceptor();
    this.setupCommonHeadersInterceptor();
    this.setupRequestLoggingInterceptor();
    return this;
  }

  /**
   * Setup authentication interceptor
   * Adds JWT token to requests automatically
   */
  setupAuthInterceptor() {
    const interceptorId = this.axiosInstance.interceptors.request.use(
      config => {
        const token = localStorage.getItem(STORAGE_KEYS.AUTH_TOKEN);

        if (token) {
          config.headers.Authorization = `Bearer ${token}`;
        }

        return config;
      },
      error => {
        return Promise.reject(error);
      }
    );

    this.interceptorIds.push(interceptorId);
  }

  /**
   * Setup common headers interceptor
   * Adds common headers to all requests
   */
  setupCommonHeadersInterceptor() {
    const interceptorId = this.axiosInstance.interceptors.request.use(
      config => {
        // Add request timestamp
        config.headers['X-Request-Time'] = new Date().toISOString();

        // Add request ID for tracking
        config.headers['X-Request-ID'] = this.generateRequestId();

        // Add client info
        config.headers['X-Client-Version'] =
          process.env.REACT_APP_VERSION || '1.0.0';
        config.headers['X-Client-Platform'] = 'web';

        return config;
      },
      error => {
        return Promise.reject(error);
      }
    );

    this.interceptorIds.push(interceptorId);
  }

  /**
   * Setup request logging interceptor
   * Logs requests in development mode
   */
  setupRequestLoggingInterceptor() {
    if (process.env.NODE_ENV === 'development') {
      const interceptorId = this.axiosInstance.interceptors.request.use(
        config => {
          console.group(
            `🚀 API Request: ${config.method?.toUpperCase()} ${config.url}`
          );
          console.log('Config:', {
            baseURL: config.baseURL,
            url: config.url,
            method: config.method,
            headers: config.headers,
            params: config.params,
            data: config.data,
          });
          console.groupEnd();

          return config;
        },
        error => {
          console.error('❌ Request Error:', error);
          return Promise.reject(error);
        }
      );

      this.interceptorIds.push(interceptorId);
    }
  }

  /**
   * Setup retry interceptor
   * Retries failed requests with exponential backoff
   * @param {number} maxRetries - Maximum number of retries
   * @param {number} baseDelay - Base delay in milliseconds
   */
  setupRetryInterceptor(maxRetries = 3, baseDelay = 1000) {
    const interceptorId = this.axiosInstance.interceptors.response.use(
      response => response,
      async error => {
        const config = error.config;

        // Don't retry if we've exceeded max retries or it's not a retriable error
        if (
          !config ||
          config.__retryCount >= maxRetries ||
          !this.isRetriableError(error)
        ) {
          return Promise.reject(error);
        }

        // Initialize retry count
        config.__retryCount = config.__retryCount || 0;
        config.__retryCount++;

        // Calculate delay with exponential backoff
        const delay = baseDelay * Math.pow(2, config.__retryCount - 1);

        console.warn(
          `🔄 Retrying request (${config.__retryCount}/${maxRetries}) after ${delay}ms:`,
          config.url
        );

        // Wait before retrying
        await this.delay(delay);

        // Retry the request
        return this.axiosInstance(config);
      }
    );

    this.interceptorIds.push(interceptorId);
  }

  /**
   * Setup request timeout interceptor
   * Adds custom timeout handling
   * @param {number} timeout - Timeout in milliseconds
   */
  setupTimeoutInterceptor(timeout = 30000) {
    const interceptorId = this.axiosInstance.interceptors.request.use(
      config => {
        // Set timeout if not already set
        if (!config.timeout) {
          config.timeout = timeout;
        }

        return config;
      },
      error => {
        return Promise.reject(error);
      }
    );

    this.interceptorIds.push(interceptorId);
  }

  /**
   * Setup cache interceptor
   * Adds caching headers for GET requests
   */
  setupCacheInterceptor() {
    const interceptorId = this.axiosInstance.interceptors.request.use(
      config => {
        // Add cache control headers for GET requests
        if (config.method === 'get') {
          config.headers['Cache-Control'] = 'no-cache';
          config.headers['Pragma'] = 'no-cache';
        }

        return config;
      },
      error => {
        return Promise.reject(error);
      }
    );

    this.interceptorIds.push(interceptorId);
  }

  /**
   * Remove all interceptors
   */
  removeAllInterceptors() {
    this.interceptorIds.forEach(id => {
      this.axiosInstance.interceptors.request.eject(id);
    });
    this.interceptorIds = [];
  }

  /**
   * Generate unique request ID
   * @returns {string} Unique request ID
   */
  generateRequestId() {
    return `req_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  /**
   * Check if error is retriable
   * @param {Error} error - Request error
   * @returns {boolean} Whether error is retriable
   */
  isRetriableError(error) {
    // Don't retry on authentication errors or client errors (4xx)
    if (error.response?.status >= 400 && error.response?.status < 500) {
      return false;
    }

    // Retry on network errors, timeouts, and server errors (5xx)
    return (
      !error.response || // Network error
      error.code === 'ECONNABORTED' || // Timeout
      error.response?.status >= 500 // Server error
    );
  }

  /**
   * Delay utility for retry logic
   * @param {number} ms - Milliseconds to delay
   * @returns {Promise} Delay promise
   */
  delay(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  /**
   * Get interceptor statistics
   * @returns {Object} Interceptor statistics
   */
  getStats() {
    return {
      totalInterceptors: this.interceptorIds.length,
      interceptorIds: [...this.interceptorIds],
    };
  }
}

export default RequestInterceptorManager;
