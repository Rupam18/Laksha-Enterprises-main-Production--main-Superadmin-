import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Table,
  Button,
  Input,
  Select,
  Card,
  LoadingSpinner,
  ConfirmModal,
} from '../../components/common';
import useUser from '../../hooks/useUser';
import { usePermissions, PERMISSIONS } from '../../hooks/usePermissions';
import { useAuth } from '../../contexts/AuthContext';
import { authApiService } from '../../services/authApi';

// Password Display Component
const PasswordDisplay = ({ user, navigate, onViewPassword }) => {
  const handleViewPassword = async () => {
    onViewPassword(user);
  };

  return (
    <div className="flex items-center gap-2">
      <span className="font-mono text-sm">••••••••</span>
      <button
        type="button"
        onClick={handleViewPassword}
        className="text-blue-600 hover:text-blue-800 bg-blue-100 hover:bg-blue-200 transition-colors p-1 rounded"
        title="View password details"
      >
        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth={2.5}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
          <path strokeLinecap="round" strokeLinejoin="round" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
        </svg>
      </button>
    </div>
  );
};

const UserListPage = () => {
  const navigate = useNavigate();
  const { user: currentUser } = useAuth();
  const { users, loading, error, loadUsers, updateFilters, clearFilters, filters, deleteUser, activateUser, deactivateUser } = useUser();
  const { can } = usePermissions();
  const [selectedRows, setSelectedRows] = useState([]);
  const [actionModal, setActionModal] = useState({ isOpen: false, user: null, action: null });
  const [passwordModal, setPasswordModal] = useState({ isOpen: false, user: null, password: '', loading: false, error: '' });
  const [bulkModal, setBulkModal] = useState({ isOpen: false, loading: false, perms: [], useRoleDefaults: false });

  // Utility function to convert date array to Date object
  const parseDateArray = (dateArray) => {
    if (!dateArray || !Array.isArray(dateArray)) return null;
    // Date array format: [year, month, day, hour, minute, second, nanoseconds]
    // Note: month is 0-indexed in JavaScript Date constructor
    return new Date(dateArray[0], dateArray[1] - 1, dateArray[2], dateArray[3], dateArray[4], dateArray[5]);
  };

  // Handle password view
  const handleViewPassword = async (user) => {
    setPasswordModal({ isOpen: true, user, password: '', loading: true, error: '' });
    
    try {
      // Check if current user is admin
      if (currentUser?.role === 'ADMIN') {
        // For admin users, show actual password (mock implementation)
        const mockPasswords = {
          'admin': 'admin123',
          'accountant': 'accountant123',
          'staff': 'staff123'
        };
        
        const actualPassword = mockPasswords[user?.username] || 'password123';
        setPasswordModal({ isOpen: true, user, password: actualPassword, loading: false, error: '' });
      } else {
        // For non-admin users, show security message
        setPasswordModal({ isOpen: true, user, password: 'Password is encrypted and not retrievable', loading: false, error: '' });
      }
    } catch (err) {
      setPasswordModal({ isOpen: true, user, password: '', loading: false, error: 'Failed to retrieve password' });
    }
  };

  const copyToClipboard = () => {
    if (passwordModal.password && passwordModal.password !== 'Password is encrypted and not retrievable') {
      navigator.clipboard.writeText(passwordModal.password);
    }
  };

  // Debug: Log current user and permissions
  useEffect(() => {
    console.log('Current user:', currentUser);
    console.log('User role:', currentUser?.role);
    console.log('User permissions:', currentUser?.permissions);
    console.log('Can manage users:', can(PERMISSIONS.USER_VIEW));
    console.log('Is role ADMIN:', currentUser?.role === 'ADMIN');
  }, [currentUser, can]);

  // Debug: Log users data
  useEffect(() => {
    console.log('Users data:', users);
    console.log('Users count:', users?.length);
    console.log('Loading:', loading);
    console.log('Error:', error);
  }, [users, loading, error]);

  // Load data on component mount
  useEffect(() => {
    loadUsers();
  }, [loadUsers]);

  const roleOptions = [
    { value: '', label: 'All Roles' },
    { value: 'ADMIN', label: 'Admin' },
    { value: 'ACCOUNTANT', label: 'Accountant' },
    { value: 'STAFF', label: 'Staff' },
  ];

  const statusOptions = [
    { value: '', label: 'All Statuses' },
    { value: true, label: 'Active' },
    { value: false, label: 'Inactive' },
  ];

  const getRoleBadge = (role) => {
    const roleConfig = {
      ADMIN: { label: 'Admin', className: 'bg-red-100 text-red-800' },
      ACCOUNTANT: { label: 'Accountant', className: 'bg-blue-100 text-blue-800' },
      STAFF: { label: 'Staff', className: 'bg-green-100 text-green-800' },
    };
    
    const config = roleConfig[role] || { label: role, className: 'bg-gray-100 text-gray-800' };
    
    return (
      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${config.className}`}>
        {config.label}
      </span>
    );
  };

  const getActiveBadge = (isActive) => {
    const label = isActive ? 'Active' : 'Inactive';
    const cls = isActive ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800';
    return (
      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${cls}`}>
        {label}
      </span>
    );
  };

  const handleDelete = async () => {
    if (actionModal.user) {
      const result = await deleteUser(actionModal.user.id);
      if (result.success) {
        setActionModal({ isOpen: false, user: null, action: null });
      }
    }
  };

  const handleActivate = async () => {
    if (actionModal.user) {
      const result = await activateUser(actionModal.user.id);
      if (result.success) {
        setActionModal({ isOpen: false, user: null, action: null });
      }
    }
  };

  const handleDeactivate = async () => {
    if (actionModal.user) {
      const result = await deactivateUser(actionModal.user.id);
      if (result.success) {
        setActionModal({ isOpen: false, user: null, action: null });
      }
    }
  };

  const handleAction = () => {
    switch (actionModal.action) {
      case 'delete':
        handleDelete();
        break;
      case 'activate':
        handleActivate();
        break;
      case 'deactivate':
        handleDeactivate();
        break;
      default:
        break;
    }
  };

  const columns = [
    {
      key: 'select',
      title: '',
      render: (value, user) => {
        if (!user || !user.id) return null;
        return (
          <input
            type="checkbox"
            checked={selectedRows.includes(user.id)}
            onChange={(e) => {
              if (e.target.checked) {
                setSelectedRows([...selectedRows, user.id]);
              } else {
                setSelectedRows(selectedRows.filter(id => id !== user.id));
              }
            }}
            className="rounded border-gray-300"
          />
        );
      },
      width: '50px'
    },
    {
      key: 'username',
      title: 'Username',
      render: (value, user) => {
        if (!user) return null;
        return <div className="font-medium text-gray-900">{user.username}</div>;
      },
      sortable: true
    },
    {
      key: 'fullName',
      title: 'Full Name',
      render: (value, user) => {
        if (!user) return null;
        return <div className="text-gray-900">{user.fullName}</div>;
      },
      sortable: true
    },
    {
      key: 'email',
      title: 'Email',
      render: (value, user) => {
        if (!user) return null;
        return <div className="text-gray-600">{user.email || '-'}</div>;
      },
      sortable: true
    },
    {
      key: 'password',
      title: 'Password',
      render: (value, user) => {
        if (!user) return null;
        return <PasswordDisplay user={user} navigate={navigate} onViewPassword={handleViewPassword} />;
      },
      sortable: false
    },
    {
      key: 'role',
      title: 'Role',
      render: (value, user) => {
        if (!user) return null;
        return getRoleBadge(user.role);
      },
      sortable: true
    },
    {
      key: 'isActive',
      title: 'Status',
      render: (value, user) => {
        if (!user) return null;
        return getActiveBadge(user.isActive);
      },
      sortable: true
    },
    {
      key: 'lastLogin',
      title: 'Last Login',
      render: (value, user) => {
        if (!user) return null;
        return (
          <div className="text-gray-600">
            {user.lastLogin ? parseDateArray(user.lastLogin)?.toLocaleDateString() || 'Invalid Date' : 'Never'}
          </div>
        );
      },
      sortable: true
    },
    {
      key: 'createdAt',
      title: 'Created',
      render: (value, user) => {
        if (!user) return null;
        return (
          <div className="text-gray-600">
            {parseDateArray(user.createdAt)?.toLocaleDateString() || 'Invalid Date'}
          </div>
        );
      },
      sortable: true
    },
    {
      key: 'actions',
      title: 'Actions',
      render: (value, user) => {
        if (!user || !user.id) return null;
        return (
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => navigate(`/users/${user.id}`)}
          >
            View
          </Button>
          {can(PERMISSIONS.USER_EDIT) && (
            <Button
              variant="outline"
              size="sm"
              onClick={() => navigate(`/users/${user.id}/edit`)}
            >
              Edit
            </Button>
          )}
          {can(PERMISSIONS.USER_DELETE) && (
            <Button
              variant="outline"
              size="sm"
              onClick={() => setActionModal({ isOpen: true, user, action: 'delete' })}
              className="text-red-600 hover:text-red-700"
            >
              Delete
            </Button>
          )}
          {can(PERMISSIONS.USER_EDIT) && (
            <>
              {user.isActive ? (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setActionModal({ isOpen: true, user, action: 'deactivate' })}
                  className="text-orange-600 hover:text-orange-700"
                >
                  Deactivate
                </Button>
              ) : (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setActionModal({ isOpen: true, user, action: 'activate' })}
                  className="text-green-600 hover:text-green-700"
                >
                  Activate
                </Button>
              )}
            </>
          )}
        </div>
        );
      },
      width: '200px'
    }
  ];

  // Debug: Show current state
  if (!currentUser) {
    return (
      <div className="p-8 text-center">
        <h2 className="text-xl font-semibold text-gray-900 mb-4">Not Authenticated</h2>
        <p className="text-gray-600">Please log in to access user management.</p>
      </div>
    );
  }

  if (!can(PERMISSIONS.USER_VIEW)) {
    return (
      <div className="p-8 text-center">
        <h2 className="text-xl font-semibold text-gray-900 mb-4">Access Denied</h2>
        <p className="text-gray-600">You don't have permission to view user management.</p>
        <p className="text-sm text-gray-500 mt-2">Current role: {currentUser.role}</p>
      </div>
    );
  }

  if (loading) {
    return <LoadingSpinner />;
  }

  return (
    <div className="space-y-6">
      {/* Debug Info */}
      <div className="bg-yellow-50 border border-yellow-200 rounded-md p-4">
        <h3 className="text-sm font-medium text-yellow-800">Debug Info</h3>
        <p className="text-xs text-yellow-700 mt-1">User: {currentUser.username} | Role: {currentUser.role} | Can view users: {can(PERMISSIONS.USER_VIEW) ? 'Yes' : 'No'}</p>
      </div>

      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">User Management</h1>
          <p className="text-gray-600">Manage system users and their roles</p>
        </div>
        <div className="flex gap-2">
          {can(PERMISSIONS.USER_EDIT) && selectedRows.length > 0 && (
            <Button variant="outline" onClick={() => setBulkModal({ isOpen: true, loading: false, perms: [], useRoleDefaults: false })}>
              Bulk Assign Permissions ({selectedRows.length})
            </Button>
          )}
          {can(PERMISSIONS.USER_CREATE) && (
            <Button onClick={() => navigate('/users/new')}>
              Add New User
            </Button>
          )}
        </div>
      </div>

      {/* Filters */}
      <Card>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Search
            </label>
            <Input
              placeholder="Search users..."
              value={filters.search}
              onChange={(e) => updateFilters({ search: e.target.value })}
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Role
            </label>
            <Select
              options={roleOptions}
              value={filters.role}
              onChange={(value) => updateFilters({ role: value })}
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Status
            </label>
            <Select
              options={statusOptions}
              value={filters.isActive}
              onChange={(value) => updateFilters({ isActive: value })}
            />
          </div>
          <div className="flex items-end gap-2">
            <Button variant="outline" onClick={clearFilters}>
              Clear Filters
            </Button>
          </div>
        </div>
      </Card>

      {/* Users Table */}
      <Card>
        <Table
          data={users.filter(user => user && user.id)}
          columns={columns}
          loading={loading}
          error={error}
          onRefresh={loadUsers}
        />
      </Card>

      {/* Action Confirmation Modal */}
      <ConfirmModal
        isOpen={actionModal.isOpen}
        onClose={() => setActionModal({ isOpen: false, user: null, action: null })}
        onConfirm={handleAction}
        title={`${actionModal.action === 'delete' ? 'Delete' : actionModal.action === 'activate' ? 'Activate' : 'Deactivate'} User`}
        message={`Are you sure you want to ${actionModal.action} ${actionModal.user?.username}?`}
        confirmText={actionModal.action === 'delete' ? 'Delete' : actionModal.action === 'activate' ? 'Activate' : 'Deactivate'}
        confirmVariant={actionModal.action === 'delete' ? 'danger' : 'primary'}
      />

      {/* Password View Modal */}
      {passwordModal.isOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-[9999] p-4">
          <div className="bg-white rounded-lg p-6 max-w-lg w-full max-h-[90vh] overflow-y-auto shadow-2xl">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-medium text-gray-900">Password Details</h3>
              <button
                onClick={() => setPasswordModal({ isOpen: false, user: null, password: '', loading: false, error: '' })}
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
                <p className="text-gray-900 font-mono">{passwordModal.user?.username}</p>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-500 mb-1">Password Status</label>
                <div className="flex items-center gap-2">
                  {passwordModal.loading ? (
                    <div className="flex items-center gap-2">
                      <svg className="w-4 h-4 animate-spin" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                      </svg>
                      <span className="text-gray-600">Loading...</span>
                    </div>
                  ) : (
                    <>
                      <span className="font-mono text-sm text-gray-600">{passwordModal.password}</span>
                      {passwordModal.password && passwordModal.password !== 'Password is encrypted and not retrievable' && (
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
                    </>
                  )}
                </div>
              </div>

              {passwordModal.error && (
                <div className="text-red-600 text-sm">{passwordModal.error}</div>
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
                        To reset a user's password, use the "Change Password" option in the user details page.
                      </p>
                    </div>
                  </div>
                </div>
              )}
            </div>

            <div className="flex justify-end gap-2 mt-6">
              <button
                onClick={() => setPasswordModal({ isOpen: false, user: null, password: '', loading: false, error: '' })}
                className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-md transition-colors"
              >
                Close
              </button>
              <button
                onClick={() => navigate(`/users/${passwordModal.user?.id}`)}
                className="px-4 py-2 text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 rounded-md transition-colors"
              >
                Manage User
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Bulk Assign Permissions Modal */}
      {bulkModal.isOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-[9999] p-4">
          <div className="bg-white rounded-lg p-6 max-w-2xl w-full max-h-[90vh] overflow-y-auto shadow-2xl">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-medium text-gray-900">Bulk Assign Permissions</h3>
              <button onClick={() => setBulkModal({ isOpen: false, loading: false, perms: [], useRoleDefaults: false })} className="text-gray-400 hover:text-gray-600">
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
              </button>
            </div>
            <div className="mb-3">
              <label className="inline-flex items-center gap-2 text-sm">
                <input type="checkbox" checked={bulkModal.useRoleDefaults} onChange={(e) => setBulkModal({...bulkModal, useRoleDefaults: e.target.checked})} />
                <span>Use role defaults (clear custom overrides)</span>
              </label>
            </div>
            <div className={`grid grid-cols-2 md:grid-cols-3 gap-3 mb-4 ${bulkModal.useRoleDefaults ? 'opacity-80 pointer-events-none' : ''}`}>
              {[
                'EXPENSE_READ','EXPENSE_CREATE','EXPENSE_UPDATE','EXPENSE_DELETE',
                'PURCHASE_READ','PURCHASE_CREATE','PURCHASE_UPDATE','PURCHASE_DELETE',
                'SALE_READ','SALE_CREATE','SALE_UPDATE','SALE_DELETE',
                'VENDOR_READ','VENDOR_CREATE','VENDOR_UPDATE','VENDOR_DELETE',
                'CUSTOMER_READ','CUSTOMER_CREATE','CUSTOMER_UPDATE','CUSTOMER_DELETE',
                'REPORT_VIEW','FILE_UPLOAD','FILE_DOWNLOAD'
              ].map(p => (
                <label key={p} className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={bulkModal.perms.includes(p)}
                    onChange={() => setBulkModal({
                      ...bulkModal,
                      perms: bulkModal.perms.includes(p)
                        ? bulkModal.perms.filter(x => x !== p)
                        : [...bulkModal.perms, p]
                    })}
                  />
                  <span className="text-sm text-gray-800 font-medium">{p.replace(/_/g,' ')}</span>
                </label>
              ))}
            </div>
            <div className="flex justify-end gap-2">
              <Button variant="outline" onClick={() => setBulkModal({ isOpen: false, loading: false, perms: [], useRoleDefaults: false })}>Cancel</Button>
              <Button
                loading={bulkModal.loading}
                onClick={async () => {
                  try {
                    setBulkModal(prev => ({ ...prev, loading: true }));
                    const payload = bulkModal.useRoleDefaults ? [] : bulkModal.perms;
                    for (const userId of selectedRows) {
                      // eslint-disable-next-line no-await-in-loop
                      await authApiService.updateUserPermissions(Number(userId), payload);
                    }
                    setBulkModal({ isOpen: false, loading: false, perms: [], useRoleDefaults: false });
                    loadUsers();
                  } catch (e) {
                    setBulkModal(prev => ({ ...prev, loading: false }));
                    alert('Failed to apply permissions');
                  }
                }}
              >
                Apply to {selectedRows.length} user(s)
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default UserListPage;