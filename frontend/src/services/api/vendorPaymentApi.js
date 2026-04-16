import httpClient from '../httpClient';
import { API_ENDPOINTS } from '../apiEndpoints';

const vendorPaymentApi = {
  // Create a new vendor payment
  createVendorPayment: async (paymentData) => {
    try {
      const response = await httpClient.post(
        API_ENDPOINTS.VENDOR_PAYMENTS.CREATE,
        paymentData
      );
      return response;
    } catch (error) {
      console.error('Error creating vendor payment:', error);
      throw error;
    }
  },

  // Get vendor payment by ID
  getVendorPaymentById: async (paymentId) => {
    try {
      const response = await httpClient.get(API_ENDPOINTS.VENDOR_PAYMENTS.GET_BY_ID(paymentId));
      return response;
    } catch (error) {
      console.error('Error fetching vendor payment:', error);
      throw error;
    }
  },

  // Get all vendor payments
  getAllVendorPayments: async () => {
    try {
      const response = await httpClient.get(API_ENDPOINTS.VENDOR_PAYMENTS.GET_ALL);
      return response;
    } catch (error) {
      console.error('Error fetching vendor payments:', error);
      throw error;
    }
  },

  // Get vendor payments by vendor ID
  getVendorPaymentsByVendorId: async (vendorId) => {
    try {
      const response = await httpClient.get(
        API_ENDPOINTS.VENDOR_PAYMENTS.GET_BY_VENDOR_ID(vendorId)
      );
      return response;
    } catch (error) {
      console.error('Error fetching vendor payments by vendor ID:', error);
      throw error;
    }
  },

  // Get vendor payments by date range
  getVendorPaymentsByDateRange: async (startDate, endDate) => {
    try {
      const response = await httpClient.get(API_ENDPOINTS.VENDOR_PAYMENTS.GET_BY_DATE_RANGE, {
        params: { startDate, endDate }
      });
      return response;
    } catch (error) {
      console.error('Error fetching vendor payments by date range:', error);
      throw error;
    }
  },

  // Get vendor payments by payment mode
  getVendorPaymentsByPaymentMode: async (paymentMode) => {
    try {
      const response = await httpClient.get(API_ENDPOINTS.VENDOR_PAYMENTS.GET_BY_PAYMENT_MODE(paymentMode));
      return response;
    } catch (error) {
      console.error('Error fetching vendor payments by payment mode:', error);
      throw error;
    }
  },

  // Update vendor payment
  updateVendorPayment: async (paymentId, paymentData) => {
    try {
      const response = await httpClient.put(API_ENDPOINTS.VENDOR_PAYMENTS.UPDATE(paymentId), paymentData);
      return response;
    } catch (error) {
      console.error('Error updating vendor payment:', error);
      throw error;
    }
  },

  // Delete vendor payment
  deleteVendorPayment: async (paymentId) => {
    try {
      const response = await httpClient.delete(API_ENDPOINTS.VENDOR_PAYMENTS.DELETE(paymentId));
      return response;
    } catch (error) {
      console.error('Error deleting vendor payment:', error);
      throw error;
    }
  },

  // Get total payments by vendor ID
  getTotalPaymentsByVendorId: async (vendorId) => {
    try {
      const response = await httpClient.get(API_ENDPOINTS.VENDOR_PAYMENTS.GET_TOTAL_BY_VENDOR_ID(vendorId));
      return response;
    } catch (error) {
      console.error('Error fetching total payments by vendor ID:', error);
      throw error;
    }
  },

  // Get total payments by date range
  getTotalPaymentsByDateRange: async (startDate, endDate) => {
    try {
      const response = await httpClient.get(API_ENDPOINTS.VENDOR_PAYMENTS.GET_TOTAL_BY_DATE_RANGE, {
        params: { startDate, endDate }
      });
      return response;
    } catch (error) {
      console.error('Error fetching total payments by date range:', error);
      throw error;
    }
  },

  // Get recent vendor payments
  getRecentVendorPayments: async (limit = 10) => {
    try {
      const response = await httpClient.get(API_ENDPOINTS.VENDOR_PAYMENTS.GET_RECENT, {
        params: { limit }
      });
      return response;
    } catch (error) {
      console.error('Error fetching recent vendor payments:', error);
      throw error;
    }
  },
  
  // Get vendor ledger
  getVendorLedger: async (vendorId, startDate = null, endDate = null) => {
    try {
      const params = {};
      if (startDate) params.startDate = startDate;
      if (endDate) params.endDate = endDate;
      
      console.log('Fetching vendor ledger:', { vendorId, params });
      const response = await httpClient.get(`/vendor-payments/vendor/${vendorId}/ledger`, { params });
      console.log('Vendor ledger response:', response);
      return response;
    } catch (error) {
      console.error('Error fetching vendor ledger:', error);
      console.error('Error details:', error.response?.data);
      throw error;
    }
  }
};

export default vendorPaymentApi;
