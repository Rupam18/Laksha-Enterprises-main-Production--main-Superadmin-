import { useCallback } from 'react';
import { useToast } from '../contexts/ToastContext';
import { useNavigate } from 'react-router-dom';

const useErrorHandler = () => {
  const { showError, showWarning } = useToast();
  const navigate = useNavigate();

  const handleError = useCallback(
    (error, context = '') => {
      console.error(`Error in ${context}:`, error);

      // Handle different types of errors
      if (error.response) {
        // HTTP error response
        const { status, data } = error.response;

        switch (status) {
          case 400:
            showError(
              data.message || 'Invalid request. Please check your input.'
            );
            break;
          case 401:
            showError('Your session has expired. Please log in again.');
            // Redirect to login after a short delay
            setTimeout(() => {
              navigate('/login');
            }, 2000);
            break;
          case 403:
            showError('You do not have permission to perform this action.');
            break;
          case 404:
            showError('The requested resource was not found.');
            break;
          case 409:
            showWarning(
              data.message ||
                'A conflict occurred. Please refresh and try again.'
            );
            break;
          case 422:
            // Validation errors
            if (data.errors && Array.isArray(data.errors)) {
              data.errors.forEach(err => showError(err.message || err));
            } else {
              showError(
                data.message || 'Validation failed. Please check your input.'
              );
            }
            break;
          case 429:
            showWarning(
              'Too many requests. Please wait a moment and try again.'
            );
            break;
          case 500:
            showError('Server error. Please try again later.');
            break;
          case 502:
          case 503:
          case 504:
            showError(
              'Service temporarily unavailable. Please try again later.'
            );
            break;
          default:
            showError(
              data.message || `An error occurred (${status}). Please try again.`
            );
        }
      } else if (error.request) {
        // Network error
        showError('Network error. Please check your connection and try again.');
      } else if (error.code === 'ECONNABORTED') {
        // Timeout error
        showError('Request timed out. Please try again.');
      } else {
        // Other errors
        showError(
          error.message || 'An unexpected error occurred. Please try again.'
        );
      }
    },
    [showError, showWarning, navigate]
  );

  const handleAsyncError = useCallback(
    async (asyncFunction, context = '', options = {}) => {
      const {
        showLoading = false,
        successMessage = '',
        onSuccess = null,
        onError = null,
      } = options;

      try {
        if (showLoading) {
          // You could integrate with a loading context here
        }

        const result = await asyncFunction();

        if (successMessage) {
          // You could show success toast here if needed
        }

        if (onSuccess) {
          onSuccess(result);
        }

        return result;
      } catch (error) {
        handleError(error, context);

        if (onError) {
          onError(error);
        }

        throw error; // Re-throw so calling code can handle if needed
      }
    },
    [handleError]
  );

  const validateAndHandle = useCallback(
    (validationFn, errorMessage = 'Validation failed') => {
      try {
        return validationFn();
      } catch (error) {
        showError(errorMessage);
        return false;
      }
    },
    [showError]
  );

  return {
    handleError,
    handleAsyncError,
    validateAndHandle,
  };
};

export default useErrorHandler;
