import React, { useState, useEffect } from 'react';
import {
  Table,
  Button,
  Input,
  Select,
  Card,
  LoadingSpinner,
} from '../../components/common';
import { useAuth } from '../../contexts/AuthContext';

const AuditLogPage = () => {
  const { user } = useAuth();
  const [auditLogs, setAuditLogs] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [filters, setFilters] = useState({
    entityName: '',
    action: '',
    userId: '',
    startDate: '',
    endDate: '',
    page: 0,
    size: 20,
    sort: 'timestamp,desc'
  });

  const actionOptions = [
    { value: '', label: 'All Actions' },
    { value: 'CREATE', label: 'Create' },
    { value: 'UPDATE', label: 'Update' },
    { value: 'DELETE', label: 'Delete' },
    { value: 'VIEW', label: 'View' },
    { value: 'LOGIN', label: 'Login' },
    { value: 'LOGOUT', label: 'Logout' },
    { value: 'EXPORT', label: 'Export' },
    { value: 'IMPORT', label: 'Import' },
  ];

  const entityOptions = [
    { value: '', label: 'All Entities' },
    { value: 'User', label: 'User' },
    { value: 'Vendor', label: 'Vendor' },
    { value: 'Customer', label: 'Customer' },
    { value: 'Purchase', label: 'Purchase' },
    { value: 'Sale', label: 'Sale' },
    { value: 'Expense', label: 'Expense' },
  ];

  const loadAuditLogs = async () => {
    setLoading(true);
    setError(null);
    
    try {
      // This would be implemented when audit log API is available
      // const response = await auditLogApiService.getAuditLogs(filters);
      // setAuditLogs(response.responseData?.content || []);
      
      // For now, show placeholder data
      setAuditLogs([
        {
          id: 1,
          entityName: 'User',
          entityId: 1,
          action: 'CREATE',
          username: 'admin',
          timestamp: new Date().toISOString(),
          description: 'User created',
          ipAddress: '192.168.1.1',
          userAgent: 'Mozilla/5.0...'
        },
        {
          id: 2,
          entityName: 'Vendor',
          entityId: 1,
          action: 'UPDATE',
          username: 'admin',
          timestamp: new Date(Date.now() - 3600000).toISOString(),
          description: 'Vendor information updated',
          ipAddress: '192.168.1.1',
          userAgent: 'Mozilla/5.0...'
        }
      ]);
    } catch (err) {
      setError(err.message || 'Failed to load audit logs');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAuditLogs();
  }, [filters]);

  const getActionBadge = (action) => {
    const actionConfig = {
      CREATE: { label: 'Create', className: 'bg-green-100 text-green-800' },
      UPDATE: { label: 'Update', className: 'bg-blue-100 text-blue-800' },
      DELETE: { label: 'Delete', className: 'bg-red-100 text-red-800' },
      VIEW: { label: 'View', className: 'bg-gray-100 text-gray-800' },
      LOGIN: { label: 'Login', className: 'bg-purple-100 text-purple-800' },
      LOGOUT: { label: 'Logout', className: 'bg-orange-100 text-orange-800' },
      EXPORT: { label: 'Export', className: 'bg-indigo-100 text-indigo-800' },
      IMPORT: { label: 'Import', className: 'bg-pink-100 text-pink-800' },
    };
    
    const config = actionConfig[action] || { label: action, className: 'bg-gray-100 text-gray-800' };
    
    return (
      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${config.className}`}>
        {config.label}
      </span>
    );
  };

  const columns = [
    {
      key: 'timestamp',
      title: 'Timestamp',
      render: (log) => (
        <div className="text-sm text-gray-900">
          {new Date(log.timestamp).toLocaleString()}
        </div>
      ),
      sortable: true
    },
    {
      key: 'username',
      title: 'User',
      render: (log) => (
        <div className="font-medium text-gray-900">{log.username}</div>
      ),
      sortable: true
    },
    {
      key: 'action',
      title: 'Action',
      render: (log) => getActionBadge(log.action),
      sortable: true
    },
    {
      key: 'entityName',
      title: 'Entity',
      render: (log) => (
        <div className="text-gray-900">{log.entityName}</div>
      ),
      sortable: true
    },
    {
      key: 'description',
      title: 'Description',
      render: (log) => (
        <div className="text-gray-600">{log.description}</div>
      )
    },
    {
      key: 'ipAddress',
      title: 'IP Address',
      render: (log) => (
        <div className="text-gray-600">{log.ipAddress || '-'}</div>
      )
    }
  ];

  const updateFilters = (newFilters) => {
    setFilters(prev => ({ ...prev, ...newFilters, page: 0 }));
  };

  const clearFilters = () => {
    setFilters({
      entityName: '',
      action: '',
      userId: '',
      startDate: '',
      endDate: '',
      page: 0,
      size: 20,
      sort: 'timestamp,desc'
    });
  };

  if (loading) {
    return <LoadingSpinner />;
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Audit Trail</h1>
          <p className="text-gray-600">Track all system activities and user actions</p>
        </div>
        <Button onClick={loadAuditLogs}>
          Refresh
        </Button>
      </div>

      {/* Filters */}
      <Card>
        <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Entity
            </label>
            <Select
              options={entityOptions}
              value={filters.entityName}
              onChange={(value) => updateFilters({ entityName: value })}
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Action
            </label>
            <Select
              options={actionOptions}
              value={filters.action}
              onChange={(value) => updateFilters({ action: value })}
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Start Date
            </label>
            <Input
              type="date"
              value={filters.startDate}
              onChange={(e) => updateFilters({ startDate: e.target.value })}
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              End Date
            </label>
            <Input
              type="date"
              value={filters.endDate}
              onChange={(e) => updateFilters({ endDate: e.target.value })}
            />
          </div>
          <div className="flex items-end gap-2">
            <Button variant="outline" onClick={clearFilters}>
              Clear Filters
            </Button>
          </div>
        </div>
      </Card>

      {/* Audit Logs Table */}
      <Card>
        <Table
          data={auditLogs}
          columns={columns}
          loading={loading}
          error={error}
          onRefresh={loadAuditLogs}
        />
      </Card>
    </div>
  );
};

export default AuditLogPage;











































