/**
 * 500 Server Error Page
 */

import React from 'react';
import { useNavigation } from '../hooks/useRoutes';

const ServerError = () => {
  const { goToDashboard } = useNavigation();

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      <div className="max-w-md w-full text-center">
        <div className="mb-8">
          <h1 className="text-9xl font-bold text-red-300">500</h1>
          <h2 className="text-2xl font-bold text-gray-900 mb-2">
            Server Error
          </h2>
          <p className="text-gray-600">
            Something went wrong on our end. Please try again later.
          </p>
        </div>

        <div className="space-y-4">
          <button
            onClick={() => window.location.reload()}
            className="w-full bg-primary-600 text-white px-4 py-2 rounded-md hover:bg-primary-700 transition-colors"
          >
            Refresh Page
          </button>
          <button
            onClick={goToDashboard}
            className="w-full bg-gray-300 text-gray-700 px-4 py-2 rounded-md hover:bg-gray-400 transition-colors"
          >
            Go to Dashboard
          </button>
        </div>
      </div>
    </div>
  );
};

export default ServerError;
