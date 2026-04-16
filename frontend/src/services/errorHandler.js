/**
 * Error handling utilities for API responses and application errors
 */

/**
 * Custom error classes for different types of errors
 */

/**
 * Base API Error class
 */
export class ApiError extends Error {
  constructor(message, code, status, errors = []) {
    super(message);
    this.name = 'ApiError';
    this.code = code;
    this.status = status;
    this.errors = errors;
    this.timestamp = new Date().toISOString();
  }

  /**
   * Check if error is a client error (4xx)
   * @returns {boolean} True if client error
   */
  isClientError() {
    return this.status >= 400 && this.status < 500;
  }

  /**
   * Check if error is a server error (5xx)
   * @returns {boolean} True if server error
   */
  isServerError() {
    return this.status >= 500;
  }

  /**
   * Check if error is a network error
   * @returns {boolean} True if network error
   */
  isNetworkError() {
    return this.code === 'NETWORK_ERROR';
  }

  /**
   * Get user-friendly error message
   * @returns {string} User-friendly message
   */
  getUserMessage() {
    return (
      ERROR_MESSAGES[this.code] ||
      this.message ||
      'An unexpected error occurred'
    );
  }
}

/**
 * Authentication Error class
 */
export class AuthenticationError extends ApiError {
  constructor(message = 'Authentication failed', code = 'AUTH_ERROR') {
    super(message, code, 401);
    this.name = 'AuthenticationError';
  }
}

/**
 * Authorization Error class
 */
export class AuthorizationError extends ApiError {
  constructor(message = 'Access denied', code = 'ACCESS_DENIED') {
    super(message, code, 403);
    this.name = 'AuthorizationError';
  }
}

/**
 * Validation Error class
 */
export class ValidationError extends ApiError {
  constructor(
    message = 'Validation failed',
    errors = [],
    code = 'VALIDATION_ERROR'
  ) {
    super(message, code, 400, errors);
    this.name = 'ValidationError';
  }

  /**
   * Get field-specific errors
   * @returns {Object} Field errors object
   */
  getFieldErrors() {
    const fieldErrors = {};
    this.errors.forEach(error => {
      if (error.field) {
        fieldErrors[error.field] = error.message;
      }
    });
    return fieldErrors;
  }
}

/**
 * Network Error class
 */
export class NetworkError extends ApiError {
  constructor(message = 'Network connection failed', code = 'NETWORK_ERROR') {
    super(message, code, 0);
    this.name = 'NetworkError';
  }
}

/**
 * Server Error class
 */
export class ServerError extends ApiError {
  constructor(
    message = 'Internal server error',
    code = 'SERVER_ERROR',
    status = 500
  ) {
    super(message, code, status);
    this.name = 'ServerError';
  }
}

/**
 * User-friendly error messages
 */
export const ERROR_MESSAGES = {
  // Network errors
  NETWORK_ERROR: 'Please check your internet connection and try again.',
  TIMEOUT_ERROR: 'The request took too long to complete. Please try again.',

  // Authentication errors
  AUTH_ERROR: 'Please log in to continue.',
  INVALID_CREDENTIALS: 'Invalid email or password. Please try again.',
  TOKEN_EXPIRED: 'Your session has expired. Please log in again.',
  ACCOUNT_LOCKED: 'Your account has been locked. Please contact support.',
  EMAIL_ALREADY_REGISTERED:
    'This email is already registered. Please use a different email or try logging in.',
  EMAIL_NOT_VERIFIED: 'Please verify your email address before proceeding.',
  INVALID_OTP: 'Invalid OTP code. Please check and try again.',
  OTP_EXPIRED: 'OTP code has expired. Please request a new one.',

  // Authorization errors
  ACCESS_DENIED: 'You do not have permission to perform this action.',
  INSUFFICIENT_PERMISSIONS:
    'You need additional permissions to access this resource.',

  // Validation errors
  VALIDATION_ERROR: 'Please check your input and try again.',
  REQUIRED_FIELD: 'This field is required.',
  INVALID_FORMAT: 'Please enter a valid value.',
  DUPLICATE_ENTRY: 'This entry already exists.',

  // Business logic errors
  VENDOR_NOT_FOUND: 'Vendor not found. Please check the vendor ID.',
  CUSTOMER_NOT_FOUND: 'Customer not found. Please check the customer ID.',
  PURCHASE_NOT_FOUND: 'Purchase record not found.',
  SALE_NOT_FOUND: 'Sales record not found.',
  EXPENSE_NOT_FOUND: 'Expense record not found.',

  // Server errors
  SERVER_ERROR: 'Something went wrong on our end. Please try again later.',
  SERVICE_UNAVAILABLE:
    'Service is temporarily unavailable. Please try again later.',
  DATABASE_ERROR: 'Database error occurred. Please try again later.',

  // File errors
  FILE_TOO_LARGE: 'File size is too large. Please choose a smaller file.',
  INVALID_FILE_TYPE:
    'Invalid file type. Please choose a supported file format.',
  UPLOAD_FAILED: 'File upload failed. Please try again.',

  // Rate limiting
  RATE_LIMIT_EXCEEDED: 'Too many requests. Please wait a moment and try again.',

  // Default
  UNKNOWN_ERROR: 'An unexpected error occurred. Please try again.',
};

