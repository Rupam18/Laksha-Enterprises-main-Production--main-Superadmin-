import BaseApiService from './baseApi';
import { API_ENDPOINTS } from '../apiEndpoints';
import { ApiResponseHandler } from '../apiUtils';
import { ErrorHandler } from '../errorHandler';

class RetailSalesApiService extends BaseApiService {
  constructor() {
    super(API_ENDPOINTS.RETAIL_SALES.BASE);
  }

  async getAll() {
    const resp = await this.httpClient.get(this.baseEndpoint);
    return ApiResponseHandler.handleSuccess(resp);
  }

  async getById(id) {
    const resp = await this.httpClient.get(API_ENDPOINTS.RETAIL_SALES.BY_ID(id));
    return ApiResponseHandler.handleSuccess(resp);
  }

  async getRetailSalesByCustomer(customerId) {
    // If backend does not yet expose this, fallback to filtering client-side after getAll
    try {
      const resp = await this.httpClient.get(`${API_ENDPOINTS.RETAIL_SALES.BASE}?customerId=${customerId}`);
      return ApiResponseHandler.handleSuccess(resp);
    } catch (_) {
      const all = await this.getAll();
      const list = (all?.data || all) || [];
      const filtered = Array.isArray(list) ? list.filter(s => String(s.customerId) === String(customerId)) : [];
      return { data: filtered };
    }
  }

