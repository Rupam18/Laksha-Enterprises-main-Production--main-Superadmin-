/**
 * Expense API service
 * Handles all expense-related API operations
 */

import BaseApiService from './baseApi';
import { API_ENDPOINTS, EndpointUtils } from '../apiEndpoints';
import { ApiResponseHandler, ApiRequestBuilder } from '../apiUtils';
import { ErrorHandler } from '../errorHandler';
import httpClient from '../httpClient';

/**
 * Expense API service class
 */
class ExpenseApiService extends BaseApiService {
  constructor() {
    super(API_ENDPOINTS.EXPENSES.BASE);
  }

  async create(payload) {
    const resp = await this.httpClient.post(this.baseEndpoint, payload);
    return ApiResponseHandler.handleSuccess(resp);
  }

  async createMultipart(formData) {
    const resp = await this.httpClient.post(
      `${this.baseEndpoint}/upload`,
      formData,
      { headers: { 'Content-Type': 'multipart/form-data' } }
    );
    return ApiResponseHandler.handleSuccess(resp);
  }

  /**
   * Get expense with enhanced details including attachments
   * @param {string} expenseId - Expense ID
   * @returns {Promise<Object>} Expense details with attachments
   */
  async getExpenseDetails(expenseId) {
    try {
      const endpoints = EndpointUtils.getExpenseEndpoints(expenseId);

      // Fetch expense details and attachments in parallel
      const [expenseResponse, attachmentsResponse] = await Promise.all([
        this.httpClient.get(endpoints.details),
        this.httpClient.get(endpoints.attachments).catch(() => []), // Optional data
      ]);

      const expense = expenseResponse;
      expense.attachments = attachmentsResponse;

      return ApiResponseHandler.handleSuccess(expense);
    } catch (error) {
      const handledError = ErrorHandler.handleError(error);
      throw handledError.error;
    }
  }

