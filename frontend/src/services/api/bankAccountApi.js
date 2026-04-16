import httpClient from '../httpClient';
import { ApiResponseHandler } from '../apiUtils';
import { ErrorHandler } from '../errorHandler';

class BankAccountApi {
  constructor() {
    this.httpClient = httpClient;
  }

  /**
   * Create a new bank account
   * @param {Object} bankAccountData - Bank account information
   * @returns {Promise<Object>} Created bank account
   */
  async createBankAccount(bankAccountData) {
    try {
      const response = await this.httpClient.post('/bank-accounts', bankAccountData);
      return ApiResponseHandler.handleSuccess(response);
    } catch (error) {
      const handledError = ErrorHandler.handleError(error);
      throw handledError.error;
    }
  }

  /**
   * Get all bank accounts
   * @returns {Promise<Array>} List of all bank accounts
   */
  async getAllBankAccounts() {
    try {
      const response = await this.httpClient.get('/bank-accounts');
      return ApiResponseHandler.handleSuccess(response);
    } catch (error) {
      const handledError = ErrorHandler.handleError(error);
      throw handledError.error;
    }
  }

  /**
   * Get active bank accounts only
   * @returns {Promise<Array>} List of active bank accounts
   */
  async getActiveBankAccounts() {
    try {
      const response = await this.httpClient.get('/bank-accounts/active');
      return ApiResponseHandler.handleSuccess(response);
    } catch (error) {
      const handledError = ErrorHandler.handleError(error);
      throw handledError.error;
    }
  }

  /**
   * Get bank account by ID
   * @param {string} id - Bank account ID
   * @returns {Promise<Object>} Bank account details
   */
  async getBankAccountById(id) {
    try {
      const response = await this.httpClient.get(`/bank-accounts/${id}`);
      return ApiResponseHandler.handleSuccess(response);
    } catch (error) {
      const handledError = ErrorHandler.handleError(error);
      throw handledError.error;
    }
  }

  /**
   * Update bank account
   * @param {string} id - Bank account ID
   * @param {Object} bankAccountData - Updated bank account information
   * @returns {Promise<Object>} Updated bank account
   */
  async updateBankAccount(id, bankAccountData) {
    try {
      const response = await this.httpClient.put(`/bank-accounts/${id}`, bankAccountData);
      return ApiResponseHandler.handleSuccess(response);
    } catch (error) {
      const handledError = ErrorHandler.handleError(error);
      throw handledError.error;
    }
  }

  /**
   * Delete bank account
   * @param {string} id - Bank account ID
   * @returns {Promise<void>}
   */
  async deleteBankAccount(id) {
    try {
      const response = await this.httpClient.delete(`/bank-accounts/${id}`);
      return ApiResponseHandler.handleSuccess(response);
    } catch (error) {
      const handledError = ErrorHandler.handleError(error);
      throw handledError.error;
    }
  }

  /**
   * Deactivate bank account (soft delete)
   * @param {string} id - Bank account ID
   * @returns {Promise<void>}
   */
  async deactivateBankAccount(id) {
    try {
      const response = await this.httpClient.put(`/bank-accounts/${id}/deactivate`);
      return ApiResponseHandler.handleSuccess(response);
    } catch (error) {
      const handledError = ErrorHandler.handleError(error);
      throw handledError.error;
    }
  }
}

export default new BankAccountApi();
