import React, { useState } from 'react';
import { useToast } from '../../contexts/ToastContext';
import { useLoading } from '../../contexts/LoadingContext';
import useErrorHandler from '../../hooks/useErrorHandler';
import { Button, LoadingSpinner } from '../common';

/**
 * Demo component to showcase error handling and feedback systems
 * This component demonstrates:
 * - Toast notifications (success, error, warning, info)
 * - Loading states (global and component-level)
 * - Error handling with custom error handler
 * - Different loading spinner variants
 */
const ErrorHandlingDemo = () => {
  const { showSuccess, showError, showWarning, showInfo } = useToast();
  const { setLoading, isLoading, withLoading } = useLoading();
  const { handleAsyncError } = useErrorHandler();
  const [componentLoading, setComponentLoading] = useState(false);

  // Demo functions for different toast types
  const showSuccessToast = () => {
    showSuccess('Operation completed successfully!');
  };

  const showErrorToast = () => {
    showError('Something went wrong. Please try again.');
  };

  const showWarningToast = () => {
    showWarning('This action requires your attention.');
  };

  const showInfoToast = () => {
    showInfo('Here is some helpful information.');
  };

  // Demo function for global loading
  const simulateGlobalLoading = async () => {
    await withLoading(
      'demo-global',
      async () => {
        await new Promise(resolve => setTimeout(resolve, 3000));
        showSuccess('Global loading completed!');
      },
      'Processing global operation...'
    );
  };

  // Demo function for component loading
  const simulateComponentLoading = async () => {
    setComponentLoading(true);
    try {
      await new Promise(resolve => setTimeout(resolve, 2000));
      showSuccess('Component loading completed!');
    } finally {
      setComponentLoading(false);
    }
  };

  // Demo function for error handling
  const simulateApiError = async () => {
    const mockApiCall = async () => {
      // Simulate different types of errors
      const errorTypes = [
        { status: 400, message: 'Bad Request - Invalid data provided' },
        { status: 401, message: 'Unauthorized - Please log in again' },
        { status: 404, message: 'Not Found - Resource does not exist' },
        { status: 500, message: 'Internal Server Error' },
      ];

      const randomError =
        errorTypes[Math.floor(Math.random() * errorTypes.length)];
      const error = new Error(randomError.message);
      error.response = {
        status: randomError.status,
        data: { message: randomError.message },
      };
      throw error;
    };

    await handleAsyncError(mockApiCall, 'API Demo', {
      onError: () => {
        console.log('Custom error handling completed');
      },
    });
  };

  // Demo function for network error
  const simulateNetworkError = async () => {
    const mockNetworkCall = async () => {
      const error = new Error('Network Error');
      error.code = 'ECONNABORTED';
      throw error;
    };

    await handleAsyncError(mockNetworkCall, 'Network Demo');
  };

  return (
    <div className="max-w-4xl mx-auto p-6 space-y-8">
      <div className="text-center">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">
          Error Handling & Feedback Demo
        </h1>
        <p className="text-gray-600">
          Demonstration of toast notifications, loading states, and error
          handling
        </p>
      </div>

      {/* Toast Notifications Section */}
      <div className="bg-white rounded-lg shadow p-6">
        <h2 className="text-xl font-semibold text-gray-900 mb-4">
          Toast Notifications
        </h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <Button onClick={showSuccessToast} variant="success">
            Success Toast
          </Button>
          <Button onClick={showErrorToast} variant="danger">
            Error Toast
          </Button>
          <Button onClick={showWarningToast} variant="warning">
            Warning Toast
          </Button>
          <Button onClick={showInfoToast} variant="primary">
            Info Toast
          </Button>
        </div>
      </div>

      {/* Loading States Section */}
      <div className="bg-white rounded-lg shadow p-6">
        <h2 className="text-xl font-semibold text-gray-900 mb-4">
          Loading States
        </h2>
        <div className="space-y-4">
          <div className="flex flex-wrap gap-4">
            <Button
              onClick={simulateGlobalLoading}
              loading={isLoading('demo-global')}
              variant="primary"
            >
              Global Loading (3s)
            </Button>
            <Button
              onClick={simulateComponentLoading}
              loading={componentLoading}
              variant="secondary"
            >
              Component Loading (2s)
            </Button>
          </div>

          {/* Loading Spinner Examples */}
          <div className="mt-6">
            <h3 className="text-lg font-medium text-gray-900 mb-3">
              Loading Spinner Variants
            </h3>
            <div className="grid grid-cols-2 md:grid-cols-5 gap-6 items-center">
              <div className="text-center">
                <LoadingSpinner size="xs" />
                <p className="text-xs text-gray-500 mt-2">Extra Small</p>
              </div>
              <div className="text-center">
                <LoadingSpinner size="sm" />
                <p className="text-xs text-gray-500 mt-2">Small</p>
              </div>
              <div className="text-center">
                <LoadingSpinner size="md" />
                <p className="text-xs text-gray-500 mt-2">Medium</p>
              </div>
              <div className="text-center">
                <LoadingSpinner size="lg" />
                <p className="text-xs text-gray-500 mt-2">Large</p>
              </div>
              <div className="text-center">
                <LoadingSpinner size="xl" />
                <p className="text-xs text-gray-500 mt-2">Extra Large</p>
              </div>
            </div>
          </div>

          {/* Loading with Text */}
          <div className="mt-6">
            <h3 className="text-lg font-medium text-gray-900 mb-3">
              Loading with Text
            </h3>
            <div className="flex justify-center">
              <LoadingSpinner size="md" text="Processing your request..." />
            </div>
          </div>
        </div>
      </div>

      {/* Error Handling Section */}
      <div className="bg-white rounded-lg shadow p-6">
        <h2 className="text-xl font-semibold text-gray-900 mb-4">
          Error Handling
        </h2>
        <div className="space-y-4">
          <div className="flex flex-wrap gap-4">
            <Button onClick={simulateApiError} variant="danger">
              Simulate API Error
            </Button>
            <Button onClick={simulateNetworkError} variant="warning">
              Simulate Network Error
            </Button>
          </div>
          <div className="text-sm text-gray-600">
            <p>
              • API errors will show appropriate messages based on status codes
            </p>
            <p>• Network errors will show connection-related messages</p>
            <p>• All errors are logged to console in development mode</p>
          </div>
        </div>
      </div>

      {/* Error Boundary Test */}
      <div className="bg-white rounded-lg shadow p-6">
        <h2 className="text-xl font-semibold text-gray-900 mb-4">
          Error Boundary
        </h2>
        <div className="space-y-4">
          <p className="text-gray-600">
            Error boundaries catch JavaScript errors anywhere in the component
            tree and display a fallback UI instead of crashing the entire
            application.
          </p>
          <div className="bg-yellow-50 border border-yellow-200 rounded-md p-4">
            <p className="text-yellow-800 text-sm">
              <strong>Note:</strong> Error boundaries only catch errors in
              production builds. In development, you'll see the error overlay
              instead.
            </p>
          </div>
        </div>
      </div>

      {/* System Status */}
      <div className="bg-white rounded-lg shadow p-6">
        <h2 className="text-xl font-semibold text-gray-900 mb-4">
          System Status
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="flex items-center p-3 bg-green-50 rounded-lg">
            <div className="w-3 h-3 bg-green-500 rounded-full mr-3"></div>
            <span className="text-green-800 font-medium">
              Error Handling: Active
            </span>
          </div>
          <div className="flex items-center p-3 bg-green-50 rounded-lg">
            <div className="w-3 h-3 bg-green-500 rounded-full mr-3"></div>
            <span className="text-green-800 font-medium">
              Toast System: Active
            </span>
          </div>
          <div className="flex items-center p-3 bg-green-50 rounded-lg">
            <div className="w-3 h-3 bg-green-500 rounded-full mr-3"></div>
            <span className="text-green-800 font-medium">
              Loading States: Active
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ErrorHandlingDemo;