  /**
   * Get expenses by category
   * @param {string} category - Expense category
   * @param {Object} filters - Filter parameters
   * @returns {Promise<Object>} Category expenses with pagination
   */
  async getExpensesByCategory(category, filters = {}) {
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

      if (filters.minAmount) {
        requestBuilder.addParam('minAmount', filters.minAmount);
      }

      if (filters.maxAmount) {
        requestBuilder.addParam('maxAmount', filters.maxAmount);
      }

      if (filters.vendor) {
        requestBuilder.addParam('vendor', filters.vendor);
      }

      const config = requestBuilder.build();
      const response = await this.httpClient.get(
        API_ENDPOINTS.EXPENSES.BY_CATEGORY(category),
        config
      );

      return ApiResponseHandler.handlePaginatedResponse(response);
    } catch (error) {
      const handledError = ErrorHandler.handleError(error);
      throw handledError.error;
    }
  }

  /**
   * Get expense attachments
   * @param {string} expenseId - Expense ID
   * @returns {Promise<Object>} Expense attachments
   */
  async getExpenseAttachments(expenseId) {
    try {
      const response = await this.httpClient.get(
        API_ENDPOINTS.EXPENSES.ATTACHMENTS(expenseId)
      );

      return ApiResponseHandler.handleSuccess(response);
    } catch (error) {
      const handledError = ErrorHandler.handleError(error);
      throw handledError.error;
    }
  }

  /**
   * Upload receipt for expense
   * @param {string} expenseId - Expense ID
   * @param {File} file - Receipt file
   * @param {Function} onProgress - Progress callback
   * @returns {Promise<Object>} Upload response
   */
  async uploadExpenseReceipt(expenseId, file, onProgress = null) {
    try {
      const formData = new FormData();
      formData.append('receipt', file);

      const response = await this.httpClient.uploadFile(
        API_ENDPOINTS.EXPENSES.UPLOAD_RECEIPT(expenseId),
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
   * Search expenses with advanced filters
   * @param {Object} searchCriteria - Search criteria
   * @returns {Promise<Object>} Search results with pagination
   */
  async searchExpenses(searchCriteria = {}) {
    try {
      const requestBuilder = new ApiRequestBuilder().addPagination(
        searchCriteria.page,
        searchCriteria.size
      );

      if (searchCriteria.query) {
        requestBuilder.addSearch(searchCriteria.query);
      }

      if (searchCriteria.category) {
        requestBuilder.addParam('category', searchCriteria.category);
      }

      if (searchCriteria.startDate && searchCriteria.endDate) {
        requestBuilder.addDateRange(
          new Date(searchCriteria.startDate),
          new Date(searchCriteria.endDate)
        );
      }

      if (searchCriteria.vendor) {
        requestBuilder.addParam('vendor', searchCriteria.vendor);
      }

      if (searchCriteria.minAmount) {
        requestBuilder.addParam('minAmount', searchCriteria.minAmount);
      }

      if (searchCriteria.maxAmount) {
        requestBuilder.addParam('maxAmount', searchCriteria.maxAmount);
      }

      if (searchCriteria.sortBy) {
        requestBuilder.addSort(
          searchCriteria.sortBy,
          searchCriteria.sortDirection || 'desc'
        );
      }

      const config = requestBuilder.build();
      const response = await this.httpClient.get(
        API_ENDPOINTS.EXPENSES.SEARCH,
        config
      );

      return ApiResponseHandler.handlePaginatedResponse(response);
    } catch (error) {
      const handledError = ErrorHandler.handleError(error);
      throw handledError.error;
    }
  }

  /**
   * Get expense reports
   * @param {Object} filters - Report filters
   * @returns {Promise<Object>} Expense reports data
   */
  async getExpenseReports(filters = {}) {
    try {
      const requestBuilder = new ApiRequestBuilder();

      if (filters.startDate && filters.endDate) {
        requestBuilder.addDateRange(
          new Date(filters.startDate),
          new Date(filters.endDate)
        );
      }

      if (filters.category) {
        requestBuilder.addParam('category', filters.category);
      }

      if (filters.groupBy) {
        requestBuilder.addParam('groupBy', filters.groupBy);
      }

      const config = requestBuilder.build();
      const response = await this.httpClient.get(
        API_ENDPOINTS.EXPENSES.REPORTS,
        config
      );

      return ApiResponseHandler.handleSuccess(response);
    } catch (error) {
      const handledError = ErrorHandler.handleError(error);
      throw handledError.error;
    }
  }

  /**
   * Get expense summary statistics
   * @param {Object} filters - Filter parameters
   * @returns {Promise<Object>} Expense summary data
   */
  async getExpenseSummary(filters = {}) {
    try {
      const requestBuilder = new ApiRequestBuilder();

      if (filters.startDate && filters.endDate) {
        requestBuilder.addDateRange(
          new Date(filters.startDate),
          new Date(filters.endDate)
        );
      }

      if (filters.category) {
        requestBuilder.addParam('category', filters.category);
      }

      const config = requestBuilder.build();
      const response = await this.httpClient.get(
        API_ENDPOINTS.EXPENSES.SUMMARY,
        config
      );

      return ApiResponseHandler.handleSuccess(response);
    } catch (error) {
      const handledError = ErrorHandler.handleError(error);
      throw handledError.error;
    }
  }

  /**
   * Get expense categories with totals
   * @param {Object} filters - Filter parameters
   * @returns {Promise<Object>} Categories with expense totals
   */
  async getExpenseCategories(filters = {}) {
    try {
      const requestBuilder = new ApiRequestBuilder();

      if (filters.startDate && filters.endDate) {
        requestBuilder.addDateRange(
          new Date(filters.startDate),
          new Date(filters.endDate)
        );
      }

      const config = requestBuilder.build();
      const response = await this.httpClient.get(
        API_ENDPOINTS.EXPENSES.CATEGORIES,
        config
      );

      return ApiResponseHandler.handleSuccess(response);
    } catch (error) {
      const handledError = ErrorHandler.handleError(error);
      throw handledError.error;
    }
  }

  /**
   * Get expense impact on profit analysis
   * @param {Object} filters - Analysis filters
   * @returns {Promise<Object>} Profit impact analysis
   */
  async getExpenseProfitImpact(filters = {}) {
    try {
      const requestBuilder = new ApiRequestBuilder();

      if (filters.startDate && filters.endDate) {
        requestBuilder.addDateRange(
          new Date(filters.startDate),
          new Date(filters.endDate)
        );
      }

      if (filters.category) {
        requestBuilder.addParam('category', filters.category);
      }

      const config = requestBuilder.build();
      const response = await this.httpClient.get(
        API_ENDPOINTS.EXPENSES.PROFIT_IMPACT,
        config
      );

      return ApiResponseHandler.handleSuccess(response);
    } catch (error) {
      const handledError = ErrorHandler.handleError(error);
      throw handledError.error;
    }
  }

  /**
   * Calculate expense totals by category
   * @param {Array} expenses - Array of expense objects
   * @returns {Object} Calculated totals by category
   */
  calculateExpenseTotals(expenses) {
    const totals = {};
    let grandTotal = 0;

    expenses.forEach(expense => {
      const category = expense.category || 'Uncategorized';
      if (!totals[category]) {
        totals[category] = {
          count: 0,
          total: 0,
          percentage: 0,
        };
      }

      totals[category].count += 1;
      totals[category].total += expense.amount;
      grandTotal += expense.amount;
    });

    // Calculate percentages
    Object.keys(totals).forEach(category => {
      totals[category].percentage =
        grandTotal > 0
          ? Math.round((totals[category].total / grandTotal) * 100 * 100) / 100
          : 0;
      totals[category].total = Math.round(totals[category].total * 100) / 100;
    });

    return {
      categories: totals,
      grandTotal: Math.round(grandTotal * 100) / 100,
      totalCount: expenses.length,
    };
  }

  /**
   * Export expense data
   * @param {string} format - Export format (excel, pdf, csv)
   * @param {Object} filters - Filter parameters
   * @returns {Promise<Blob>} File blob
   */
  async exportExpenses(format = 'excel', filters = {}) {
    try {
      const requestBuilder = new ApiRequestBuilder().addParam('format', format);

      if (filters.startDate && filters.endDate) {
        requestBuilder.addDateRange(
          new Date(filters.startDate),
          new Date(filters.endDate)
        );
      }

      if (filters.category) {
        requestBuilder.addParam('category', filters.category);
      }

      if (filters.vendor) {
        requestBuilder.addParam('vendor', filters.vendor);
      }

      const config = requestBuilder.build();
      const filename = `expenses_export_${new Date().toISOString().split('T')[0]}.${format}`;

      return await this.httpClient.downloadFile(
        `${this.baseEndpoint}/export`,
        filename
      );
    } catch (error) {
      const handledError = ErrorHandler.handleError(error);
      throw handledError.error;
    }
  }

  // Category management (backend persisted)
  async listCategories() {
    const resp = await this.httpClient.get(API_ENDPOINTS.EXPENSE_CATEGORIES.BASE);
    return ApiResponseHandler.handleSuccess(resp);
  }

  async createCategory(name) {
    const resp = await this.httpClient.post(
      API_ENDPOINTS.EXPENSE_CATEGORIES.BASE,
      { categoryName: name, description: null, isActive: true }
    );
    return ApiResponseHandler.handleSuccess(resp);
  }

  async deleteCategory(id) {
    const resp = await this.httpClient.delete(API_ENDPOINTS.EXPENSE_CATEGORIES.BY_ID(id));
    return ApiResponseHandler.handleSuccess(resp);
  }

  async findCategoryByName(name) {
    const resp = await this.httpClient.get(API_ENDPOINTS.EXPENSE_CATEGORIES.BY_NAME(name));
    return ApiResponseHandler.handleSuccess(resp);
  }

  async updateCategory(id, payload) {
    const resp = await this.httpClient.put(API_ENDPOINTS.EXPENSE_CATEGORIES.BY_ID(id), payload);
    return ApiResponseHandler.handleSuccess(resp);
  }

  async activateCategory(id) {
    const resp = await this.httpClient.put(`${API_ENDPOINTS.EXPENSE_CATEGORIES.BY_ID(id)}/activate`);
    return ApiResponseHandler.handleSuccess(resp);
  }

  async deactivateCategory(id) {
    const resp = await this.httpClient.put(`${API_ENDPOINTS.EXPENSE_CATEGORIES.BY_ID(id)}/deactivate`);
    return ApiResponseHandler.handleSuccess(resp);
  }
}

// Create and export singleton instance
const expenseApi = new ExpenseApiService();

export default expenseApi;