  async getRetailSalesByDate(date) {
    // Try backend endpoint first, fallback to client-side filtering
    try {
      // Format date as local date without timezone conversion
      const localDate = date; // Keep as YYYY-MM-DD
      console.log('API: Requesting sales for date:', localDate);
      const resp = await this.httpClient.get(`${API_ENDPOINTS.RETAIL_SALES.BASE}?saleDate=${localDate}`);
      return ApiResponseHandler.handleSuccess(resp);
    } catch (error) {
      console.log('API: Date endpoint failed, using fallback filtering:', error);
      // Fallback to client-side filtering
      const all = await this.getAll();
      const list = (all?.data || all) || [];
      const filtered = Array.isArray(list) ? list.filter(sale => {
        if (!sale.saleDate) return false;
        
        try {
          // Handle different date formats from backend
          let saleDate;
          
          // Handle array format: [2025,10,11,0,0]
          if (Array.isArray(sale.saleDate) && sale.saleDate.length >= 3) {
            const [year, month, day] = sale.saleDate;
            saleDate = `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
          } else {
            // Handle string format
            saleDate = new Date(sale.saleDate).toISOString().split('T')[0];
          }
          
          const matches = saleDate === date;
          if (matches) {
            console.log('API: Found matching sale in fallback:', { id: sale.id, saleDate: sale.saleDate, parsedDate: saleDate, targetDate: date });
          }
          return matches;
        } catch (error) {
          console.error('API: Error parsing sale date:', sale.saleDate, error);
          return false;
        }
      }) : [];
      console.log('API: Fallback filtering found', filtered.length, 'sales');
      return { data: filtered };
    }
  }

  async create(data) {
    const toLocalDateTime = (value) => {
      if (!value) return undefined;
      if (/^\d{4}-\d{2}-\d{2}$/.test(value)) return `${value}T00:00:00`;
      try {
        const d = new Date(value);
        if (!isNaN(d.getTime())) {
          return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0,19);
        }
      } catch (_) {}
      return String(value).replace(/Z$/, '').replace(/\..*$/, '');
    };

    // Build minimal payload - only required fields to avoid backend conflicts
    const payload = {
      customerId: Number(data.customerId),
      saleDate: toLocalDateTime(data.saleDate) || new Date().toISOString().slice(0,19),
      quantity: Number(data.quantity || 0),
      saleAmount: Number(data.saleAmount || data.amount || 0), // This is required (nullable = false)
    };

    // Add optional fields only if they have valid values
    if (data.totalWeight != null && Number(data.totalWeight) > 0) {
      payload.totalWeight = Number(data.totalWeight);
    }
    if (data.paperRate != null && Number(data.paperRate) >= 0) {
      payload.paperRate = Number(data.paperRate);
    }
    if (data.minusRate != null && Number(data.minusRate) >= 0) {
      payload.minusRate = Number(data.minusRate);
    }
    // Add minusRateStr for + functionality support
    if (data.minusRate != null && data.minusRate !== '') {
      payload.minusRateStr = String(data.minusRate);
    }
    if (data.lifRate != null && Number(data.lifRate) >= 0) {
      payload.lifRate = Number(data.lifRate);
    }
    if (data.useSpecialCalculation != null) {
      payload.useSpecialCalculation = Boolean(data.useSpecialCalculation);
    }
    if (data.actualRate != null && Number.isFinite(data.actualRate)) {
      payload.actualRate = Number(data.actualRate);
    }
    if (data.amount != null && Number.isFinite(data.amount)) {
      payload.amount = Number(data.amount);
    }
    if (data.lifAmount != null && Number.isFinite(data.lifAmount)) {
      payload.lifAmount = Number(data.lifAmount);
    }
    if (data.difference != null && Number.isFinite(data.difference)) {
      payload.difference = Number(data.difference);
    }
    if (data.profit != null && Number.isFinite(data.profit)) {
      payload.profit = Number(data.profit);
    }
    if (data.paidAmount != null && Number(data.paidAmount) >= 0) {
      payload.paidAmount = Number(data.paidAmount);
    }
    if (data.notes && data.notes.trim()) {
      payload.notes = data.notes.trim();
    }

    // TEMPORARY WORKAROUND: Create a dummy purchase or use a default one
    if (data.purchaseId && Number(data.purchaseId) > 0) {
      payload.purchaseId = Number(data.purchaseId);
      console.log('Including purchaseId:', payload.purchaseId);
    } else {
      // WORKAROUND: Don't include purchaseId at all for now
      // Backend needs to be fixed to handle null purchaseId properly
      console.log('Omitting purchaseId - backend needs fix for null handling');
    }

    console.log('=== RETAIL SALES API DEBUG ===');
    console.log('RetailSalesApi.create - Final payload:', JSON.stringify(payload, null, 2));
    console.log('RetailSalesApi.create - Original data:', JSON.stringify(data, null, 2));
    console.log('RetailSalesApi.create - Payload keys:', Object.keys(payload));
    console.log('RetailSalesApi.create - Has purchaseId?', 'purchaseId' in payload, payload.purchaseId);
    const resp = await this.httpClient.post(this.baseEndpoint, payload);
    return ApiResponseHandler.handleSuccess(resp);
  }

  async update(id, data) {
    const toLocalDateTime = (value) => {
      if (!value) return undefined;
      if (/^\d{4}-\d{2}-\d{2}$/.test(value)) return `${value}T00:00:00`;
      try {
        const d = new Date(value);
        if (!isNaN(d.getTime())) {
          return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0,19);
        }
      } catch (_) {}
      return String(value).replace(/Z$/, '').replace(/\..*$/, '');
    };

    // Build payload with only defined values to avoid backend issues
    const payload = {
      customerId: Number(data.customerId),
      saleDate: toLocalDateTime(data.saleDate),
      quantity: Number(data.quantity || 0),
    };

    // Only add fields that have valid values
    if (data.totalWeight != null && Number(data.totalWeight) > 0) {
      payload.totalWeight = Number(data.totalWeight);
    }
    if (data.paperRate != null && Number(data.paperRate) >= 0) {
      payload.paperRate = Number(data.paperRate);
    }
    if (data.minusRate != null && Number(data.minusRate) >= 0) {
      payload.minusRate = Number(data.minusRate);
    }
    // Add minusRateStr for + functionality support
    if (data.minusRate != null && data.minusRate !== '') {
      payload.minusRateStr = String(data.minusRate);
    }
    if (data.lifRate != null && Number(data.lifRate) >= 0) {
      payload.lifRate = Number(data.lifRate);
    }
    if (data.actualRate != null && Number.isFinite(data.actualRate)) {
      payload.actualRate = Number(data.actualRate);
    }
    if (data.amount != null && Number.isFinite(data.amount)) {
      payload.amount = Number(data.amount);
    }
    if (data.lifAmount != null && Number.isFinite(data.lifAmount)) {
      payload.lifAmount = Number(data.lifAmount);
    }
    if (data.difference != null && Number.isFinite(data.difference)) {
      payload.difference = Number(data.difference);
    }
    if (data.saleAmount != null && Number.isFinite(data.saleAmount)) {
      payload.saleAmount = Number(data.saleAmount);
    }
    if (data.profit != null && Number.isFinite(data.profit)) {
      payload.profit = Number(data.profit);
    }
    if (data.paidAmount != null && Number(data.paidAmount) >= 0) {
      payload.paidAmount = Number(data.paidAmount);
    }
    if (data.notes && data.notes.trim()) {
      payload.notes = data.notes.trim();
    }
    
    // CRITICAL: Only include purchaseId if it's provided and valid (like daily sales does)
    // Do NOT include purchaseId field at all for standalone retail sales
    if (data.purchaseId && Number(data.purchaseId) > 0) {
      payload.purchaseId = Number(data.purchaseId);
    }

    console.log('RetailSalesApi.update - Final payload:', payload);
    console.log('RetailSalesApi.update - Original data:', data);
    const resp = await this.httpClient.put(API_ENDPOINTS.RETAIL_SALES.BY_ID(id), payload);
    return ApiResponseHandler.handleSuccess(resp);
  }

  async delete(id) {
    const resp = await this.httpClient.delete(API_ENDPOINTS.RETAIL_SALES.BY_ID(id));
    return ApiResponseHandler.handleSuccess(resp);
  }

  async createInvoice(dto) {
    const resp = await this.httpClient.post(API_ENDPOINTS.RETAIL_SALES.INVOICES, dto);
    return ApiResponseHandler.handleSuccess(resp);
  }

  async getInvoice(id) {
    const resp = await this.httpClient.get(API_ENDPOINTS.RETAIL_SALES.INVOICE_BY_ID(id));
    return ApiResponseHandler.handleSuccess(resp);
  }

  /**
   * Generate invoice for a retail sale
   * @param {string} saleId - Retail Sale ID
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

const retailSalesApi = new RetailSalesApiService();
export default retailSalesApi;