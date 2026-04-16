/**
 * Sales API service
 * Handles all sales-related API operations
 */

import BaseApiService from './baseApi';
import { API_ENDPOINTS, EndpointUtils } from '../apiEndpoints';
import { ApiResponseHandler, ApiRequestBuilder } from '../apiUtils';
import { ErrorHandler } from '../errorHandler';
import httpClient from '../httpClient';

/**
 * Sales API service class
 */
class SalesApiService extends BaseApiService {
  constructor() {
    super(API_ENDPOINTS.SALES.BASE);
  }

  /**
   * Get sale with enhanced details including customer information
   * @param {string} saleId - Sale ID
   * @returns {Promise<Object>} Sale details with customer data
   */
  async getSaleDetails(saleId) {
    try {
      const endpoints = EndpointUtils.getSalesEndpoints(saleId);

      // Fetch sale details and attachments in parallel
      const [saleResponse, attachmentsResponse] = await Promise.all([
        this.httpClient.get(endpoints.details),
        this.httpClient.get(endpoints.attachments).catch(() => []), // Optional data
      ]);

      const sale = saleResponse;
      sale.attachments = attachmentsResponse;

      return ApiResponseHandler.handleSuccess(sale);
    } catch (error) {
      const handledError = ErrorHandler.handleError(error);
      throw handledError.error;
    }
  }

  /**
   * Get sales by customer
   * @param {string} customerId - Customer ID
   * @param {Object} filters - Filter parameters
   * @returns {Promise<Object>} Customer sales with pagination
   */
  async getSalesByCustomer(customerId, filters = {}) {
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
        API_ENDPOINTS.SALES.BY_CUSTOMER(customerId),
        config
      );

