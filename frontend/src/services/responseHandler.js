/**
 * Response Handler Utility
 * Handles API responses and provides consistent data transformation
 */

import { STATUS_CODES, getErrorMessage } from './apiConfig';
import { ModelFactory } from '@/types/models';

/**
 * Response Handler class for processing API responses
 */
class ResponseHandler {
  /**
   * Handle successful response
   * @param {Object} response - Axios response object
   * @returns {Object} Processed response data
   */
  static handleSuccess(response) {
    const { data, status, headers } = response;

    return {
      success: true,
      data: data?.data || data,
      message: data?.message || 'Success',
      status,
      headers,
      pagination: data?.pagination || null,
      meta: data?.meta || null,
    };
  }

  /**
   * Handle error response
   * @param {Object} error - Error object
   * @returns {Object} Processed error response
   */
  static handleError(error) {
    const errorResponse = {
      success: false,
      data: null,
      message: getErrorMessage(error),
      status: error.status || 0,
      errors: [],
    };

    // Extract validation errors if present
    if (error.data?.errors) {
      errorResponse.errors = Array.isArray(error.data.errors)
        ? error.data.errors
        : [error.data.errors];
    }

    // Add field-specific errors for form validation
    if (error.data?.fieldErrors) {
      errorResponse.fieldErrors = error.data.fieldErrors;
    }

    return errorResponse;
  }

  /**
   * Transform response data to specific model
   * @param {Object} response - Response data
   * @param {string} modelType - Type of model to transform to
   * @returns {Object} Transformed data
   */
  static transformToModel(response, modelType) {
    if (!response.success || !response.data) {
      return response;
    }

    try {
      let transformedData;

      if (Array.isArray(response.data)) {
        // Transform array of items
        transformedData = response.data.map(item =>
          this.transformSingleItem(item, modelType)
        );
      } else {
        // Transform single item
        transformedData = this.transformSingleItem(response.data, modelType);
      }

      return {
        ...response,
        data: transformedData,
      };
    } catch (error) {
      console.error('Error transforming response to model:', error);
      return response;
    }
  }

  /**
   * Transform single item to model
   * @param {Object} item - Item to transform
   * @param {string} modelType - Model type
   * @returns {Object} Transformed item
   */
  static transformSingleItem(item, modelType) {
    switch (modelType) {
      case 'purchase':
        return { ...ModelFactory.createPurchase(), ...item };
      case 'sale':
        return { ...ModelFactory.createSale(), ...item };
      case 'vendor':
        return { ...ModelFactory.createVendor(), ...item };
      case 'customer':
        return { ...ModelFactory.createCustomer(), ...item };
      case 'expense':
        return { ...ModelFactory.createExpense(), ...item };
      case 'user':
        return { ...ModelFactory.createUser(), ...item };
      default:
        return item;
    }
  }

  /**
   * Handle paginated response
   * @param {Object} response - Response data
   * @param {string} modelType - Model type for transformation
   * @returns {Object} Processed paginated response
   */
  static handlePaginatedResponse(response, modelType = null) {
    const processedResponse = this.handleSuccess(response);

    if (modelType && processedResponse.data?.content) {
      processedResponse.data.content = processedResponse.data.content.map(
        item => this.transformSingleItem(item, modelType)
      );
    }

    return {
      ...processedResponse,
      pagination: {
        page: processedResponse.data?.page || 0,
        size: processedResponse.data?.size || 10,
        totalElements: processedResponse.data?.totalElements || 0,
        totalPages: processedResponse.data?.totalPages || 0,
        first: processedResponse.data?.first || true,
        last: processedResponse.data?.last || true,
      },
      items: processedResponse.data?.content || [],
    };
  }

  /**
   * Handle file download response
   * @param {Object} response - Response data
   * @param {string} filename - Default filename
   * @returns {Object} Download response
   */
  static handleDownloadResponse(response, filename = 'download') {
    const blob = new Blob([response.data]);
    const url = window.URL.createObjectURL(blob);

    // Extract filename from Content-Disposition header if available
    const contentDisposition = response.headers['content-disposition'];
    let extractedFilename = filename;

    if (contentDisposition) {
      const filenameMatch = contentDisposition.match(/filename="(.+)"/);
      if (filenameMatch) {
        extractedFilename = filenameMatch[1];
      }
    }

    return {
      success: true,
      data: {
        blob,
        url,
        filename: extractedFilename,
        size: blob.size,
        type: blob.type,
      },
      message: 'File downloaded successfully',
    };
  }

