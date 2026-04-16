/**
 * Retail Sale Payment API service
 * Handles operations for retail sale payments
 */

import BaseApiService from './baseApi';

class RetailSalePaymentApiService extends BaseApiService {
  constructor() {
    // Backend controller base: /api/retail-sale-payments (BaseApiService will prefix with API base URL)
    super('/retail-sale-payments');
  }

  async createPayment(payment) {
    // Expecting { retailSaleId, paymentDate, paymentAmount, paymentMode, referenceNumber, remarks }
    return await this.create(payment);
  }

  async getByRetailSaleId(retailSaleId) {
    return await this.httpClient.get(`${this.baseEndpoint}/retail-sale/${retailSaleId}`);
  }

  async deletePayment(id) {
    return await this.delete(id);
  }

  async generateInvoice(id) {
    return await this.httpClient.get(`${this.baseEndpoint}/${id}/invoice`);
  }
}

const retailSalePaymentApi = new RetailSalePaymentApiService();
export default retailSalePaymentApi;
