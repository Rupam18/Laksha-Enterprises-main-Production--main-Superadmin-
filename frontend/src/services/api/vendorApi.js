/**
 * Vendor API service
 * Handles all vendor-related API operations
 */

import BaseApiService from './baseApi';
import { API_ENDPOINTS, EndpointUtils } from '../apiEndpoints';
import { ApiResponseHandler, ApiRequestBuilder } from '../apiUtils';
import { ErrorHandler } from '../errorHandler';

/**
 * Vendor API service class
 */
class VendorApiService extends BaseApiService {
  constructor() {
    super(API_ENDPOINTS.VENDORS.BASE);
  }

  /**
   * Get vendor with enhanced details including performance metrics
   * @param {string} vendorId - Vendor ID
   * @returns {Promise<Object>} Vendor details with performance data
   */
  async getVendorDetails(vendorId) {
    try {
      const endpoints = EndpointUtils.getVendorEndpoints(vendorId);

      // Fetch vendor details and performance in parallel
      const [vendorResponse, performanceResponse] = await Promise.all([
        this.httpClient.get(endpoints.details),
        this.httpClient.get(endpoints.performance).catch(() => null), // Optional data
      ]);

      const vendor = vendorResponse;
      if (performanceResponse) {
        vendor.performance = performanceResponse;
      }

      return ApiResponseHandler.handleSuccess(vendor);
    } catch (error) {
      const handledError = ErrorHandler.handleError(error);
      throw handledError.error;
    }
  }

  /**
   * Get vendor payment history
   * @param {string} vendorId - Vendor ID
   * @param {Object} filters - Filter parameters
   * @returns {Promise<Object>} Payment history with pagination
   */
  async getVendorPayments(vendorId, filters = {}) {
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
        API_ENDPOINTS.VENDORS.PAYMENTS(vendorId),
        config
      );

      return ApiResponseHandler.handlePaginatedResponse(response);
    } catch (error) {
      const handledError = ErrorHandler.handleError(error);
      throw handledError.error;
    }
  }

  /**
   * Add payment for vendor
   * @param {string} vendorId - Vendor ID
   * @param {Object} paymentData - Payment information
   * @returns {Promise<Object>} Payment creation response
   */
  async addVendorPayment(vendorId, paymentData) {
    try {
      const response = await this.httpClient.post(
        API_ENDPOINTS.VENDORS.PAYMENTS(vendorId),
        paymentData
      );

      return ApiResponseHandler.handleSuccess(response);
    } catch (error) {
      const handledError = ErrorHandler.handleError(error);
      throw handledError.error;
    }
  }

  /**
   * Get vendor ledger (transaction history)
   * @param {string} vendorId - Vendor ID
   * @param {Object} filters - Filter parameters
   * @returns {Promise<Object>} Ledger entries with pagination
   */
  async getVendorLedger(vendorId, filters = {}) {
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
        API_ENDPOINTS.VENDORS.LEDGER(vendorId),
        config
      );

      return ApiResponseHandler.handlePaginatedResponse(response);
    } catch (error) {
      const handledError = ErrorHandler.handleError(error);
      throw handledError.error;
    }
  }

  /**
   * Get vendors with outstanding payments
   * @param {Object} filters - Filter parameters
   * @returns {Promise<Object>} Vendors with outstanding balances
   */
  async getVendorsWithOutstanding(filters = {}) {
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
        API_ENDPOINTS.VENDORS.OUTSTANDING,
        config
      );

      return ApiResponseHandler.handlePaginatedResponse(response);
    } catch (error) {
      const handledError = ErrorHandler.handleError(error);
      throw handledError.error;
    }
  }

  /**
   * Search vendors by name, location, or other criteria
   * @param {string} query - Search query
   * @param {Object} options - Search options
   * @returns {Promise<Object>} Search results
   */
  async searchVendors(query, options = {}) {
    try {
      const requestBuilder = new ApiRequestBuilder()
        // Backend expects 'name' as the search param
        .addParam('name', query)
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
        API_ENDPOINTS.VENDORS.SEARCH,
        config
      );

      // Backend returns ApiResponse<List<VendorDTO>> (non-paginated)
      return ApiResponseHandler.handleSuccess(response);
    } catch (error) {
      const handledError = ErrorHandler.handleError(error);
      throw handledError.error;
    }
  }

  /**
   * Get all vendors (for dropdown/selection)
   * @param {Object} options - Query options
   * @returns {Promise<Object>} Vendors list
   */
  async getAllVendors(options = {}) {
    try {
      const requestBuilder = new ApiRequestBuilder()
        .addPagination(options.page, options.size);

      if (options.isActive !== undefined) {
        requestBuilder.addParam('isActive', options.isActive);
      }

      const config = requestBuilder.build();
      const response = await this.httpClient.get(
        API_ENDPOINTS.VENDORS.BASE,
        config
      );

      // Backend returns ApiResponse<List<VendorDTO>> (non-paginated)
      return ApiResponseHandler.handleSuccess(response);
    } catch (error) {
      const handledError = ErrorHandler.handleError(error);
      throw handledError.error;
    }
  }

  /**
   * Export vendor data
   * @param {string} format - Export format (excel, pdf, csv)
   * @param {Object} filters - Filter parameters
   * @returns {Promise<Blob>} File blob
   */
  async exportVendors(format = 'excel', filters = {}) {
    try {
      const requestBuilder = new ApiRequestBuilder().addParam('format', format);

      if (filters.isActive !== undefined) {
        requestBuilder.addParam('isActive', filters.isActive);
      }

      if (filters.hasOutstanding) {
        requestBuilder.addParam('hasOutstanding', filters.hasOutstanding);
      }

      const filename = `vendors_export_${new Date().toISOString().split('T')[0]}.${format}`;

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
const vendorApi = new VendorApiService();

export default vendorApi;
