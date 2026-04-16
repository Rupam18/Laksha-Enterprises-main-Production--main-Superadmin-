/**
 * Purchase Payment API service
 * Handles operations for purchase payments
 */

import BaseApiService from './baseApi';
import { API_ENDPOINTS } from '../apiEndpoints';
import { ApiResponseHandler } from '../apiUtils';
import { ErrorHandler } from '../errorHandler';

class PurchasePaymentApiService extends BaseApiService {
  constructor() {
    super(API_ENDPOINTS.PURCHASE_PAYMENTS.BASE);
  }

  async createPayment(payment) {
    try {
      const response = await this.httpClient.post(API_ENDPOINTS.PURCHASE_PAYMENTS.BASE, payment);
      return ApiResponseHandler.handleSuccess(response);
    } catch (error) {
      const handled = ErrorHandler.handleError(error);
      throw handled.error;
    }
  }

  async updatePayment(id, payment) {
    try {
      const response = await this.httpClient.put(API_ENDPOINTS.PURCHASE_PAYMENTS.BY_ID(id), payment);
      return ApiResponseHandler.handleSuccess(response);
    } catch (error) {
      const handled = ErrorHandler.handleError(error);
      throw handled.error;
    }
  }

  async deletePayment(id) {
    try {
      const response = await this.httpClient.delete(API_ENDPOINTS.PURCHASE_PAYMENTS.BY_ID(id));
      return ApiResponseHandler.handleSuccess(response);
    } catch (error) {
      const handled = ErrorHandler.handleError(error);
      throw handled.error;
    }
  }

  async getByPurchase(purchaseId, { page = 0, size = 10 } = {}) {
    try {
      const response = await this.httpClient.get(
        API_ENDPOINTS.PURCHASE_PAYMENTS.PAGINATED_BY_PURCHASE(purchaseId),
        { params: { page, size } }
      );
      return ApiResponseHandler.handlePaginatedResponse(response);
    } catch (error) {
      const handled = ErrorHandler.handleError(error);
      throw handled.error;
    }
  }

  async getListByPurchase(purchaseId) {
    try {
      const response = await this.httpClient.get(
        API_ENDPOINTS.PURCHASE_PAYMENTS.BY_PURCHASE(purchaseId)
      );
      return ApiResponseHandler.handleSuccess(response);
    } catch (error) {
      const handled = ErrorHandler.handleError(error);
      throw handled.error;
    }
  }

  async replaceForPurchase(purchaseId, payments) {
    try {
      const response = await this.httpClient.post(
        API_ENDPOINTS.PURCHASE_PAYMENTS.REPLACE_FOR_PURCHASE(purchaseId),
        payments
      );
      return ApiResponseHandler.handleSuccess(response);
    } catch (error) {
      const handled = ErrorHandler.handleError(error);
      throw handled.error;
    }
  }

  async getByVendor(vendorId) {
    try {
      const response = await this.httpClient.get(
        API_ENDPOINTS.PURCHASE_PAYMENTS.BY_VENDOR(vendorId)
      );
      return ApiResponseHandler.handleSuccess(response);
    } catch (error) {
      const handled = ErrorHandler.handleError(error);
      throw handled.error;
    }
  }
}

const purchasePaymentApi = new PurchasePaymentApiService();
export default purchasePaymentApi;


