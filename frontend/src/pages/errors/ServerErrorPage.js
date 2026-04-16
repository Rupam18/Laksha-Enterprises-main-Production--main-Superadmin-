import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Button } from '../../components/common';

const ServerErrorPage = ({ error = null }) => {
  const navigate = useNavigate();

  const handleRetry = () => {
    window.location.reload();
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col justify-center py-12 sm:px-6 lg:px-8">
      <div className="sm:mx-auto sm:w-full sm:max-w-md">
        <div className="bg-white py-8 px-4 shadow sm:rounded-lg sm:px-10">
          <div className="text-center">
            {/* Server Error Illustration */}
            <div className="mx-auto flex items-center justify-center h-32 w-32 rounded-full bg-red-100 mb-6">
              <svg
                className="h-16 w-16 text-red-600"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                />
              </svg>
            </div>

            {/* Error Message */}
            <h1 className="text-6xl font-bold text-gray-900 mb-4">500</h1>
            <h2 className="text-2xl font-semibold text-gray-700 mb-2">
              Server Error
            </h2>
            <p className="text-gray-600 mb-8">
              We're experiencing some technical difficulties. Our team has been
              notified and is working to resolve the issue.
            </p>

            {/* Error Details (if provided) */}
            {error && (
              <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-md text-left">
                <h3 className="text-sm font-medium text-red-800 mb-2">
                  Error Details:
                </h3>
                <p className="text-sm text-red-700">
                  {error.message || 'An unexpected error occurred'}
                </p>
                {process.env.NODE_ENV === 'development' && error.stack && (
                  <details className="mt-2">
                    <summary className="cursor-pointer text-xs text-red-600">
                      Stack Trace (Development)
                    </summary>
                    <pre className="mt-1 text-xs text-red-600 overflow-auto max-h-32 whitespace-pre-wrap">
                      {error.stack}
                    </pre>
                  </details>
                )}
              </div>
            )}

            {/* Action Buttons */}
            <div className="space-y-4">
              <Button
                onClick={handleRetry}
                variant="primary"
                className="w-full"
              >
                Try Again
              </Button>

              <Button
                onClick={() => navigate(-1)}
                variant="secondary"
                className="w-full"
              >
                Go Back
              </Button>

              <Link to="/" className="block">
                <Button variant="outline" className="w-full">
                  Go to Dashboard
                </Button>
              </Link>
            </div>

            {/* Support Information */}
            <div className="mt-8 pt-6 border-t border-gray-200">
              <p className="text-sm text-gray-500 mb-2">Need help?</p>
              <p className="text-xs text-gray-400">
                If this problem persists, please contact support with the error
                details above.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ServerErrorPage;
