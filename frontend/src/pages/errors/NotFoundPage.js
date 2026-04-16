import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Button } from '../../components/common';

const NotFoundPage = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col justify-center py-12 sm:px-6 lg:px-8">
      <div className="sm:mx-auto sm:w-full sm:max-w-md">
        <div className="bg-white py-8 px-4 shadow sm:rounded-lg sm:px-10">
          <div className="text-center">
            {/* 404 Illustration */}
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
                  d="M9.172 16.172a4 4 0 015.656 0M9 12h6m-6-4h6m2 5.291A7.962 7.962 0 0112 15c-2.34 0-4.47-.881-6.08-2.33"
                />
              </svg>
            </div>

            {/* Error Message */}
            <h1 className="text-6xl font-bold text-gray-900 mb-4">404</h1>
            <h2 className="text-2xl font-semibold text-gray-700 mb-2">
              Page Not Found
            </h2>
            <p className="text-gray-600 mb-8">
              Sorry, we couldn't find the page you're looking for. The page
              might have been moved, deleted, or you entered the wrong URL.
            </p>

            {/* Action Buttons */}
            <div className="space-y-4">
              <Button
                onClick={() => navigate(-1)}
                variant="primary"
                className="w-full"
              >
                Go Back
              </Button>

              <Link to="/" className="block">
                <Button variant="secondary" className="w-full">
                  Go to Dashboard
                </Button>
              </Link>
            </div>

            {/* Helpful Links */}
            <div className="mt-8 pt-6 border-t border-gray-200">
              <p className="text-sm text-gray-500 mb-4">
                You might be looking for:
              </p>
              <div className="space-y-2">
                <Link
                  to="/purchases"
                  className="block text-sm text-blue-600 hover:text-blue-800"
                >
                  Purchase Management
                </Link>
                <Link
                  to="/sales"
                  className="block text-sm text-blue-600 hover:text-blue-800"
                >
                  Sales Management
                </Link>
                <Link
                  to="/vendors"
                  className="block text-sm text-blue-600 hover:text-blue-800"
                >
                  Vendor Management
                </Link>
                <Link
                  to="/buyers"
                  className="block text-sm text-blue-600 hover:text-blue-800"
                >
                  Customer Management
                </Link>
                <Link
                  to="/reports"
                  className="block text-sm text-blue-600 hover:text-blue-800"
                >
                  Reports & Analytics
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default NotFoundPage;
