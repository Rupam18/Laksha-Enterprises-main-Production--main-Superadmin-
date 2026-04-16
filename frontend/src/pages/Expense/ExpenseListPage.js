import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Table,
  Button,
  Input,
  Select,
  Card,
  LoadingSpinner,
} from '../../components/common';
import { SearchableSelect, DatePicker } from '../../components/forms';

const ExpenseListPage = () => {
  const navigate = useNavigate();
  const [expenses, setExpenses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({
    search: '',
    category: '',
    status: '',
    dateRange: '',
    amountRange: '',
  });
  const [selectedRows, setSelectedRows] = useState([]);

  // Mock data - in real app, this would come from API
  useEffect(() => {
    const fetchExpenses = async () => {
      setLoading(true);

      // Simulate API call
      setTimeout(() => {
        setExpenses([
          {
            id: 'EXP001',
            date: '2024-01-15',
            category: 'Feed & Nutrition',
            description: 'Premium poultry feed - 50 bags',
            amount: 1250.0,
            vendor: 'Feed Supply Co.',
            status: 'approved',
            paymentStatus: 'paid',
            receiptNumber: 'REC-2024-001',
            notes: 'Monthly feed supply for organic chickens',
            impactOnProfit: -1250.0,
            taxDeductible: true,
          },
          {
            id: 'EXP002',
            date: '2024-01-14',
            category: 'Veterinary & Healthcare',
            description: 'Vaccination program - Q1 2024',
            amount: 450.0,
            vendor: 'Animal Health Clinic',
            status: 'approved',
            paymentStatus: 'pending',
            receiptNumber: 'REC-2024-002',
            notes: 'Quarterly vaccination for entire flock',
            impactOnProfit: -450.0,
            taxDeductible: true,
          },
          {
            id: 'EXP003',
            date: '2024-01-13',
            category: 'Equipment & Maintenance',
            description: 'Incubator repair and maintenance',
            amount: 320.0,
            vendor: 'Equipment Services Inc.',
            status: 'approved',
            paymentStatus: 'paid',
            receiptNumber: 'REC-2024-003',
            notes: 'Emergency repair for main incubator unit',
            impactOnProfit: -320.0,
            taxDeductible: true,
          },
          {
            id: 'EXP004',
            date: '2024-01-12',
            category: 'Utilities',
            description: 'Electricity bill - December 2023',
            amount: 680.0,
            vendor: 'Power Company',
            status: 'approved',
            paymentStatus: 'paid',
            receiptNumber: 'REC-2024-004',
            notes: 'Monthly electricity for farm operations',
            impactOnProfit: -680.0,
            taxDeductible: true,
          },
          {
            id: 'EXP005',
            date: '2024-01-11',
            category: 'Labor & Wages',
            description: 'Farm worker wages - Week 2',
            amount: 1200.0,
            vendor: 'Farm Staff',
            status: 'approved',
            paymentStatus: 'paid',
            receiptNumber: 'PAY-2024-005',
            notes: 'Weekly wages for 3 farm workers',
            impactOnProfit: -1200.0,
            taxDeductible: true,
          },
          {
            id: 'EXP006',
            date: '2024-01-10',
            category: 'Transportation',
            description: 'Fuel for delivery trucks',
            amount: 180.0,
            vendor: 'Gas Station',
            status: 'pending',
            paymentStatus: 'pending',
            receiptNumber: 'REC-2024-006',
            notes: 'Fuel for customer deliveries',
            impactOnProfit: -180.0,
            taxDeductible: true,
          },
          {
            id: 'EXP007',
            date: '2024-01-09',
            category: 'Insurance',
            description: 'Farm insurance premium - Q1 2024',
            amount: 850.0,
            vendor: 'Insurance Company',
            status: 'approved',
            paymentStatus: 'paid',
            receiptNumber: 'INS-2024-001',
            notes: 'Quarterly farm and livestock insurance',
            impactOnProfit: -850.0,
            taxDeductible: true,
          },
          {
            id: 'EXP008',
            date: '2024-01-08',
            category: 'Marketing & Advertising',
            description: 'Local newspaper advertisement',
            amount: 120.0,
            vendor: 'Local News',
            status: 'rejected',
            paymentStatus: 'cancelled',
            receiptNumber: 'ADV-2024-001',
            notes: 'Advertisement rejected due to budget constraints',
            impactOnProfit: 0.0,
            taxDeductible: false,
          },
        ]);
        setLoading(false);
      }, 1000);
    };

    fetchExpenses();
  }, []);

  const categoryOptions = [
    { value: '', label: 'All Categories' },
    { value: 'Feed & Nutrition', label: 'Feed & Nutrition' },
    { value: 'Veterinary & Healthcare', label: 'Veterinary & Healthcare' },
    { value: 'Equipment & Maintenance', label: 'Equipment & Maintenance' },
    { value: 'Utilities', label: 'Utilities' },
    { value: 'Labor & Wages', label: 'Labor & Wages' },
    { value: 'Transportation', label: 'Transportation' },
    { value: 'Insurance', label: 'Insurance' },
    { value: 'Marketing & Advertising', label: 'Marketing & Advertising' },
    { value: 'Office & Administrative', label: 'Office & Administrative' },
    { value: 'Other', label: 'Other' },
  ];

  const statusOptions = [
    { value: '', label: 'All Statuses' },
    { value: 'pending', label: 'Pending' },
    { value: 'approved', label: 'Approved' },
    { value: 'rejected', label: 'Rejected' },
  ];

  const dateRangeOptions = [
    { value: '', label: 'All Time' },
    { value: 'today', label: 'Today' },
    { value: 'week', label: 'This Week' },
    { value: 'month', label: 'This Month' },
    { value: 'quarter', label: 'This Quarter' },
    { value: 'year', label: 'This Year' },
  ];

  const amountRangeOptions = [
    { value: '', label: 'All Amounts' },
    { value: 'small', label: 'Under $100' },
    { value: 'medium', label: '$100 - $500' },
    { value: 'large', label: '$500 - $1000' },
    { value: 'xlarge', label: 'Over $1000' },
  ];

  const getStatusBadge = status => {
    const statusClasses = {
      approved: 'bg-green-100 text-green-800',
      pending: 'bg-yellow-100 text-yellow-800',
      rejected: 'bg-red-100 text-red-800',
    };

    return (
      <span
        className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${statusClasses[status]}`}
      >
        {status.charAt(0).toUpperCase() + status.slice(1)}
      </span>
    );
  };

  const getPaymentStatusBadge = status => {
    const statusClasses = {
      paid: 'bg-green-100 text-green-800',
      pending: 'bg-yellow-100 text-yellow-800',
      cancelled: 'bg-gray-100 text-gray-800',
    };

    return (
      <span
        className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${statusClasses[status]}`}
      >
        {status.charAt(0).toUpperCase() + status.slice(1)}
      </span>
    );
  };

  const getCategoryColor = category => {
    const categoryColors = {
      'Feed & Nutrition': 'bg-green-100 text-green-800',
      'Veterinary & Healthcare': 'bg-blue-100 text-blue-800',
      'Equipment & Maintenance': 'bg-purple-100 text-purple-800',
      Utilities: 'bg-yellow-100 text-yellow-800',
      'Labor & Wages': 'bg-indigo-100 text-indigo-800',
      Transportation: 'bg-orange-100 text-orange-800',
      Insurance: 'bg-pink-100 text-pink-800',
      'Marketing & Advertising': 'bg-red-100 text-red-800',
      'Office & Administrative': 'bg-gray-100 text-gray-800',
      Other: 'bg-gray-100 text-gray-800',
    };

    return categoryColors[category] || 'bg-gray-100 text-gray-800';
  };

  const formatCurrency = amount => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
    }).format(amount);
  };

  const formatDate = dateString => {
    return new Date(dateString).toLocaleDateString();
  };

  const columns = [
    {
      key: 'id',
      title: 'Expense ID',
      sortable: true,
      render: value => (
        <span className="font-medium text-blue-600 hover:text-blue-800 cursor-pointer">
          {value}
        </span>
      ),
    },
    {
      key: 'date',
      title: 'Date',
      sortable: true,
      render: value => formatDate(value),
    },
    {
      key: 'category',
      title: 'Category',
      sortable: true,
      render: value => (
        <span
          className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getCategoryColor(value)}`}
        >
          {value}
        </span>
      ),
    },
    {
      key: 'description',
      title: 'Description',
      render: (value, row) => (
        <div>
          <div className="text-sm text-gray-900">{value}</div>
          <div className="text-xs text-gray-500">{row.vendor}</div>
        </div>
      ),
    },
    {
      key: 'amount',
      title: 'Amount',
      sortable: true,
      render: value => (
        <span className="font-semibold text-red-600">
          {formatCurrency(value)}
        </span>
      ),
    },
    {
      key: 'status',
      title: 'Status',
      sortable: true,
      render: value => getStatusBadge(value),
    },
    {
      key: 'paymentStatus',
      title: 'Payment',
      sortable: true,
      render: value => getPaymentStatusBadge(value),
    },
    {
      key: 'taxDeductible',
      title: 'Tax Deductible',
      render: value => (
        <span
          className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
            value ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'
          }`}
        >
          {value ? 'Yes' : 'No'}
        </span>
      ),
    },
    {
      key: 'actions',
      title: 'Actions',
      render: (_, row) => (
        <div className="flex items-center space-x-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => navigate(`/expenses/${row.id}`)}
          >
            View
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => navigate(`/expenses/${row.id}/edit`)}
          >
            Edit
          </Button>
        </div>
      ),
    },
  ];

  const handleFilterChange = (key, value) => {
    setFilters(prev => ({ ...prev, [key]: value }));
  };

  const handleBulkAction = action => {
    console.log(`Bulk action: ${action}`, selectedRows);
    // Implement bulk actions here
  };

  const filteredExpenses = expenses.filter(expense => {
    if (
      filters.search &&
      !expense.description
        .toLowerCase()
        .includes(filters.search.toLowerCase()) &&
      !expense.vendor.toLowerCase().includes(filters.search.toLowerCase()) &&
      !expense.id.toLowerCase().includes(filters.search.toLowerCase())
    ) {
      return false;
    }
    if (filters.category && expense.category !== filters.category) {
      return false;
    }
    if (filters.status && expense.status !== filters.status) {
      return false;
    }
    if (filters.amountRange) {
      if (filters.amountRange === 'small' && expense.amount >= 100)
        return false;
      if (
        filters.amountRange === 'medium' &&
        (expense.amount < 100 || expense.amount > 500)
      )
        return false;
      if (
        filters.amountRange === 'large' &&
        (expense.amount < 500 || expense.amount > 1000)
      )
        return false;
      if (filters.amountRange === 'xlarge' && expense.amount <= 1000)
        return false;
    }
    return true;
  });

  // Calculate summary statistics
  const totalExpenses = filteredExpenses.reduce(
    (sum, expense) => sum + expense.amount,
    0
  );
  const approvedExpenses = filteredExpenses
    .filter(e => e.status === 'approved')
    .reduce((sum, e) => sum + e.amount, 0);
  const pendingExpenses = filteredExpenses
    .filter(e => e.status === 'pending')
    .reduce((sum, e) => sum + e.amount, 0);
  const taxDeductibleExpenses = filteredExpenses
    .filter(e => e.taxDeductible && e.status === 'approved')
    .reduce((sum, e) => sum + e.amount, 0);

  // Category breakdown
  const categoryBreakdown = categoryOptions
    .slice(1)
    .map(category => {
      const categoryExpenses = filteredExpenses.filter(
        e => e.category === category.value && e.status === 'approved'
      );
      const total = categoryExpenses.reduce((sum, e) => sum + e.amount, 0);
      return {
        category: category.label,
        total,
        count: categoryExpenses.length,
        percentage: totalExpenses > 0 ? (total / approvedExpenses) * 100 : 0,
      };
    })
    .filter(item => item.total > 0)
    .sort((a, b) => b.total - a.total);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Expenses</h1>
          <p className="mt-2 text-gray-600">
            Track and manage your poultry farm expenses and their impact on
            profitability
          </p>
        </div>
        <Button variant="primary" onClick={() => navigate('/expenses/new')}>
          New Expense
        </Button>
      </div>

      {/* Summary Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card className="p-4">
          <div className="text-center">
            <p className="text-2xl font-bold text-red-600">
              {formatCurrency(totalExpenses)}
            </p>
            <p className="text-sm text-gray-600">Total Expenses</p>
          </div>
        </Card>
        <Card className="p-4">
          <div className="text-center">
            <p className="text-2xl font-bold text-orange-600">
              {formatCurrency(approvedExpenses)}
            </p>
            <p className="text-sm text-gray-600">Approved Expenses</p>
          </div>
        </Card>
        <Card className="p-4">
          <div className="text-center">
            <p className="text-2xl font-bold text-yellow-600">
              {formatCurrency(pendingExpenses)}
            </p>
            <p className="text-sm text-gray-600">Pending Approval</p>
          </div>
        </Card>
        <Card className="p-4">
          <div className="text-center">
            <p className="text-2xl font-bold text-green-600">
              {formatCurrency(taxDeductibleExpenses)}
            </p>
            <p className="text-sm text-gray-600">Tax Deductible</p>
          </div>
        </Card>
      </div>

      {/* Filters */}
      <Card className="p-4">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
          <Input
            placeholder="Search expenses..."
            value={filters.search}
            onChange={e => handleFilterChange('search', e.target.value)}
          />
          <SearchableSelect
            options={categoryOptions}
            value={filters.category}
            onChange={value => handleFilterChange('category', value)}
            placeholder="Filter by category"
            searchable
          />
          <Select
            options={statusOptions}
            value={filters.status}
            onChange={value => handleFilterChange('status', value)}
            placeholder="Filter by status"
          />
          <Select
            options={amountRangeOptions}
            value={filters.amountRange}
            onChange={value => handleFilterChange('amountRange', value)}
            placeholder="Filter by amount"
          />
          <Select
            options={dateRangeOptions}
            value={filters.dateRange}
            onChange={value => handleFilterChange('dateRange', value)}
            placeholder="Filter by date"
          />
        </div>
      </Card>

      {/* Bulk Actions */}
      {selectedRows.length > 0 && (
        <Card className="p-4">
          <div className="flex items-center justify-between">
            <span className="text-sm text-gray-600">
              {selectedRows.length} expense(s) selected
            </span>
            <div className="flex items-center space-x-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => handleBulkAction('export')}
              >
                Export
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => handleBulkAction('approve')}
              >
                Approve
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => handleBulkAction('reject')}
              >
                Reject
              </Button>
            </div>
          </div>
        </Card>
      )}

      {/* Table */}
      <Card>
        <Table
          data={filteredExpenses}
          columns={columns}
          loading={loading}
          sortable
          pagination
          pageSize={10}
          selectable
          selectedRows={selectedRows}
          onRowSelect={setSelectedRows}
          onRowClick={row => navigate(`/expenses/${row.id}`)}
          emptyMessage="No expenses found. Add your first expense to get started."
        />
      </Card>

      {/* Analytics */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Category Breakdown */}
        <Card className="p-6">
          <h3 className="text-lg font-medium text-gray-900 mb-4">
            Expense Categories
          </h3>
          <div className="space-y-4">
            {categoryBreakdown.slice(0, 6).map(item => (
              <div
                key={item.category}
                className="flex items-center justify-between"
              >
                <div className="flex-1">
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-sm font-medium text-gray-900">
                      {item.category}
                    </span>
                    <span className="text-sm text-gray-500">
                      {formatCurrency(item.total)}
                    </span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div
                      className="bg-blue-500 h-2 rounded-full"
                      style={{ width: `${item.percentage}%` }}
                    ></div>
                  </div>
                  <div className="flex items-center justify-between mt-1">
                    <span className="text-xs text-gray-500">
                      {item.count} expenses
                    </span>
                    <span className="text-xs text-gray-500">
                      {item.percentage.toFixed(1)}%
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </Card>

        {/* Expense Trends */}
        <Card className="p-6">
          <h3 className="text-lg font-medium text-gray-900 mb-4">
            Expense Impact Analysis
          </h3>
          <div className="space-y-4">
            <div className="bg-red-50 border border-red-200 rounded-lg p-4">
              <h4 className="text-sm font-medium text-red-900 mb-2">
                Total Expense Impact
              </h4>
              <p className="text-2xl font-bold text-red-600">
                {formatCurrency(approvedExpenses)}
              </p>
              <p className="text-xs text-red-700 mt-1">
                Direct reduction in profit margin
              </p>
            </div>

            <div className="bg-green-50 border border-green-200 rounded-lg p-4">
              <h4 className="text-sm font-medium text-green-900 mb-2">
                Tax Benefits
              </h4>
              <p className="text-2xl font-bold text-green-600">
                {formatCurrency(taxDeductibleExpenses)}
              </p>
              <p className="text-xs text-green-700 mt-1">
                Potential tax deductions (consult tax advisor)
              </p>
            </div>

            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
              <h4 className="text-sm font-medium text-blue-900 mb-2">
                Average Daily Expense
              </h4>
              <p className="text-2xl font-bold text-blue-600">
                {formatCurrency(approvedExpenses / 30)}
              </p>
              <p className="text-xs text-blue-700 mt-1">
                Based on approved expenses this month
              </p>
            </div>

            <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
              <h4 className="text-sm font-medium text-yellow-900 mb-2">
                Pending Approvals
              </h4>
              <p className="text-2xl font-bold text-yellow-600">
                {filteredExpenses.filter(e => e.status === 'pending').length}
              </p>
              <p className="text-xs text-yellow-700 mt-1">
                Expenses awaiting approval
              </p>
            </div>
          </div>
        </Card>
      </div>

      {/* Monthly Comparison */}
      <Card className="p-6">
        <h3 className="text-lg font-medium text-gray-900 mb-4">
          Expense Performance Metrics
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <div className="text-center">
            <p className="text-3xl font-bold text-gray-900">
              {filteredExpenses.length}
            </p>
            <p className="text-sm text-gray-600 mt-1">Total Transactions</p>
          </div>
          <div className="text-center">
            <p className="text-3xl font-bold text-blue-600">
              {formatCurrency(
                filteredExpenses.length > 0
                  ? approvedExpenses /
                      filteredExpenses.filter(e => e.status === 'approved')
                        .length
                  : 0
              )}
            </p>
            <p className="text-sm text-gray-600 mt-1">Average Expense</p>
          </div>
          <div className="text-center">
            <p className="text-3xl font-bold text-green-600">
              {(
                (filteredExpenses.filter(
                  e => e.taxDeductible && e.status === 'approved'
                ).length /
                  filteredExpenses.filter(e => e.status === 'approved')
                    .length) *
                  100 || 0
              ).toFixed(0)}
              %
            </p>
            <p className="text-sm text-gray-600 mt-1">Tax Deductible Rate</p>
          </div>
          <div className="text-center">
            <p className="text-3xl font-bold text-purple-600">
              {categoryBreakdown.length}
            </p>
            <p className="text-sm text-gray-600 mt-1">Active Categories</p>
          </div>
        </div>
      </Card>
    </div>
  );
};

export default ExpenseListPage;
