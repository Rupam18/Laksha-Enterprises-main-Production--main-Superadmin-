/**
 * Customer API service
 * Handles all customer-related API operations
 */

import BaseApiService from './baseApi';
import { API_ENDPOINTS } from '../apiEndpoints';
import { ApiResponseHandler, ApiRequestBuilder } from '../apiUtils';
import { ErrorHandler } from '../errorHandler';

/**
 * Customer API service class
 */
class CustomerApiService extends BaseApiService {
  constructor() {
    super(API_ENDPOINTS.CUSTOMERS.BASE);
  }

  async getAll(params = {}) {
    const query = new URLSearchParams();
    if (params.buyerType) {
      query.set('buyerType', params.buyerType);
    }
    const qs = query.toString();
    const url = qs ? `${this.baseEndpoint}?${qs}` : this.baseEndpoint;
    return this.httpClient.get(url);
  }

  /**
   * Get customer with enhanced details including performance metrics
   * @param {string} customerId - Customer ID
   * @returns {Promise<Object>} Customer details with performance data
   */
  async getCustomerDetails(customerId) {
    try {
      // Build customer endpoints
      const baseUrl = `${this.baseEndpoint}/${customerId}`;
      const endpoints = {
        details: baseUrl,
        performance: `${baseUrl}/performance`,
        creditLimit: `${baseUrl}/credit-limit`
      };

      // Fetch customer details, performance, and credit limit in parallel
      const [customerResponse, performanceResponse, creditLimitResponse] =
        await Promise.all([
          this.httpClient.get(endpoints.details),
          this.httpClient.get(endpoints.performance).catch(() => null), // Optional data
          this.httpClient.get(endpoints.creditLimit).catch(() => null), // Optional data
        ]);

      const customer = customerResponse;
      if (performanceResponse) {
        customer.performance = performanceResponse;
      }
      if (creditLimitResponse) {
        customer.creditLimit = creditLimitResponse;
      }

      return ApiResponseHandler.handleSuccess(customer);
    } catch (error) {
      const handledError = ErrorHandler.handleError(error);
      throw handledError.error;
    }
  }

  /**
   * Get customer payment history
   * @param {string} customerId - Customer ID
   * @param {Object} filters - Filter parameters
   * @returns {Promise<Object>} Payment history with pagination
   */
  async getCustomerPayments(customerId, filters = {}) {
    try {
      const requestBuilder = new ApiRequestBuilder().addPagination(
        filters.page,
        filters.size
      );

      if (filters.startDate && filters.endDate) {
        requestBuilder.addDateRange(
          new Date(filters.startDate),
          new Date(filters.endDate)
        );
      }

      if (filters.paymentMethod) {
        requestBuilder.addParam('paymentMethod', filters.paymentMethod);
      }

      const config = requestBuilder.build();
      const response = await this.httpClient.get(
        API_ENDPOINTS.CUSTOMERS.PAYMENTS(customerId),
        config
      );

      return ApiResponseHandler.handlePaginatedResponse(response);
    } catch (error) {
      const handledError = ErrorHandler.handleError(error);
      throw handledError.error;
    }
  }

  /**
   * Add payment from customer
   * @param {string} customerId - Customer ID
   * @param {Object} paymentData - Payment information
   * @returns {Promise<Object>} Payment creation response
   */
  async addCustomerPayment(customerId, paymentData) {
    try {
      const response = await this.httpClient.post(
        API_ENDPOINTS.CUSTOMERS.PAYMENTS(customerId),
        paymentData
      );

      return ApiResponseHandler.handleSuccess(response);
    } catch (error) {
      const handledError = ErrorHandler.handleError(error);
      throw handledError.error;
    }
  }

  /**
   * Delete customer payment
   * @param {string} paymentId - Payment ID
   * @returns {Promise<Object>} Deletion response
   */
  async deleteCustomerPayment(paymentId) {
    try {
      const response = await this.httpClient.delete(
        `/customer-payments/${paymentId}`
      );

      return ApiResponseHandler.handleSuccess(response);
    } catch (error) {
      const handledError = ErrorHandler.handleError(error);
      throw handledError.error;
    }
  }

