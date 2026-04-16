/**
 * Test file for HTTP client functionality
 */

import httpClient from '../httpClient';
import { ApiResponseHandler, ApiRequestBuilder } from '../apiUtils';
import { ErrorHandler, ApiError } from '../errorHandler';
import { API_ENDPOINTS } from '../apiEndpoints';

// Mock axios
jest.mock('axios', () => ({
  create: jest.fn(() => ({
    interceptors: {
      request: { use: jest.fn() },
      response: { use: jest.fn() },
    },
    get: jest.fn(),
    post: jest.fn(),
    put: jest.fn(),
    patch: jest.fn(),
    delete: jest.fn(),
  })),
  post: jest.fn(),
}));

describe('HTTP Client', () => {
  beforeEach(() => {
    // Clear localStorage
    localStorage.clear();
    jest.clearAllMocks();
  });

  describe('Token Management', () => {
    test('should get auth token from localStorage', () => {
      const token = 'test-token';
      localStorage.setItem('auth_token', token);

      expect(httpClient.getAuthToken()).toBe(token);
    });

    test('should set auth token in localStorage', () => {
      const token = 'test-token';
      httpClient.setAuthToken(token);

      expect(localStorage.getItem('auth_token')).toBe(token);
    });

    test('should clear all auth tokens', () => {
      localStorage.setItem('auth_token', 'token');
      localStorage.setItem('refresh_token', 'refresh');
      localStorage.setItem('user_data', 'user');

      httpClient.clearAuthTokens();

      expect(localStorage.getItem('auth_token')).toBeNull();
      expect(localStorage.getItem('refresh_token')).toBeNull();
      expect(localStorage.getItem('user_data')).toBeNull();
    });
  });

  describe('Error Formatting', () => {
    test('should format API error correctly', () => {
      const axiosError = {
        response: {
          status: 400,
          data: {
            message: 'Validation failed',
            code: 'VALIDATION_ERROR',
            errors: [{ field: 'name', message: 'Name is required' }],
          },
        },
        message: 'Request failed',
      };

      const formattedError = httpClient.formatApiError(axiosError);

      expect(formattedError).toMatchObject({
        message: 'Validation failed',
        code: 'VALIDATION_ERROR',
        status: 400,
        errors: [{ field: 'name', message: 'Name is required' }],
      });
      expect(formattedError.timestamp).toBeDefined();
    });

    test('should handle error without response', () => {
      const axiosError = {
        message: 'Network Error',
      };

      const formattedError = httpClient.formatApiError(axiosError);

      expect(formattedError).toMatchObject({
        message: 'Network Error',
        code: 'HTTP_undefined',
        status: undefined,
        errors: [],
      });
    });
  });

  describe('HTTP Methods', () => {
    test('should have all required HTTP methods', () => {
      expect(typeof httpClient.get).toBe('function');
      expect(typeof httpClient.post).toBe('function');
      expect(typeof httpClient.put).toBe('function');
      expect(typeof httpClient.patch).toBe('function');
      expect(typeof httpClient.delete).toBe('function');
      expect(typeof httpClient.uploadFile).toBe('function');
      expect(typeof httpClient.downloadFile).toBe('function');
    });
  });
});

describe('API Response Handler', () => {
  test('should handle successful response', () => {
    const response = { data: { id: 1, name: 'Test' }, message: 'Success' };
    const handled = ApiResponseHandler.handleSuccess(response);

    expect(handled).toMatchObject({
      success: true,
      data: { id: 1, name: 'Test' },
      message: 'Success',
    });
    expect(handled.timestamp).toBeDefined();
  });

  test('should handle error response', () => {
    const error = {
      message: 'Error occurred',
      code: 'TEST_ERROR',
      status: 400,
      errors: ['Field error'],
    };
    const handled = ApiResponseHandler.handleError(error);

    expect(handled).toMatchObject({
      success: false,
      message: 'Error occurred',
      code: 'TEST_ERROR',
      status: 400,
      errors: ['Field error'],
    });
  });

  test('should handle paginated response', () => {
    const response = {
      content: [{ id: 1 }, { id: 2 }],
      page: 0,
      size: 10,
      totalElements: 2,
      totalPages: 1,
      first: true,
      last: true,
    };
    const handled = ApiResponseHandler.handlePaginatedResponse(response);

    expect(handled.success).toBe(true);
    expect(handled.data).toEqual([{ id: 1 }, { id: 2 }]);
    expect(handled.pagination).toMatchObject({
      page: 0,
      size: 10,
      totalElements: 2,
      totalPages: 1,
      first: true,
      last: true,
    });
  });

  test('should extract data from successful response', () => {
    const response = { success: true, data: { id: 1 } };
    const data = ApiResponseHandler.extractData(response);

    expect(data).toEqual({ id: 1 });
  });

  test('should throw error when extracting data from failed response', () => {
    const response = { success: false, message: 'Failed' };

    expect(() => ApiResponseHandler.extractData(response)).toThrow('Failed');
  });
});

