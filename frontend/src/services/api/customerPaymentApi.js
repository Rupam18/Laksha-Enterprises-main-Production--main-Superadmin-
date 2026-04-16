import httpClient from '../httpClient';

const customerPaymentApi = {
  // Create a new customer payment
  createCustomerPayment: async (paymentData) => {
    try {
      const response = await httpClient.post('/customer-payments', paymentData);
      return response;
    } catch (error) {
      console.error('Error creating customer payment:', error);
      throw error;
    }
  },

  // Get customer payment by ID
  getCustomerPaymentById: async (paymentId) => {
    try {
      const response = await httpClient.get(`/customer-payments/${paymentId}`);
      return response;
    } catch (error) {
      console.error('Error fetching customer payment:', error);
      throw error;
    }
  },

  // Get all customer payments
  getAllCustomerPayments: async () => {
    try {
      const response = await httpClient.get('/customer-payments');
      return response;
    } catch (error) {
      console.error('Error fetching customer payments:', error);
      throw error;
    }
  },

  // Get customer payments by customer ID
  getCustomerPaymentsByCustomerId: async (customerId) => {
    try {
      const response = await httpClient.get(`/customer-payments/customer/${customerId}`);
      return response;
    } catch (error) {
      console.error('Error fetching customer payments by customer ID:', error);
      throw error;
    }
  },

  // Get customer payments by date range
  getCustomerPaymentsByDateRange: async (startDate, endDate) => {
    try {
      const response = await httpClient.get('/customer-payments/date-range', {
        params: { startDate, endDate }
      });
      return response;
    } catch (error) {
      console.error('Error fetching customer payments by date range:', error);
      throw error;
    }
  },

  // Update customer payment
  updateCustomerPayment: async (paymentId, paymentData) => {
    try {
      const response = await httpClient.put(`/customer-payments/${paymentId}`, paymentData);
      return response;
    } catch (error) {
      console.error('Error updating customer payment:', error);
      throw error;
    }
  },

  // Delete customer payment
  deleteCustomerPayment: async (paymentId) => {
    try {
      const response = await httpClient.delete(`/customer-payments/${paymentId}`);
      return response;
    } catch (error) {
      console.error('Error deleting customer payment:', error);
      throw error;
    }
  },

  // Get customer ledger
  getCustomerLedger: async (customerId, startDate = null, endDate = null) => {
    try {
      const params = {};
      if (startDate) params.startDate = startDate;
      if (endDate) params.endDate = endDate;
      
      console.log('Fetching customer ledger:', { customerId, params });
      const response = await httpClient.get(`/customers/${customerId}/ledger`, { params });
      console.log('Customer ledger response:', response);
      return response;
    } catch (error) {
      console.error('Error fetching customer ledger:', error);
      console.error('Error details:', error.response?.data);
      throw error;
    }
  }
};

export default customerPaymentApi;