  /**
   * Handle upload response
   * @param {Object} response - Response data
   * @returns {Object} Upload response
   */
  static handleUploadResponse(response) {
    const processedResponse = this.handleSuccess(response);

    return {
      ...processedResponse,
      file: {
        id: processedResponse.data?.id,
        name: processedResponse.data?.name,
        url: processedResponse.data?.url,
        size: processedResponse.data?.size,
        type: processedResponse.data?.type,
        uploadedAt: processedResponse.data?.uploadedAt,
      },
    };
  }

  /**
   * Handle summary/dashboard response
   * @param {Object} response - Response data
   * @returns {Object} Dashboard response
   */
  static handleDashboardResponse(response) {
    const processedResponse = this.handleSuccess(response);

    return {
      ...processedResponse,
      summary: processedResponse.data || ModelFactory.createDashboardSummary(),
    };
  }

  /**
   * Handle report response
   * @param {Object} response - Response data
   * @param {string} reportType - Type of report
   * @returns {Object} Report response
   */
  static handleReportResponse(response, reportType = 'general') {
    const processedResponse = this.handleSuccess(response);

    return {
      ...processedResponse,
      report: {
        type: reportType,
        data: processedResponse.data,
        generatedAt: new Date(),
        filters: processedResponse.meta?.filters || {},
      },
    };
  }

  /**
   * Handle authentication response
   * @param {Object} response - Response data
   * @returns {Object} Auth response
   */
  static handleAuthResponse(response) {
    const processedResponse = this.handleSuccess(response);

    return {
      ...processedResponse,
      user: processedResponse.data?.user || null,
      token: processedResponse.data?.token || null,
      refreshToken: processedResponse.data?.refreshToken || null,
      expiresIn: processedResponse.data?.expiresIn || 0,
      permissions: processedResponse.data?.permissions || [],
    };
  }

  /**
   * Handle validation error response
   * @param {Object} error - Error object
   * @returns {Object} Validation error response
   */
  static handleValidationError(error) {
    const errorResponse = this.handleError(error);

    // Transform validation errors to field-specific format
    const fieldErrors = {};

    if (error.data?.errors) {
      error.data.errors.forEach(err => {
        if (err.field) {
          fieldErrors[err.field] = err.message;
        }
      });
    }

    return {
      ...errorResponse,
      fieldErrors,
      isValidationError: true,
    };
  }

  /**
   * Check if response indicates success
   * @param {Object} response - Response to check
   * @returns {boolean} Whether response is successful
   */
  static isSuccess(response) {
    return response && response.success === true;
  }

  /**
   * Check if response indicates error
   * @param {Object} response - Response to check
   * @returns {boolean} Whether response is error
   */
  static isError(response) {
    return response && response.success === false;
  }

  /**
   * Check if error is validation error
   * @param {Object} response - Response to check
   * @returns {boolean} Whether error is validation error
   */
  static isValidationError(response) {
    return (
      this.isError(response) &&
      (response.status === STATUS_CODES.UNPROCESSABLE_ENTITY ||
        response.isValidationError === true)
    );
  }

  /**
   * Check if error is authentication error
   * @param {Object} response - Response to check
   * @returns {boolean} Whether error is authentication error
   */
  static isAuthError(response) {
    return (
      this.isError(response) &&
      (response.status === STATUS_CODES.UNAUTHORIZED ||
        response.status === STATUS_CODES.FORBIDDEN)
    );
  }

  /**
   * Extract error messages for display
   * @param {Object} response - Error response
   * @returns {Array} Array of error messages
   */
  static getErrorMessages(response) {
    if (!this.isError(response)) {
      return [];
    }

    const messages = [];

    if (response.message) {
      messages.push(response.message);
    }

    if (response.errors && Array.isArray(response.errors)) {
      response.errors.forEach(error => {
        if (typeof error === 'string') {
          messages.push(error);
        } else if (error.message) {
          messages.push(error.message);
        }
      });
    }

    return messages.length > 0 ? messages : ['An unexpected error occurred'];
  }

  /**
   * Extract field errors for form validation
   * @param {Object} response - Error response
   * @returns {Object} Field errors object
   */
  static getFieldErrors(response) {
    if (!this.isError(response)) {
      return {};
    }

    return response.fieldErrors || {};
  }
}

export default ResponseHandler;
export { ResponseHandler };
