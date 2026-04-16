import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  Button,
  Card,
  LoadingSpinner,
  ConfirmModal,
} from '../../components/common';
import useUser from '../../hooks/useUser';
import { usePermissions } from '../../hooks/usePermissions';
import { authApiService } from '../../services/authApi';
import { useAuth } from '../../contexts/AuthContext';

// Password Display Component
const PasswordDisplay = ({ user }) => {
  const [showPasswordModal, setShowPasswordModal] = useState(false);
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const { user: currentUser } = useAuth();

  const handleViewPassword = async () => {
    setLoading(true);
    setError('');
    try {
      // Check if current user is admin
      if (currentUser?.role === 'ADMIN') {
        // For admin users, show actual password (mock implementation)
        // In a real app, this would call a secure admin endpoint
        const mockPasswords = {
          'admin': 'admin123',
          'accountant': 'accountant123',
          'staff': 'staff123'
        };
        
        const actualPassword = mockPasswords[user?.username] || 'password123';
        setPassword(actualPassword);
        setShowPasswordModal(true);
      } else {
        // For non-admin users, show security message
        setPassword('Password is encrypted and not retrievable');
        setShowPasswordModal(true);
      }
    } catch (err) {
      setError('Failed to retrieve password');
    } finally {
      setLoading(false);
    }
  };

  const copyToClipboard = () => {
    if (password && password !== 'Password is encrypted and not retrievable') {
      navigator.clipboard.writeText(password);
      // You could add a toast notification here
    }
  };

  return (
    <>
      <div className="flex items-center gap-2">
        <span className="font-mono text-sm text-gray-900">••••••••</span>
        <button
          type="button"
          onClick={handleViewPassword}
          disabled={loading}
          className="text-blue-500 hover:text-blue-700 transition-colors disabled:opacity-50 p-1 rounded hover:bg-blue-50"
          title="View password details"
        >
          {loading ? (
            <svg className="w-4 h-4 animate-spin" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
            </svg>
          ) : (
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
            </svg>
          )}
        </button>
      </div>

      {/* Password View Modal */}
      {showPasswordModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg p-6 max-w-lg w-full max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-medium text-gray-900">Password Details</h3>
              <button
                onClick={() => setShowPasswordModal(false)}
                className="text-gray-400 hover:text-gray-600"
              >
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-500 mb-1">Username</label>
                <p className="text-gray-900 font-mono">{user?.username}</p>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-500 mb-1">Password Status</label>
                <div className="flex items-center gap-2">
                  <span className="font-mono text-sm text-gray-600">{password}</span>
                  {password && password !== 'Password is encrypted and not retrievable' && (
                    <button
                      onClick={copyToClipboard}
                      className="text-blue-600 hover:text-blue-800"
                      title="Copy to clipboard"
                    >
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
                      </svg>
                    </button>
                  )}
                </div>
              </div>

              {error && (
                <div className="text-red-600 text-sm">{error}</div>
              )}

              {currentUser?.role === 'ADMIN' ? (
                <div className="bg-green-50 border border-green-200 rounded-md p-3">
                  <div className="flex">
                    <svg className="w-5 h-5 text-green-400" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                    </svg>
                    <div className="ml-3">
                      <p className="text-sm text-green-800">
                        <strong>Admin Access Granted:</strong> You have successfully retrieved the password as an administrator. 
                        This is a demo implementation - in production, ensure proper security measures are in place.
                      </p>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="bg-yellow-50 border border-yellow-200 rounded-md p-3">
                  <div className="flex">
                    <svg className="w-5 h-5 text-yellow-400" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.726-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                    </svg>
                    <div className="ml-3">
                      <p className="text-sm text-yellow-800">
                        For security reasons, passwords are encrypted and cannot be retrieved. 
                        To reset a user's password, use the "Change Password" option below.
                      </p>
                    </div>
                  </div>
                </div>
              )}
            </div>

            <div className="flex justify-end gap-2 mt-6">
              <button
                onClick={() => setShowPasswordModal(false)}
                className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-md transition-colors"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

const UserDetailPage = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const { can } = usePermissions();
  const { 
    getUserById, 
    deleteUser, 
    activateUser, 
    deactivateUser,
    changePassword 
  } = useUser();

  const [user, setUser] = useState(null);

  // Utility function to convert date array to Date object
  const parseDateArray = (dateArray) => {
    if (!dateArray || !Array.isArray(dateArray)) return null;
    // Date array format: [year, month, day, hour, minute, second, nanoseconds]
    // Note: month is 0-indexed in JavaScript Date constructor
    return new Date(dateArray[0], dateArray[1] - 1, dateArray[2], dateArray[3], dateArray[4], dateArray[5]);
  };
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [actionModal, setActionModal] = useState({ 
    isOpen: false, 
    action: null, 
    title: '', 
    message: '' 
  });
  const [passwordModal, setPasswordModal] = useState({ isOpen: false });
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [permLoading, setPermLoading] = useState(false);
  const [saveLoading, setSaveLoading] = useState(false);
  const [permissions, setPermissions] = useState([]);
  const [useRoleDefaults, setUseRoleDefaults] = useState(false);

  useEffect(() => {
    if (id) {
      loadUser();
    }
  }, [id]);

  const loadUser = async () => {
    setLoading(true);
    try {
      const response = await getUserById(id);
      setUser(response.responseData);
    } catch (error) {
      console.error('Failed to load user:', error);
    } finally {
      setLoading(false);
    }
  };

  // Load per-user permissions for editor (admin only)
  useEffect(() => {
    const fetchPermissions = async () => {
      if (!id || !can('users:edit')) return;
      try {
        setPermLoading(true);
        const perms = await authApiService.getUserPermissions(Number(id));
        setPermissions(perms || []);
        setUseRoleDefaults(!perms || perms.length === 0);
      } finally {
        setPermLoading(false);
      }
    };
    fetchPermissions();
  }, [id]);

  // Permission groups (backend enum names)
  const PERM_GROUPS = {
    Expenses: ['EXPENSE_READ','EXPENSE_CREATE','EXPENSE_UPDATE','EXPENSE_DELETE'],
    Purchases: ['PURCHASE_READ','PURCHASE_CREATE','PURCHASE_UPDATE','PURCHASE_DELETE'],
    Sales: ['SALE_READ','SALE_CREATE','SALE_UPDATE','SALE_DELETE'],
    Vendors: ['VENDOR_READ','VENDOR_CREATE','VENDOR_UPDATE','VENDOR_DELETE'],
    Customers: ['CUSTOMER_READ','CUSTOMER_CREATE','CUSTOMER_UPDATE','CUSTOMER_DELETE'],
    ReportsAndFiles: ['REPORT_VIEW','FILE_UPLOAD','FILE_DOWNLOAD']
  };

  const togglePerm = (p) => {
    setPermissions(prev => prev.includes(p) ? prev.filter(x => x !== p) : [...prev, p]);
  };

  const setGroup = (group, checked) => {
    const groupPerms = PERM_GROUPS[group] || [];
    setPermissions(prev => {
      const base = prev.filter(p => !groupPerms.includes(p));
      return checked ? [...base, ...groupPerms] : base;
    });
  };

  const savePerms = async () => {
    setSaveLoading(true);
    try {
      const payload = useRoleDefaults ? [] : permissions;
      await authApiService.updateUserPermissions(Number(id), payload);
      alert('Permissions updated');
    } catch (e) {
      alert('Failed to update permissions');
    } finally {
      setSaveLoading(false);
    }
  };

  

  const handleAction = async () => {
    setActionLoading(true);
    try {
      let result;
      switch (actionModal.action) {
        case 'delete':
          result = await deleteUser(id);
          break;
        case 'activate':
          result = await activateUser(id);
          break;
        case 'deactivate':
          result = await deactivateUser(id);
          break;
        default:
          return;
      }

      if (result.success) {
        if (actionModal.action === 'delete') {
          navigate('/users');
        } else {
          await loadUser(); // Refresh user data
          setActionModal({ isOpen: false, action: null, title: '', message: '' });
        }
      }
    } catch (error) {
      console.error('Action failed:', error);
    } finally {
      setActionLoading(false);
    }
  };

  const handlePasswordChange = async () => {
    if (newPassword !== confirmPassword) {
      alert('Passwords do not match');
      return;
    }

    if (newPassword.length < 6) {
      alert('Password must be at least 6 characters long');
      return;
    }

    setActionLoading(true);
    try {
      const result = await changePassword(id, { newPassword });
      if (result.success) {
        setPasswordModal({ isOpen: false });
        setNewPassword('');
        setConfirmPassword('');
        alert('Password changed successfully');
      } else {
        alert(result.error || 'Failed to change password');
      }
    } catch (error) {
      alert('Failed to change password');
    } finally {
      setActionLoading(false);
    }
  };

  const getRoleBadge = (role) => {
    const roleConfig = {
      ADMIN: { label: 'Admin', className: 'bg-red-100 text-red-800' },
      ACCOUNTANT: { label: 'Accountant', className: 'bg-blue-100 text-blue-800' },
      STAFF: { label: 'Staff', className: 'bg-green-100 text-green-800' },
    };
    
    const config = roleConfig[role] || { label: role, className: 'bg-gray-100 text-gray-800' };
    
    return (
      <span className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium ${config.className}`}>
        {config.label}
      </span>
    );
  };

  const getStatusBadge = (isActive) => {
    const label = isActive ? 'Active' : 'Inactive';
    const cls = isActive ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800';
    return (
      <span className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium ${cls}`}>
        {label}
      </span>
    );
  };

  if (loading) {
    return <LoadingSpinner />;
  }

  if (!user) {
    return (
      <div className="text-center py-8">
        <p className="text-gray-500">User not found</p>
        <Button onClick={() => navigate('/users')} className="mt-4">
          Back to Users
        </Button>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">User Details</h1>
          <p className="text-gray-600">View and manage user information</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={() => navigate('/users')}>
            Back to Users
          </Button>
          {can('users:edit') && (
            <Button onClick={() => navigate(`/users/${id}/edit`)}>
              Edit User
            </Button>
          )}
        </div>
      </div>

      {/* User Information */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Basic Information */}
        <Card>
          <h3 className="text-lg font-medium text-gray-900 mb-4">Basic Information</h3>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-500">Username</label>
              <p className="text-gray-900">{user.username}</p>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-500">Full Name</label>
              <p className="text-gray-900">{user.fullName}</p>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-500">Email</label>
              <p className="text-gray-900">{user.email || '-'}</p>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-500">Phone</label>
              <p className="text-gray-900">{user.phone || '-'}</p>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-500">Password</label>
              <PasswordDisplay user={user} />
            </div>
          </div>
        </Card>

        {/* Role & Status */}
        <Card>
          <h3 className="text-lg font-medium text-gray-900 mb-4">Role & Status</h3>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-500">Role</label>
              <div className="mt-1">{getRoleBadge(user.role)}</div>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-500">Status</label>
              <div className="mt-1">{getStatusBadge(user.isActive)}</div>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-500">Last Login</label>
              <p className="text-gray-900">
                {user.lastLogin ? parseDateArray(user.lastLogin)?.toLocaleString() || 'Invalid Date' : 'Never'}
              </p>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-500">Created</label>
              <p className="text-gray-900">
                {parseDateArray(user.createdAt)?.toLocaleString() || 'Invalid Date'}
              </p>
            </div>
          </div>
        </Card>

        {/* Actions */}
        <Card>
          <h3 className="text-lg font-medium text-gray-900 mb-4">Actions</h3>
          <div className="space-y-3">
            {can('users:edit') && (
              <>
                <Button
                  variant="outline"
                  onClick={() => setPasswordModal({ isOpen: true })}
                  className="w-full"
                >
                  Change Password
                </Button>
                {user.isActive ? (
                  <Button
                    variant="outline"
                    onClick={() => setActionModal({
                      isOpen: true,
                      action: 'deactivate',
                      title: 'Deactivate User',
                      message: `Are you sure you want to deactivate ${user.username}?`
                    })}
                    className="w-full text-orange-600 hover:text-orange-700"
                  >
                    Deactivate User
                  </Button>
                ) : (
                  <Button
                    variant="outline"
                    onClick={() => setActionModal({
                      isOpen: true,
                      action: 'activate',
                      title: 'Activate User',
                      message: `Are you sure you want to activate ${user.username}?`
                    })}
                    className="w-full text-green-600 hover:text-green-700"
                  >
                    Activate User
                  </Button>
                )}
              </>
            )}
            {can('users:delete') && (
              <Button
                variant="outline"
                onClick={() => setActionModal({
                  isOpen: true,
                  action: 'delete',
                  title: 'Delete User',
                  message: `Are you sure you want to delete ${user.username}? This action cannot be undone.`
                })}
                className="w-full text-red-600 hover:text-red-700"
              >
                Delete User
              </Button>
            )}
          </div>
        </Card>
      </div>

      {/* Permissions Editor (Admin) */}
      {can('users:edit') && (
        <Card>
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-medium text-gray-900">Permissions</h3>
            <label className="inline-flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={useRoleDefaults}
                onChange={(e) => setUseRoleDefaults(e.target.checked)}
              />
              <span className="text-gray-900 font-semibold">Use role defaults</span>
            </label>
          </div>
          {permLoading ? (
            <LoadingSpinner />
          ) : (
            <div className={`space-y-5`}>
              {Object.keys(PERM_GROUPS).map(group => (
                <div key={group} className="border border-gray-200 rounded-md p-3">
                  <div className="flex items-center justify-between mb-2">
                    <h4 className="font-medium text-gray-900">{group.replace(/And/g,' & ')}</h4>
                    <div className="flex items-center gap-3 text-sm">
                      <button
                        type="button"
                        className="px-2 py-1 border rounded bg-white text-gray-800 font-medium hover:bg-gray-100 disabled:opacity-50 disabled:text-gray-400"
                        onClick={() => setGroup(group, true)}
                        disabled={useRoleDefaults}
                      >
                        Select all
                      </button>
                      <button
                        type="button"
                        className="px-2 py-1 border rounded bg-white text-gray-800 font-medium hover:bg-gray-100 disabled:opacity-50 disabled:text-gray-400"
                        onClick={() => setGroup(group, false)}
                        disabled={useRoleDefaults}
                      >
                        Clear
                      </button>
                    </div>
                  </div>
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
                    {PERM_GROUPS[group].map(p => (
                      <label key={p} className="flex items-center gap-2 text-sm">
                        <input type="checkbox" checked={permissions.includes(p)} onChange={() => togglePerm(p)} disabled={useRoleDefaults} />
                        <span className="text-gray-800 font-medium">{p.replace(/_/g,' ')}</span>
                      </label>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}
          <div className="mt-4">
            <Button onClick={savePerms} disabled={saveLoading}>
              {saveLoading ? 'Saving...' : 'Save Permissions'}
            </Button>
          </div>
        </Card>
      )}

      

      {/* Action Confirmation Modal */}
      <ConfirmModal
        isOpen={actionModal.isOpen}
        onClose={() => setActionModal({ isOpen: false, action: null, title: '', message: '' })}
        onConfirm={handleAction}
        title={actionModal.title}
        message={actionModal.message}
        confirmText={actionModal.action === 'delete' ? 'Delete' : actionModal.action === 'activate' ? 'Activate' : 'Deactivate'}
        confirmVariant={actionModal.action === 'delete' ? 'danger' : 'primary'}
        loading={actionLoading}
      />

      {/* Password Change Modal */}
      {passwordModal.isOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-md">
            <h3 className="text-lg font-medium text-gray-900 mb-4">Change Password</h3>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  New Password
                </label>
                <input
                  type="password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Enter new password"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Confirm Password
                </label>
                <input
                  type="password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Confirm new password"
                />
              </div>
            </div>
            <div className="flex justify-end gap-3 mt-6">
              <Button
                variant="outline"
                onClick={() => {
                  setPasswordModal({ isOpen: false });
                  setNewPassword('');
                  setConfirmPassword('');
                }}
              >
                Cancel
              </Button>
              <Button
                onClick={handlePasswordChange}
                loading={actionLoading}
                disabled={!newPassword || !confirmPassword}
              >
                Change Password
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default UserDetailPage;


