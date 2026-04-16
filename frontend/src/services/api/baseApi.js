/**
 * Base API service class that other API services can extend
 * Provides common functionality for all API services
 */

import httpClient from '../httpClient';
import { ApiResponseHandler, ApiRequestBuilder } from '../apiUtils';
import { ErrorHandler } from '../errorHandler';

/**
 * Base API service class
 */
export class BaseApiService {
  constructor(baseEndpoint) {
    this.baseEndpoint = baseEndpoint;
    this.httpClient = httpClient;
  }

  /**
   * Get all records with optional filtering and pagination
   * @param {Object} filters - Filter parameters
   * @returns {Promise<Object>} API response with data and pagination
   */
  async getAll(filters = {}) {
    try {
      const requestBuilder = new ApiRequestBuilder();

      // Add common parameters
      if (filters.page !== undefined)
        requestBuilder.addParam('page', filters.page);
      if (filters.size !== undefined)
        requestBuilder.addParam('size', filters.size);
      if (filters.sortBy)
        requestBuilder.addSort(filters.sortBy, filters.sortDirection || 'asc');
      if (filters.search) requestBuilder.addSearch(filters.search);
      if (filters.startDate && filters.endDate) {
        requestBuilder.addDateRange(
          new Date(filters.startDate),
          new Date(filters.endDate)
        );
      }

      // Add entity-specific filters
      Object.entries(filters).forEach(([key, value]) => {
        if (
          ![
            'page',
            'size',
            'sortBy',
            'sortDirection',
            'search',
            'startDate',
            'endDate',
          ].includes(key)
        ) {
          requestBuilder.addParam(key, value);
        }
      });

      const config = requestBuilder.build();
      const response = await this.httpClient.get(this.baseEndpoint, config);

      return ApiResponseHandler.handlePaginatedResponse(response);
    } catch (error) {
      const handledError = ErrorHandler.handleError(error);
      throw handledError.error;
    }
  }

  /**
   * Get record by ID
   * @param {string} id - Record ID
   * @returns {Promise<Object>} API response with record data
   */
  async getById(id) {
    try {
      const response = await this.httpClient.get(`${this.baseEndpoint}/${id}`);
      return ApiResponseHandler.handleSuccess(response);
    } catch (error) {
      const handledError = ErrorHandler.handleError(error);
      throw handledError.error;
    }
  }

  /**
   * Create new record
   * @param {Object} data - Record data
   * @returns {Promise<Object>} API response with created record
   */
  async create(data) {
    try {
      const response = await this.httpClient.post(this.baseEndpoint, data);
      return ApiResponseHandler.handleSuccess(response);
    } catch (error) {
      const handledError = ErrorHandler.handleError(error);
      throw handledError.error;
    }
  }

  /**
   * Update existing record
   * @param {string} id - Record ID
   * @param {Object} data - Updated record data
   * @returns {Promise<Object>} API response with updated record
   */
  async update(id, data) {
    try {
      const response = await this.httpClient.put(
        `${this.baseEndpoint}/${id}`,
        data
      );
      return ApiResponseHandler.handleSuccess(response);
    } catch (error) {
      const handledError = ErrorHandler.handleError(error);
      throw handledError.error;
    }
  }

  /**
   * Partially update existing record
   * @param {string} id - Record ID
   * @param {Object} data - Partial record data
   * @returns {Promise<Object>} API response with updated record
   */
  async patch(id, data) {
    try {
      const response = await this.httpClient.patch(
        `${this.baseEndpoint}/${id}`,
        data
      );
      return ApiResponseHandler.handleSuccess(response);
    } catch (error) {
      const handledError = ErrorHandler.handleError(error);
      throw handledError.error;
    }
  }

  /**
   * Delete record by ID
   * @param {string} id - Record ID
   * @returns {Promise<Object>} API response confirming deletion
   */
  async delete(id) {
    try {
      const response = await this.httpClient.delete(
        `${this.baseEndpoint}/${id}`
      );
      return ApiResponseHandler.handleSuccess(response);
    } catch (error) {
      const handledError = ErrorHandler.handleError(error);
      throw handledError.error;
    }
  }

  /**
   * Search records
   * @param {string} query - Search query
   * @param {Object} options - Search options
   * @returns {Promise<Object>} API response with search results
   */
  async search(query, options = {}) {
    try {
      const requestBuilder = new ApiRequestBuilder()
        .addSearch(query)
        .addPagination(options.page, options.size);

      if (options.filters) {
        requestBuilder.addParams(options.filters);
      }

      const config = requestBuilder.build();
      const response = await this.httpClient.get(
        `${this.baseEndpoint}/search`,
        config
      );

      return ApiResponseHandler.handlePaginatedResponse(response);
    } catch (error) {
      const handledError = ErrorHandler.handleError(error);
      throw handledError.error;
    }
  }

  /**
   * Upload file for record
   * @param {string} id - Record ID
   * @param {File} file - File to upload
   * @param {Function} onProgress - Progress callback
   * @returns {Promise<Object>} API response with file info
   */
  async uploadFile(id, file, onProgress = null) {
    try {
      const formData = new FormData();
      formData.append('file', file);

      const response = await this.httpClient.uploadFile(
        `${this.baseEndpoint}/${id}/upload`,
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
   * Get summary/statistics for the entity
   * @param {Object} filters - Filter parameters
   * @returns {Promise<Object>} API response with summary data
   */
  async getSummary(filters = {}) {
    try {
      const requestBuilder = new ApiRequestBuilder();

      if (filters.startDate && filters.endDate) {
        requestBuilder.addDateRange(
          new Date(filters.startDate),
          new Date(filters.endDate)
        );
      }

      Object.entries(filters).forEach(([key, value]) => {
        if (!['startDate', 'endDate'].includes(key)) {
          requestBuilder.addParam(key, value);
        }
      });

      const config = requestBuilder.build();
      const response = await this.httpClient.get(
        `${this.baseEndpoint}/summary`,
        config
      );

      return ApiResponseHandler.handleSuccess(response);
    } catch (error) {
      const handledError = ErrorHandler.handleError(error);
      throw handledError.error;
    }
  }

  /**
   * Export data to specified format
   * @param {string} format - Export format (excel, pdf, csv)
   * @param {Object} filters - Filter parameters
   * @returns {Promise<Blob>} File blob
   */
  async export(format = 'excel', filters = {}) {
    try {
      const requestBuilder = new ApiRequestBuilder();
      requestBuilder.addParam('format', format);

      Object.entries(filters).forEach(([key, value]) => {
        requestBuilder.addParam(key, value);
      });
      const filename = `${this.baseEndpoint.replace('/', '')}_export_${new Date().toISOString().split('T')[0]}.${format}`;

      return await this.httpClient.downloadFile(
        `${this.baseEndpoint}/export`,
        filename
      );
    } catch (error) {
      const handledError = ErrorHandler.handleError(error);
      throw handledError.error;
    }
  }
}

export default BaseApiService;