  /**
   * Get customer ledger (transaction history)
   * @param {string} customerId - Customer ID
   * @param {Object} filters - Filter parameters
   * @returns {Promise<Object>} Ledger entries with pagination
   */
  async getCustomerLedger(customerId, filters = {}) {
    try {
      const requestBuilder = new ApiRequestBuilder().addPagination(
        filters.page,
        filters.size
      );

      if (filters.startDate && filters.endDate) {
        requestBuilder.addDateRange(
          new Date(filters.startDate),
          new Date(filters.endDate)
        );
      }

      if (filters.transactionType) {
        requestBuilder.addParam('transactionType', filters.transactionType);
      }

      const config = requestBuilder.build();
      const response = await this.httpClient.get(
        API_ENDPOINTS.CUSTOMERS.LEDGER(customerId),
        config
      );

      return ApiResponseHandler.handlePaginatedResponse(response);
    } catch (error) {
      const handledError = ErrorHandler.handleError(error);
      throw handledError.error;
    }
  }

  /**
   * Get customers with outstanding receivables
   * @param {Object} filters - Filter parameters
   * @returns {Promise<Object>} Customers with outstanding balances
   */
  async getCustomersWithReceivables(filters = {}) {
    try {
      const requestBuilder = new ApiRequestBuilder().addPagination(
        filters.page,
        filters.size
      );

      if (filters.minAmount) {
        requestBuilder.addParam('minAmount', filters.minAmount);
      }

      if (filters.maxAmount) {
        requestBuilder.addParam('maxAmount', filters.maxAmount);
      }

      const config = requestBuilder.build();
      const response = await this.httpClient.get(
        API_ENDPOINTS.CUSTOMERS.RECEIVABLES,
        config
      );

      return ApiResponseHandler.handlePaginatedResponse(response);
    } catch (error) {
      const handledError = ErrorHandler.handleError(error);
      throw handledError.error;
    }
  }

  /**
   * Search customers by name, location, or other criteria
   * @param {string} query - Search query
   * @param {Object} options - Search options
   * @returns {Promise<Object>} Search results
   */
  async searchCustomers(query, options = {}) {
    try {
      const requestBuilder = new ApiRequestBuilder()
        .addSearch(query)
        .addPagination(options.page, options.size);

      if (options.city) {
        requestBuilder.addParam('city', options.city);
      }

      if (options.state) {
        requestBuilder.addParam('state', options.state);
      }

      if (options.isActive !== undefined) {
        requestBuilder.addParam('isActive', options.isActive);
      }

      const config = requestBuilder.build();
      const response = await this.httpClient.get(
        API_ENDPOINTS.CUSTOMERS.SEARCH,
        config
      );

      return ApiResponseHandler.handlePaginatedResponse(response);
    } catch (error) {
      const handledError = ErrorHandler.handleError(error);
      throw handledError.error;
    }
  }

  /**
   * Get customer credit limit information
   * @param {string} customerId - Customer ID
   * @returns {Promise<Object>} Credit limit details
   */
  async getCustomerCreditLimit(customerId) {
    try {
      const response = await this.httpClient.get(
        API_ENDPOINTS.CUSTOMERS.CREDIT_LIMIT(customerId)
      );

      return ApiResponseHandler.handleSuccess(response);
    } catch (error) {
      const handledError = ErrorHandler.handleError(error);
      throw handledError.error;
    }
  }

  /**
   * Update customer credit limit
   * @param {string} customerId - Customer ID
   * @param {Object} creditLimitData - Credit limit information
   * @returns {Promise<Object>} Update response
   */
  async updateCustomerCreditLimit(customerId, creditLimitData) {
    try {
      const response = await this.httpClient.put(
        API_ENDPOINTS.CUSTOMERS.CREDIT_LIMIT(customerId),
        creditLimitData
      );

      return ApiResponseHandler.handleSuccess(response);
    } catch (error) {
      const handledError = ErrorHandler.handleError(error);
      throw handledError.error;
    }
  }

  /**
   * Export customer data
   * @param {string} format - Export format (excel, pdf, csv)
   * @param {Object} filters - Filter parameters
   * @returns {Promise<Blob>} File blob
   */
  async exportCustomers(format = 'excel', filters = {}) {
    try {
      const requestBuilder = new ApiRequestBuilder().addParam('format', format);

      if (filters.isActive !== undefined) {
        requestBuilder.addParam('isActive', filters.isActive);
      }

      if (filters.hasReceivables) {
        requestBuilder.addParam('hasReceivables', filters.hasReceivables);
      }

      const filename = `customers_export_${new Date().toISOString().split('T')[0]}.${format}`;

      return await this.httpClient.downloadFile(
        `${this.baseEndpoint}/export`,
        filename
      );
    } catch (error) {
      const handledError = ErrorHandler.handleError(error);
      throw handledError.error;
    }
  }
}

// Create and export singleton instance
const customerApi = new CustomerApiService();

export default customerApi;
