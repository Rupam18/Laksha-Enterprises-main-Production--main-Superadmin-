/**
 * Purchase API service
 * Handles all purchase-related API operations
 */

import BaseApiService from './baseApi';
import { API_ENDPOINTS, EndpointUtils } from '../apiEndpoints';
import { ApiResponseHandler, ApiRequestBuilder } from '../apiUtils';
import { ErrorHandler } from '../errorHandler';

/**
 * Purchase API service class
 */
class PurchaseApiService extends BaseApiService {
  constructor() {
    super(API_ENDPOINTS.PURCHASES.BASE);
  }

  /**
   * Get purchase by ID
   */
  async getById(purchaseId) {
    try {
      const response = await this.httpClient.get(
        API_ENDPOINTS.PURCHASES.BY_ID(purchaseId)
      );
      return ApiResponseHandler.handleSuccess(response);
    } catch (error) {
      const handledError = ErrorHandler.handleError(error);
      throw handledError.error;
    }
  }

  /**
   * Get purchases with pagination and filters
   */
  async listPaginated({
    page = 0,
    size = 10,
    sortBy = 'purchaseDate',
    sortDirection = 'desc',
    vendorId = null,
    paymentStatus = null,
    query = null,
    startDate = null,
    endDate = null,
  } = {}) {
    try {
      // Check if we have any filters - if so, use search endpoint
      const hasFilters = vendorId || paymentStatus || query || startDate || endDate;
      
      if (hasFilters) {
        // Use search endpoint with POST request
        const searchCriteria = {
          page,
          size,
          sortBy,
          sortDirection,
          vendorId,
          query,
          startDate: startDate ? new Date(startDate) : null,
          endDate: endDate ? new Date(endDate) : null,
          paymentStatus: paymentStatus ? paymentStatus.toUpperCase() : null,
        };
        
        // Remove null/undefined values
        Object.keys(searchCriteria).forEach(key => {
          if (searchCriteria[key] === null || searchCriteria[key] === undefined) {
            delete searchCriteria[key];
          }
        });
        
        console.log('Purchase API - Using search endpoint with criteria:', searchCriteria);
        const response = await this.httpClient.post(
          API_ENDPOINTS.PURCHASES.SEARCH,
          searchCriteria
        );
        console.log('Purchase API - Search response received:', response);
        return ApiResponseHandler.handlePaginatedResponse(response);
      } else {
        // Use paginated endpoint for basic pagination only
        const params = { page, size, sortBy, sortDirection };
        console.log('Purchase API - Using paginated endpoint with params:', params);
        const response = await this.httpClient.get(
          API_ENDPOINTS.PURCHASES.PAGINATED,
          { params }
        );
        console.log('Purchase API - Paginated response received:', response);
        return ApiResponseHandler.handlePaginatedResponse(response);
      }
    } catch (error) {
      const handledError = ErrorHandler.handleError(error);
      throw handledError.error;
    }
  }

  /**
   * Create purchase
   */
  async create(purchaseData) {
    try {
      const response = await this.httpClient.post(
        this.baseEndpoint,
        purchaseData
      );
      return ApiResponseHandler.handleSuccess(response);
    } catch (error) {
      const handledError = ErrorHandler.handleError(error);
      throw handledError.error;
    }
  }

  /**
   * Update purchase
   */
  async update(purchaseId, purchaseData) {
    try {
      const response = await this.httpClient.put(
        API_ENDPOINTS.PURCHASES.BY_ID(purchaseId),
        purchaseData
      );
      return ApiResponseHandler.handleSuccess(response);
    } catch (error) {
      const handledError = ErrorHandler.handleError(error);
      throw handledError.error;
    }
  }

  /**
   * Delete purchase
   */
  async remove(purchaseId) {
    try {
      const response = await this.httpClient.delete(
        API_ENDPOINTS.PURCHASES.BY_ID(purchaseId)
      );
      return ApiResponseHandler.handleSuccess(response);
    } catch (error) {
      const handledError = ErrorHandler.handleError(error);
      throw handledError.error;
    }
  }

  /**
   * Get purchase with enhanced details including vendor information
   * @param {string} purchaseId - Purchase ID
   * @returns {Promise<Object>} Purchase details with vendor data
   */
  async getPurchaseDetails(purchaseId) {
    try {
      const endpoints = EndpointUtils.getPurchaseEndpoints(purchaseId);
      const purchaseResponse = await this.httpClient.get(endpoints.details);
      return ApiResponseHandler.handleSuccess(purchaseResponse);
    } catch (error) {
      const handledError = ErrorHandler.handleError(error);
      throw handledError.error;
    }
  }