      return ApiResponseHandler.handlePaginatedResponse(response);
    } catch (error) {
      const handledError = ErrorHandler.handleError(error);
      throw handledError.error;
    }
  }

  /**
   * Upload invoice for a sale using existing endpoint
   */
  async uploadInvoice(saleId, file, onProgress) {
    return this.uploadFile(saleId, file, onProgress);
  }

  /**
   * Create sale mapped to backend SaleDTO fields
   */
  async createSale(data) {
    const toLocalDateTime = (value) => {
      if (!value) return undefined;
      // If it's date-only (YYYY-MM-DD), append T00:00:00
      if (/^\d{4}-\d{2}-\d{2}$/.test(value)) {
        return `${value}T00:00:00`;
      }
      // If it has a timezone (Z or offset), strip to 'YYYY-MM-DDTHH:mm:ss'
      try {
        const d = new Date(value);
        if (!isNaN(d.getTime())) {
          return new Date(d.getTime() - d.getTimezoneOffset() * 60000)
            .toISOString()
            .slice(0, 19);
        }
      } catch (_) {}
      // If it's already a local datetime without zone, pass through
      return String(value).replace(/Z$/, '').replace(/\.\d{3}Z?$/, '');
    };

    const payload = {
      customerId: data.customerId,
      vehicleId: data.vehicleId,
      saleDate: toLocalDateTime(data.saleDate) || new Date().toISOString().slice(0,19),
      quantity: data.quantity,
      totalWeight: data.weight ?? data.totalWeight,
      avgWeightPerItem:
        data.avgWeightPerItem ?? (data.quantity ? (data.weight || 0) / data.quantity : undefined),
      ratePerUnit: data.rate ?? data.ratePerUnit,
      actualRate: data.actualRate,
      mortalityCount: data.mortalityAtCustomer ?? data.mortalityCount,
      saleAmount: data.saleAmount ?? ((data.weight || 0) * (data.rate || 0)),
    };
    const resp = await this.httpClient.post(this.baseEndpoint, payload);
    return ApiResponseHandler.handleSuccess(resp);
  }

  /**
   * Get sale payment history
   * @param {string} saleId - Sale ID
   * @param {Object} filters - Filter parameters
   * @returns {Promise<Object>} Payment history with pagination
   */
  async getSalePayments(saleId, filters = {}) {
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
        API_ENDPOINTS.SALES.PAYMENTS(saleId),
        config
      );

      return ApiResponseHandler.handlePaginatedResponse(response);
    } catch (error) {
      const handledError = ErrorHandler.handleError(error);
      throw handledError.error;
    }
  }

  /**
   * Add payment for sale
   * @param {string} saleId - Sale ID
   * @param {Object} paymentData - Payment information
   * @returns {Promise<Object>} Payment creation response
   */
  async addSalePayment(saleId, paymentData) {
    try {
      const response = await this.httpClient.post(
        API_ENDPOINTS.SALES.PAYMENTS(saleId),
        paymentData
      );

      return ApiResponseHandler.handleSuccess(response);
    } catch (error) {
      const handledError = ErrorHandler.handleError(error);
      throw handledError.error;
    }
  }

  /**
   * Upload invoice for sale
   * @param {string} saleId - Sale ID
   * @param {File} file - Invoice file
   * @param {Function} onProgress - Progress callback
   * @returns {Promise<Object>} Upload response
   */
  async uploadSaleInvoice(saleId, file, onProgress = null) {
    try {
      const formData = new FormData();
      formData.append('invoice', file);

      const response = await this.httpClient.uploadFile(
        API_ENDPOINTS.SALES.UPLOAD_INVOICE(saleId),
        formData,
        onProgress
      );

      return ApiResponseHandler.handleSuccess(response);
    } catch (error) {
      const handledError = ErrorHandler.handleError(error);
      throw handledError.error;
    }
  }

  // Note: searchSales method removed because backend doesn't have /sales/search endpoint

  /**
   * Get sales reports
   * @param {Object} filters - Report filters
   * @returns {Promise<Object>} Sales reports data
   */
  async getSalesReports(filters = {}) {
    try {
      const requestBuilder = new ApiRequestBuilder();

      if (filters.startDate && filters.endDate) {
        requestBuilder.addDateRange(
          new Date(filters.startDate),
          new Date(filters.endDate)
        );
      }

      if (filters.customerId) {
        requestBuilder.addParam('customerId', filters.customerId);
      }

      if (filters.groupBy) {
        requestBuilder.addParam('groupBy', filters.groupBy);
      }

      const config = requestBuilder.build();
      const response = await this.httpClient.get(
        API_ENDPOINTS.SALES.REPORTS,
        config
      );

      return ApiResponseHandler.handleSuccess(response);
    } catch (error) {
      const handledError = ErrorHandler.handleError(error);
      throw handledError.error;
    }
  }

  /**
   * Get profit analysis
   * @param {Object} filters - Analysis filters
   * @returns {Promise<Object>} Profit analysis data
   */
  async getProfitAnalysis(filters = {}) {
    try {
      const requestBuilder = new ApiRequestBuilder();

      if (filters.startDate && filters.endDate) {
        requestBuilder.addDateRange(
          new Date(filters.startDate),
          new Date(filters.endDate)
        );
      }

      if (filters.customerId) {
        requestBuilder.addParam('customerId', filters.customerId);
      }

      if (filters.groupBy) {
        requestBuilder.addParam('groupBy', filters.groupBy);
      }

      const config = requestBuilder.build();
      const response = await this.httpClient.get(
        API_ENDPOINTS.SALES.PROFIT_ANALYSIS,
        config
      );

      return ApiResponseHandler.handleSuccess(response);
    } catch (error) {
      const handledError = ErrorHandler.handleError(error);
      throw handledError.error;
    }
  }

  /**
   * Calculate sale totals and profit margins
   * @param {Object} saleData - Sale data for calculation
   * @param {number} purchaseCost - Associated purchase cost
   * @returns {Object} Calculated totals and margins
   */
  calculateSaleTotals(saleData, purchaseCost = 0) {
    const { quantity, weight, rate, mortalityAtCustomer } = saleData;

    const liveQuantity = quantity - (mortalityAtCustomer || 0);
    const averageWeight = quantity > 0 ? weight / quantity : 0;
    const saleAmount = weight * rate;
    const profitAmount = saleAmount - purchaseCost;
    const profitMargin =
      purchaseCost > 0 ? (profitAmount / purchaseCost) * 100 : 0;
    const mortalityRate =
      mortalityAtCustomer && quantity > 0
        ? (mortalityAtCustomer / quantity) * 100
        : 0;

    return {
      liveQuantity,
      averageWeight: Math.round(averageWeight * 100) / 100,
      saleAmount: Math.round(saleAmount * 100) / 100,
      profitAmount: Math.round(profitAmount * 100) / 100,
      profitMargin: Math.round(profitMargin * 100) / 100,
      mortalityRate: Math.round(mortalityRate * 100) / 100,
    };
  }

  /**
   * Delete a sale
   * @param {string} saleId - Sale ID
   * @returns {Promise<Object>} Delete response
   */
  async delete(saleId) {
    try {
      const response = await this.httpClient.delete(
        API_ENDPOINTS.SALES.BY_ID(saleId)
      );

      return ApiResponseHandler.handleSuccess(response);
    } catch (error) {
      const handledError = ErrorHandler.handleError(error);
      throw handledError.error;
    }
  }

  /**
   * Export sales data
   * @param {string} format - Export format (excel, pdf, csv)
   * @param {Object} filters - Filter parameters
   * @returns {Promise<Blob>} File blob
   */
  async exportSales(format = 'excel', filters = {}) {
    try {
      // Import API_ENDPOINTS to use the correct export endpoint
      const { API_ENDPOINTS } = await import('../apiEndpoints');
      
      const params = new URLSearchParams();
      
      // Add report type to specify we want sales data
      params.append('reportType', 'sales');
      params.append('format', format);

      if (filters.startDate && filters.endDate) {
        params.append('startDate', filters.startDate);
        params.append('endDate', filters.endDate);
      }

      if (filters.customerId) {
        params.append('customerId', filters.customerId);
      }

      if (filters.paymentStatus) {
        params.append('paymentStatus', filters.paymentStatus);
      }

      if (filters.source) {
        params.append('source', filters.source);
      }

      if (filters.dateRange) {
        params.append('dateRange', filters.dateRange);
      }

      // Use the correct reports export endpoint based on format
      let exportEndpoint;
      switch (format.toLowerCase()) {
        case 'csv':
          exportEndpoint = API_ENDPOINTS.REPORTS.EXPORT.CSV;
          break;
        case 'pdf':
          exportEndpoint = API_ENDPOINTS.REPORTS.EXPORT.PDF;
          break;
        case 'excel':
        default:
          exportEndpoint = API_ENDPOINTS.REPORTS.EXPORT.EXCEL;
          break;
      }

      const response = await this.httpClient.get(`${exportEndpoint}?${params.toString()}`, {
        responseType: 'blob'
      });

      return response;
    } catch (error) {
      const handledError = ErrorHandler.handleError(error);
      throw handledError.error;
    }
  }

  /**
   * Generate invoice for a sale
   * @param {string} saleId - Sale ID
   * @returns {Promise<Object>} Generated invoice text
   */
  async generateInvoice(saleId) {
    try {
      const response = await this.httpClient.post(`${this.baseEndpoint}/${saleId}/generate-invoice`);
      return ApiResponseHandler.handleSuccess(response);
    } catch (error) {
      const handledError = ErrorHandler.handleError(error);
      throw handledError.error;
    }
  }
}

// Create and export singleton instance
const salesApi = new SalesApiService();

export default salesApi;
