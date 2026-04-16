/**
 * 403 Unauthorized Page Component
 */

import React from 'react';

const UnauthorizedPage = () => {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      <div className="text-center">
        <h1 className="text-6xl font-bold text-gray-900">403</h1>
        <p className="text-xl text-gray-600 mt-4">Access denied</p>
      </div>
    </div>
  );
};

export default UnauthorizedPage;