  /**
   * Get purchases by vendor
   * @param {string} vendorId - Vendor ID
   * @param {Object} filters - Filter parameters
   * @returns {Promise<Object>} Vendor purchases with pagination
   */
  async getPurchasesByVendor(vendorId, filters = {}) {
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

      if (filters.paymentStatus) {
        requestBuilder.addParam('paymentStatus', filters.paymentStatus);
      }

      if (filters.minAmount) {
        requestBuilder.addParam('minAmount', filters.minAmount);
      }

      if (filters.maxAmount) {
        requestBuilder.addParam('maxAmount', filters.maxAmount);
      }

      const config = requestBuilder.build();
      const response = await this.httpClient.get(
        API_ENDPOINTS.PURCHASES.BY_VENDOR(vendorId),
        config
      );

      return ApiResponseHandler.handlePaginatedResponse(response);
    } catch (error) {
      const handledError = ErrorHandler.handleError(error);
      throw handledError.error;
    }
  }

  /**
   * Get purchase payment history
   * @param {string} purchaseId - Purchase ID
   * @param {Object} filters - Filter parameters
   * @returns {Promise<Object>} Payment history with pagination
   */
  async getPurchasePayments(purchaseId, filters = {}) {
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

      const config = requestBuilder.build();
      const response = await this.httpClient.get(
        API_ENDPOINTS.PURCHASES.PAYMENTS(purchaseId),
        config
      );

      return ApiResponseHandler.handlePaginatedResponse(response);
    } catch (error) {
      const handledError = ErrorHandler.handleError(error);
      throw handledError.error;
    }
  }

  /**
   * Add payment for purchase
   * @param {string} purchaseId - Purchase ID
   * @param {Object} paymentData - Payment information
   * @returns {Promise<Object>} Payment creation response
   */
  async addPurchasePayment(purchaseId, paymentData) {
    try {
      const response = await this.httpClient.post(
        API_ENDPOINTS.PURCHASES.PAYMENTS(purchaseId),
        paymentData
      );

      return ApiResponseHandler.handleSuccess(response);
    } catch (error) {
      const handledError = ErrorHandler.handleError(error);
      throw handledError.error;
    }
  }

  /**
   * Upload invoice for purchase
   * @param {string} purchaseId - Purchase ID
   * @param {File} file - Invoice file
   * @param {Function} onProgress - Progress callback
   * @returns {Promise<Object>} Upload response
   */
  async uploadPurchaseInvoice(purchaseId, file, onProgress = null) {
    try {
      const formData = new FormData();
      formData.append('invoice', file);

      const response = await this.httpClient.uploadFile(
        API_ENDPOINTS.PURCHASES.UPLOAD_INVOICE(purchaseId),
        formData,
        onProgress
      );

      return ApiResponseHandler.handleSuccess(response);
    } catch (error) {
      const handledError = ErrorHandler.handleError(error);
      throw handledError.error;
    }
  }

  /**
   * Search purchases with advanced filters
   * @param {Object} searchCriteria - Search criteria
   * @returns {Promise<Object>} Search results with pagination
   */
  async searchPurchases(searchCriteria = {}) {
    try {
      // Backend expects POST /purchases/search with a criteria body
      const defaulted = {
        page: 0,
        size: 10,
        sortBy: 'purchaseDate',
        sortDirection: 'desc',
        ...searchCriteria,
      };
      const response = await this.httpClient.post(
        API_ENDPOINTS.PURCHASES.SEARCH,
        defaulted
      );
      return ApiResponseHandler.handlePaginatedResponse(response);
    } catch (error) {
      const handledError = ErrorHandler.handleError(error);
      throw handledError.error;
    }
  }

  /**
   * Get purchase reports
   * @param {Object} filters - Report filters
   * @returns {Promise<Object>} Purchase reports data
   */
  async getPurchaseReports(filters = {}) {
    try {
      const requestBuilder = new ApiRequestBuilder();

      if (filters.startDate && filters.endDate) {
        requestBuilder.addDateRange(
          new Date(filters.startDate),
          new Date(filters.endDate)
        );
      }

      if (filters.vendorId) {
        requestBuilder.addParam('vendorId', filters.vendorId);
      }

      if (filters.groupBy) {
        requestBuilder.addParam('groupBy', filters.groupBy);
      }

      const config = requestBuilder.build();
      const response = await this.httpClient.get(
        API_ENDPOINTS.PURCHASES.REPORTS,
        config
      );

      return ApiResponseHandler.handleSuccess(response);
    } catch (error) {
      const handledError = ErrorHandler.handleError(error);
      throw handledError.error;
    }
  }

  /**
   * Calculate purchase totals and averages
   * @param {Object} purchaseData - Purchase data for calculation
   * @returns {Object} Calculated totals
   */
  calculatePurchaseTotals(purchaseData) {
    const { quantity, totalWeight, ratePerUnit, mortalityCount } = purchaseData;

    const liveQuantity = quantity - mortalityCount;
    const averageWeight = quantity > 0 ? totalWeight / quantity : 0;
    const totalAmount = totalWeight * ratePerUnit;
    const mortalityRate = quantity > 0 ? (mortalityCount / quantity) * 100 : 0;

    return {
      liveQuantity,
      averageWeight: Math.round(averageWeight * 100) / 100,
      totalAmount: Math.round(totalAmount * 100) / 100,
      mortalityRate: Math.round(mortalityRate * 100) / 100,
    };
  }

  /**
   * Export purchase data
   * @param {string} format - Export format (excel, pdf, csv)
   * @param {Object} filters - Filter parameters (optional)
   * @returns {Promise<Blob>} File blob
   */
  async exportPurchases(format = 'excel', filters = {}) {
    try {
      const filename = `purchases_export_${new Date()
        .toISOString()
        .split('T')[0]}.${format}`;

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
const purchaseApi = new PurchaseApiService();

export default purchaseApi;
