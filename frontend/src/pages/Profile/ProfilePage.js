/**
 * Profile Page Component
 */

import React from 'react';
import useAuth from '../../hooks/useAuth';

const ProfilePage = () => {
  const { user } = useAuth();

  const displayName = user?.name || 'User';
  const email = user?.email || '—';

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold text-gray-900">Profile</h1>
      <p className="mt-2 text-gray-600">Manage your profile here</p>

      <div className="mt-6 bg-white rounded-lg shadow border border-gray-200 max-w-xl">
        <div className="px-6 py-4 border-b border-gray-100">
          <h2 className="text-lg font-semibold text-[#601e00]">Account Information</h2>
        </div>
        <div className="px-6 py-4 space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-500">Name</label>
            <p className="mt-1 text-sm text-gray-900">{displayName}</p>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-500">Email</label>
            <p className="mt-1 text-sm text-gray-900">{email}</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProfilePage;
