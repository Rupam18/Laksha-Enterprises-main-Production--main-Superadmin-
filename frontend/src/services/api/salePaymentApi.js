/**
 * Sale Payment API service
 * Handles operations for sale payments
 */

import BaseApiService from './baseApi';

class SalePaymentApiService extends BaseApiService {
  constructor() {
    // Backend controller base: /api/sale-payments (BaseApiService will prefix with API base URL)
    super('/sale-payments');
  }

  async createPayment(payment) {
    // Expecting { saleId, paymentDate, paymentAmount, paymentMode, referenceNumber, remarks }
    return await this.create(payment);
  }

  async getBySaleId(saleId) {
    return await this.httpClient.get(`${this.baseEndpoint}/sale/${saleId}`);
  }

  async deletePayment(id) {
    return await this.delete(id);
  }

  async generateInvoice(id) {
    return await this.httpClient.get(`${this.baseEndpoint}/${id}/invoice`);
  }
}

const salePaymentApi = new SalePaymentApiService();
export default salePaymentApi;