describe('API Request Builder', () => {
  test('should build request with parameters', () => {
    const builder = new ApiRequestBuilder();
    const config = builder
      .addParam('name', 'test')
      .addParam('active', true)
      .addParam('empty', '')
      .build();

    expect(config.params).toEqual({
      name: 'test',
      active: true,
    });
    expect(config.params.empty).toBeUndefined();
  });

  test('should build request with headers', () => {
    const builder = new ApiRequestBuilder();
    const config = builder
      .addHeader('Content-Type', 'application/json')
      .addHeaders({ 'X-Custom': 'value' })
      .build();

    expect(config.headers).toEqual({
      'Content-Type': 'application/json',
      'X-Custom': 'value',
    });
  });

  test('should build request with pagination', () => {
    const builder = new ApiRequestBuilder();
    const config = builder.addPagination(1, 20).build();

    expect(config.params).toEqual({
      page: 1,
      size: 20,
    });
  });

  test('should build request with sorting', () => {
    const builder = new ApiRequestBuilder();
    const config = builder.addSort('name', 'desc').build();

    expect(config.params).toEqual({
      sort: 'name,desc',
    });
  });

  test('should build request with date range', () => {
    const startDate = new Date('2023-01-01');
    const endDate = new Date('2023-12-31');
    const builder = new ApiRequestBuilder();
    const config = builder.addDateRange(startDate, endDate).build();

    expect(config.params).toEqual({
      startDate: '2023-01-01',
      endDate: '2023-12-31',
    });
  });

  test('should reset builder', () => {
    const builder = new ApiRequestBuilder();
    builder.addParam('test', 'value').addHeader('test', 'header');

    const configBefore = builder.build();
    expect(Object.keys(configBefore)).toHaveLength(2);

    builder.reset();
    const configAfter = builder.build();
    expect(Object.keys(configAfter)).toHaveLength(0);
  });
});

describe('Error Handler', () => {
  test('should create appropriate error types', () => {
    const networkError = ErrorHandler.createError({ code: 'NETWORK_ERROR' });
    expect(networkError.name).toBe('NetworkError');

    const authError = ErrorHandler.createError({ status: 401 });
    expect(authError.name).toBe('AuthenticationError');

    const validationError = ErrorHandler.createError({
      status: 400,
      code: 'VALIDATION_ERROR',
      errors: [{ field: 'name', message: 'Required' }],
    });
    expect(validationError.name).toBe('ValidationError');

    const serverError = ErrorHandler.createError({ status: 500 });
    expect(serverError.name).toBe('ServerError');
  });

  test('should handle errors correctly', () => {
    const apiError = new ApiError('Test error', 'TEST_ERROR', 400);
    const result = ErrorHandler.handleError(apiError);

    expect(result.error).toBe(apiError);
    expect(result.message).toBeDefined();
    expect(typeof result.shouldRetry).toBe('boolean');
    expect(typeof result.shouldLogout).toBe('boolean');
    expect(typeof result.shouldShowNotification).toBe('boolean');
  });

  test('should determine retry logic correctly', () => {
    const networkError = ErrorHandler.createError({ code: 'NETWORK_ERROR' });
    expect(ErrorHandler.shouldRetry(networkError)).toBe(true);

    const serverError = ErrorHandler.createError({ status: 500 });
    expect(ErrorHandler.shouldRetry(serverError)).toBe(true);

    const clientError = ErrorHandler.createError({ status: 400 });
    expect(ErrorHandler.shouldRetry(clientError)).toBe(false);

    const rateLimitError = ErrorHandler.createError({ status: 429 });
    expect(ErrorHandler.shouldRetry(rateLimitError)).toBe(true);
  });

  test('should get error details', () => {
    const apiError = new ApiError('Test error', 'TEST_ERROR', 400);
    const details = ErrorHandler.getErrorDetails(apiError);

    expect(details).toMatchObject({
      title: 'Error',
      message: expect.any(String),
      code: 'TEST_ERROR',
      status: 400,
      errors: [],
      canRetry: false,
    });
    expect(details.timestamp).toBeDefined();
  });
});

describe('API Endpoints', () => {
  test('should have all required endpoint categories', () => {
    expect(API_ENDPOINTS.AUTH).toBeDefined();
    expect(API_ENDPOINTS.USERS).toBeDefined();
    expect(API_ENDPOINTS.VENDORS).toBeDefined();
    expect(API_ENDPOINTS.CUSTOMERS).toBeDefined();
    expect(API_ENDPOINTS.PURCHASES).toBeDefined();
    expect(API_ENDPOINTS.SALES).toBeDefined();
    expect(API_ENDPOINTS.EXPENSES).toBeDefined();
    expect(API_ENDPOINTS.REPORTS).toBeDefined();
    expect(API_ENDPOINTS.FILES).toBeDefined();
  });

  test('should generate correct endpoint URLs', () => {
    expect(API_ENDPOINTS.VENDORS.BY_ID('123')).toBe('/vendors/123');
    expect(API_ENDPOINTS.CUSTOMERS.PAYMENTS('456')).toBe(
      '/customers/456/payments'
    );
    expect(API_ENDPOINTS.PURCHASES.BY_VENDOR('789')).toBe(
      '/purchases/vendor/789'
    );
  });
});