/**
 * Error Handler utility class
 */
export class ErrorHandler {
  /**
   * Create appropriate error instance from API response
   * @param {Object} error - Error object from API
   * @returns {ApiError} Appropriate error instance
   */
  static createError(error) {
    const { message, code, status, errors } = error;

    // Network errors
    if (code === 'NETWORK_ERROR' || !status) {
      return new NetworkError(message, code);
    }

    // Authentication errors
    if (status === 401) {
      return new AuthenticationError(message, code);
    }

    // Authorization errors
    if (status === 403) {
      return new AuthorizationError(message, code);
    }

    // Validation errors
    if (status === 400 && code === 'VALIDATION_ERROR') {
      return new ValidationError(message, errors, code);
    }

    // Server errors
    if (status >= 500) {
      return new ServerError(message, code, status);
    }

    // Generic API error
    return new ApiError(message, code, status, errors);
  }

  /**
   * Handle error and return user-friendly message
   * @param {Error} error - Error instance
   * @returns {Object} Error handling result
   */
  static handleError(error) {
    let apiError;

    if (error instanceof ApiError) {
      apiError = error;
    } else {
      // Convert generic error to ApiError
      apiError = new ApiError(
        error.message || 'Unknown error',
        'UNKNOWN_ERROR',
        0
      );
    }

    return {
      error: apiError,
      message: apiError.getUserMessage(),
      shouldRetry: this.shouldRetry(apiError),
      shouldLogout: this.shouldLogout(apiError),
      shouldShowNotification: this.shouldShowNotification(apiError),
    };
  }

  /**
   * Determine if request should be retried
   * @param {ApiError} error - API error
   * @returns {boolean} True if should retry
   */
  static shouldRetry(error) {
    // Retry on network errors and server errors (except 501, 505)
    if (error.isNetworkError()) return true;
    if (error.isServerError() && ![501, 505].includes(error.status))
      return true;
    // Retry on rate limiting
    if (error.status === 429) return true;

    return false;
  }

  /**
   * Determine if user should be logged out
   * @param {ApiError} error - API error
   * @returns {boolean} True if should logout
   */
  static shouldLogout(error) {
    return (
      error instanceof AuthenticationError ||
      error.code === 'TOKEN_EXPIRED' ||
      error.status === 401
    );
  }

  /**
   * Determine if error notification should be shown
   * @param {ApiError} error - API error
   * @returns {boolean} True if should show notification
   */
  static shouldShowNotification(error) {
    // Don't show notifications for validation errors (handled by forms)
    if (error instanceof ValidationError) return false;
    // Don't show notifications for authentication errors (handled by auth flow)
    if (error instanceof AuthenticationError) return false;

    return true;
  }

  /**
   * Log error for debugging
   * @param {Error} error - Error to log
   * @param {Object} context - Additional context
   */
  static logError(error, context = {}) {
    if (process.env.NODE_ENV === 'development') {
      console.group('🚨 Error Details');
      console.error('Error:', error);
      console.log('Context:', context);
      console.log('Stack:', error.stack);
      console.groupEnd();
    }

    // In production, you might want to send errors to a logging service
    if (process.env.NODE_ENV === 'production') {
      // Example: Send to error tracking service
      // errorTrackingService.captureError(error, context);
    }
  }

  /**
   * Get error details for display
   * @param {Error} error - Error instance
   * @returns {Object} Error details
   */
  static getErrorDetails(error) {
    if (error instanceof ApiError) {
      return {
        title: this.getErrorTitle(error),
        message: error.getUserMessage(),
        code: error.code,
        status: error.status,
        timestamp: error.timestamp,
        errors: error.errors,
        canRetry: this.shouldRetry(error),
      };
    }

    return {
      title: 'Error',
      message: error.message || 'An unexpected error occurred',
      code: 'UNKNOWN_ERROR',
      status: 0,
      timestamp: new Date().toISOString(),
      errors: [],
      canRetry: false,
    };
  }

  /**
   * Get appropriate error title
   * @param {ApiError} error - API error
   * @returns {string} Error title
   */
  static getErrorTitle(error) {
    if (error instanceof NetworkError) return 'Connection Error';
    if (error instanceof AuthenticationError) return 'Authentication Error';
    if (error instanceof AuthorizationError) return 'Access Denied';
    if (error instanceof ValidationError) return 'Validation Error';
    if (error instanceof ServerError) return 'Server Error';

    return 'Error';
  }
}

/**
 * Global error handler for unhandled promise rejections
 */
export const setupGlobalErrorHandler = () => {
  // Handle unhandled promise rejections
  window.addEventListener('unhandledrejection', event => {
    console.error('Unhandled promise rejection:', event.reason);
    ErrorHandler.logError(event.reason, { type: 'unhandledrejection' });

    // Prevent the default browser behavior
    event.preventDefault();
  });

  // Handle general errors
  window.addEventListener('error', event => {
    console.error('Global error:', event.error);
    ErrorHandler.logError(event.error, {
      type: 'global',
      filename: event.filename,
      lineno: event.lineno,
      colno: event.colno,
    });
  });
};

export default ErrorHandler;
