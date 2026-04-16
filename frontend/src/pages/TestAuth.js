import React, { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { usePermissions, PERMISSIONS } from '../hooks/usePermissions';

const TestAuth = () => {
  const { user, isAuthenticated, login, logout } = useAuth();
  const { can, isRole } = usePermissions();
  const [loginForm, setLoginForm] = useState({
    username: 'admin',
    password: 'admin123'
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const result = await login(loginForm.username, loginForm.password);
      if (!result.success) {
        setError(result.error);
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    logout();
  };

  return (
    <div className="min-h-screen bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md mx-auto">
        <div className="bg-white shadow rounded-lg p-6">
          <h1 className="text-2xl font-bold text-gray-900 mb-6">Authentication Test</h1>
          
          {!isAuthenticated ? (
            <form onSubmit={handleLogin} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700">Username</label>
                <input
                  type="text"
                  value={loginForm.username}
                  onChange={(e) => setLoginForm({...loginForm, username: e.target.value})}
                  className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">Password</label>
                <input
                  type="password"
                  value={loginForm.password}
                  onChange={(e) => setLoginForm({...loginForm, password: e.target.value})}
                  className="mt-1 block w-full border border-gray-300 rounded-md px-3 py-2"
                />
              </div>
              {error && (
                <div className="text-red-600 text-sm">{error}</div>
              )}
              <button
                type="submit"
                disabled={loading}
                className="w-full bg-blue-600 text-white py-2 px-4 rounded-md hover:bg-blue-700 disabled:opacity-50"
              >
                {loading ? 'Logging in...' : 'Login'}
              </button>
            </form>
          ) : (
            <div className="space-y-4">
              <div className="bg-green-50 border border-green-200 rounded-md p-4">
                <h3 className="text-sm font-medium text-green-800">Authentication Status</h3>
                <p className="text-sm text-green-700 mt-1">Successfully logged in!</p>
              </div>
              
              <div className="bg-gray-50 rounded-md p-4">
                <h3 className="text-sm font-medium text-gray-800 mb-2">User Information</h3>
                <div className="text-sm text-gray-600 space-y-1">
                  <p><strong>Username:</strong> {user?.username}</p>
                  <p><strong>Full Name:</strong> {user?.fullName}</p>
                  <p><strong>Email:</strong> {user?.email || 'N/A'}</p>
                  <p><strong>Role:</strong> {user?.role}</p>
                  <p><strong>Active:</strong> {user?.isActive ? 'Yes' : 'No'}</p>
                </div>
              </div>

              <div className="bg-gray-50 rounded-md p-4">
                <h3 className="text-sm font-medium text-gray-800 mb-2">Permissions Test</h3>
                <div className="text-sm text-gray-600 space-y-1">
                  <p><strong>Can view users:</strong> {can(PERMISSIONS.USER_VIEW) ? 'Yes' : 'No'}</p>
                  <p><strong>Can create users:</strong> {can(PERMISSIONS.USER_CREATE) ? 'Yes' : 'No'}</p>
                  <p><strong>Can edit users:</strong> {can(PERMISSIONS.USER_EDIT) ? 'Yes' : 'No'}</p>
                  <p><strong>Can delete users:</strong> {can(PERMISSIONS.USER_DELETE) ? 'Yes' : 'No'}</p>
                  <p><strong>Is Admin:</strong> {isRole('ADMIN') ? 'Yes' : 'No'}</p>
                  <p><strong>Is Accountant:</strong> {isRole('ACCOUNTANT') ? 'Yes' : 'No'}</p>
                  <p><strong>Is Staff:</strong> {isRole('STAFF') ? 'Yes' : 'No'}</p>
                </div>
                <div className="mt-4 p-2 bg-yellow-100 rounded text-xs">
                  <p><strong>Debug Info:</strong> Check browser console for detailed permission logs</p>
                </div>
              </div>

              <div className="bg-blue-50 rounded-md p-4">
                <h3 className="text-sm font-medium text-blue-800 mb-2">Quick Actions</h3>
                <div className="space-y-2">
                  <a
                    href="/users"
                    className="block w-full bg-blue-600 text-white text-center py-2 px-4 rounded-md hover:bg-blue-700"
                  >
                    Go to User Management
                  </a>
                  <button
                    onClick={handleLogout}
                    className="w-full bg-gray-600 text-white py-2 px-4 rounded-md hover:bg-gray-700"
                  >
                    Logout
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default TestAuth;
