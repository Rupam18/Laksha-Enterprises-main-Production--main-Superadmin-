export { default as httpClient } from './httpClient';
export { authApiService } from './authApi';
export { profileApiService } from './profileApi';
export * from './api';
export * from './apiUtils';
export * from './apiEndpoints';
export * from './errorHandler';

// Re-export commonly used utilities
export {
  ApiResponseHandler,
  ApiRequestBuilder,
  ApiCache,
  ApiRetry,
  createRequestBuilder,
  createApiCache,
  defaultCache,
  requestBuilder,
} from './apiUtils';

export {
  API_ENDPOINTS,
  buildUrl,
  getEndpointWithId,
  buildQueryString,
  EndpointUtils,
  validateEndpoint,
} from './apiEndpoints';

export {
  ErrorHandler,
  ApiError,
  AuthenticationError,
  AuthorizationError,
  ValidationError,
  NetworkError,
  ServerError,
  ERROR_MESSAGES,
  setupGlobalErrorHandler,
} from './errorHandler';
export * from './apiUtils';
export * from './apiEndpoints';
export * from './errorHandler';
export * from './requestInterceptors';
