import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Card, Button, LoadingSpinner } from '../../components/common';
import { ConfirmModal } from '../../components/common';

const ExpenseDetailPage = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const [expense, setExpense] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [deleting, setDeleting] = useState(false);

  // Load expense data
  useEffect(() => {
    const fetchExpense = async () => {
      setLoading(true);

      // Simulate API call
      setTimeout(() => {
        setExpense({
          id: 'EXP001',
          date: '2024-01-15',
          category: 'Feed & Nutrition',
          description:
            'Premium poultry feed - 50 bags of organic chicken feed for improved egg production and bird health',
          amount: 1250.0,
          vendor: {
            name: 'Feed Supply Co.',
            email: 'orders@feedsupply.com',
            phone: '+1 (555) 123-4567',
            address: '789 Supply Street, Farm District, State 12345',
          },
          status: 'approved',
          paymentStatus: 'paid',
          paymentMethod: 'Bank Transfer',
          receiptNumber: 'REC-2024-001',
          notes:
            'Monthly feed supply for organic chickens. High-quality feed for better egg production. Delivered on time and in excellent condition.',
          taxDeductible: true,
          receiptFiles: [
            {
              id: '1',
              name: 'receipt-EXP001.pdf',
              size: 245760,
              type: 'application/pdf',
              url: '/mock/receipt-EXP001.pdf',
              uploadedAt: '2024-01-15T10:30:00Z',
            },
            {
              id: '2',
              name: 'delivery-confirmation.jpg',
              size: 156432,
              type: 'image/jpeg',
              url: '/mock/delivery-confirmation.jpg',
              uploadedAt: '2024-01-15T14:45:00Z',
            },
          ],
          impactOnProfit: -1250.0,
          estimatedTaxSavings: 312.5,
          netImpact: -937.5,
          createdAt: '2024-01-15T09:00:00Z',
          updatedAt: '2024-01-15T15:30:00Z',
          createdBy: 'John Doe',
          approvedBy: 'Jane Smith',
          approvedAt: '2024-01-15T11:00:00Z',
        });
        setLoading(false);
      }, 1000);
    };

    fetchExpense();
  }, [id]);

  const getStatusBadge = status => {
    const statusClasses = {
      approved: 'bg-green-100 text-green-800',
      pending: 'bg-yellow-100 text-yellow-800',
      rejected: 'bg-red-100 text-red-800',
    };

    return (
      <span
        className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium ${statusClasses[status]}`}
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
        className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium ${statusClasses[status]}`}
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
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  const formatDateTime = dateString => {
    return new Date(dateString).toLocaleString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const formatFileSize = bytes => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const getFileIcon = file => {
    if (file.type.startsWith('image/')) {
      return (
        <svg
          className="w-8 h-8 text-blue-500"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"
          />
        </svg>
      );
    } else if (file.type === 'application/pdf') {
      return (
        <svg
          className="w-8 h-8 text-red-500"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M7 21h10a2 2 0 002-2V9.414a1 1 0 00-.293-.707l-5.414-5.414A1 1 0 0012.586 3H7a2 2 0 00-2 2v14a2 2 0 002 2z"
          />
        </svg>
      );
    } else {
      return (
        <svg
          className="w-8 h-8 text-gray-500"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
          />
        </svg>
      );
    }
  };

  const handleEdit = () => {
    navigate(`/expenses/${id}/edit`);
  };

  const handleDelete = async () => {
    setDeleting(true);

    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 2000));

      // Navigate back to list
      navigate('/expenses');
    } catch (error) {
      console.error('Error deleting expense:', error);
    } finally {
      setDeleting(false);
      setShowDeleteModal(false);
    }
  };

  const handleDuplicate = () => {
    // Navigate to new expense form with pre-filled data
    navigate('/expenses/new', { state: { duplicateFrom: expense } });
  };

  const handleApprove = () => {
    // Approve expense
    console.log('Approve expense:', expense.id);
  };

  const handleReject = () => {
    // Reject expense
    console.log('Reject expense:', expense.id);
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-96">
        <LoadingSpinner size="lg" text="Loading expense details..." />
      </div>
    );
  }

  if (!expense) {
    return (
      <div className="text-center py-12">
        <h2 className="text-2xl font-bold text-gray-900">Expense Not Found</h2>
        <p className="mt-2 text-gray-600">
          The expense you're looking for doesn't exist.
        </p>
        <Button
          variant="primary"
          className="mt-4"
          onClick={() => navigate('/expenses')}
        >
          Back to Expenses
        </Button>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <div className="flex items-center space-x-3">
            <h1 className="text-2xl font-bold text-gray-900">
              Expense {expense.id}
            </h1>
            {getStatusBadge(expense.status)}
            <span
              className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium ${getCategoryColor(expense.category)}`}
            >
              {expense.category}
            </span>
          </div>
          <p className="mt-2 text-gray-600">
            Created on {formatDate(expense.date)} • Last updated{' '}
            {formatDateTime(expense.updatedAt)}
          </p>
        </div>

        <div className="flex items-center space-x-3">
          <Button variant="outline" onClick={() => navigate('/expenses')}>
            Back to List
          </Button>
          <Button variant="outline" onClick={handleDuplicate}>
            Duplicate
          </Button>
          {expense.status === 'pending' && (
            <>
              <Button variant="success" onClick={handleApprove}>
                Approve
              </Button>
              <Button variant="danger" onClick={handleReject}>
                Reject
              </Button>
            </>
          )}
          <Button variant="outline" onClick={handleEdit}>
            Edit
          </Button>
          <Button variant="danger" onClick={() => setShowDeleteModal(true)}>
            Delete
          </Button>
        </div>
      </div>

      {/* Expense Overview */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="lg:col-span-2">
          <div className="px-6 py-4 border-b border-gray-200">
            <h3 className="text-lg font-medium text-gray-900">
              Expense Details
            </h3>
          </div>
          <div className="px-6 py-4 space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-500">
                  Expense Date
                </label>
                <p className="mt-1 text-sm text-gray-900">
                  {formatDate(expense.date)}
                </p>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-500">
                  Amount
                </label>
                <p className="mt-1 text-xl font-bold text-red-600">
                  {formatCurrency(expense.amount)}
                </p>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-500">
                Description
              </label>
              <p className="mt-1 text-sm text-gray-900">
                {expense.description}
              </p>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-500">
                  Payment Method
                </label>
                <p className="mt-1 text-sm text-gray-900">
                  {expense.paymentMethod}
                </p>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-500">
                  Receipt Number
                </label>
                <p className="mt-1 text-sm text-gray-900">
                  {expense.receiptNumber}
                </p>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-500">
                Payment Status
              </label>
              <div className="mt-1">
                {getPaymentStatusBadge(expense.paymentStatus)}
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-500">
                Tax Deductible
              </label>
              <div className="mt-1">
                <span
                  className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                    expense.taxDeductible
                      ? 'bg-green-100 text-green-800'
                      : 'bg-gray-100 text-gray-800'
                  }`}
                >
                  {expense.taxDeductible ? 'Yes' : 'No'}
                </span>
              </div>
            </div>

            {expense.notes && (
              <div>
                <label className="block text-sm font-medium text-gray-500">
                  Notes
                </label>
                <p className="mt-1 text-sm text-gray-900 whitespace-pre-wrap">
                  {expense.notes}
                </p>
              </div>
            )}
          </div>
        </Card>

        {/* Vendor Information */}
        <Card>
          <div className="px-6 py-4 border-b border-gray-200">
            <h3 className="text-lg font-medium text-gray-900">
              Vendor Information
            </h3>
          </div>
          <div className="px-6 py-4 space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-500">
                Vendor Name
              </label>
              <p className="mt-1 text-sm font-semibold text-gray-900">
                {expense.vendor.name}
              </p>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-500">
                Email
              </label>
              <p className="mt-1 text-sm text-gray-900">
                <a
                  href={`mailto:${expense.vendor.email}`}
                  className="text-blue-600 hover:text-blue-800"
                >
                  {expense.vendor.email}
                </a>
              </p>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-500">
                Phone
              </label>
              <p className="mt-1 text-sm text-gray-900">
                <a
                  href={`tel:${expense.vendor.phone}`}
                  className="text-blue-600 hover:text-blue-800"
                >
                  {expense.vendor.phone}
                </a>
              </p>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-500">
                Address
              </label>
              <p className="mt-1 text-sm text-gray-900">
                {expense.vendor.address}
              </p>
            </div>
          </div>
        </Card>
      </div>

      {/* Financial Impact Analysis */}
      <Card>
        <div className="px-6 py-4 border-b border-gray-200">
          <h3 className="text-lg font-medium text-gray-900">
            Financial Impact Analysis
          </h3>
        </div>
        <div className="px-6 py-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="text-center p-4 bg-red-50 rounded-lg border border-red-200">
              <p className="text-2xl font-bold text-red-600">
                {formatCurrency(expense.impactOnProfit)}
              </p>
              <p className="text-sm text-gray-600">Direct Profit Impact</p>
              <p className="text-xs text-gray-500 mt-1">
                Immediate reduction in profit
              </p>
            </div>

            {expense.taxDeductible && (
              <div className="text-center p-4 bg-green-50 rounded-lg border border-green-200">
                <p className="text-2xl font-bold text-green-600">
                  {formatCurrency(expense.estimatedTaxSavings)}
                </p>
                <p className="text-sm text-gray-600">Est. Tax Savings</p>
                <p className="text-xs text-gray-500 mt-1">
                  Based on 25% tax rate
                </p>
              </div>
            )}

            <div className="text-center p-4 bg-blue-50 rounded-lg border border-blue-200">
              <p className="text-2xl font-bold text-blue-600">
                {formatCurrency(expense.netImpact)}
              </p>
              <p className="text-sm text-gray-600">Net Impact After Tax</p>
              <p className="text-xs text-gray-500 mt-1">
                Total cost after tax benefits
              </p>
            </div>
          </div>

          {expense.taxDeductible && (
            <div className="mt-6 p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
              <h4 className="text-sm font-medium text-yellow-900 mb-2">
                Tax Deduction Information
              </h4>
              <p className="text-sm text-yellow-800">
                This expense is marked as tax deductible. The estimated tax
                savings shown above are based on a 25% tax rate. Actual savings
                may vary based on your specific tax situation. Please consult
                with your tax advisor for accurate calculations.
              </p>
            </div>
          )}
        </div>
      </Card>

      {/* Receipt Files */}
      {expense.receiptFiles && expense.receiptFiles.length > 0 && (
        <Card>
          <div className="px-6 py-4 border-b border-gray-200">
            <h3 className="text-lg font-medium text-gray-900">
              Receipt & Documentation
            </h3>
          </div>
          <div className="px-6 py-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {expense.receiptFiles.map(file => (
                <div
                  key={file.id}
                  className="flex items-center p-4 bg-gray-50 rounded-lg border"
                >
                  <div className="flex-shrink-0 mr-4">{getFileIcon(file)}</div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-gray-900 truncate">
                      {file.name}
                    </p>
                    <p className="text-xs text-gray-500">
                      {formatFileSize(file.size)} • Uploaded{' '}
                      {formatDateTime(file.uploadedAt)}
                    </p>
                  </div>
                  <div className="flex-shrink-0 ml-4">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => window.open(file.url, '_blank')}
                    >
                      View
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </Card>
      )}

      {/* Approval History */}
      <Card>
        <div className="px-6 py-4 border-b border-gray-200">
          <h3 className="text-lg font-medium text-gray-900">
            Approval History
          </h3>
        </div>
        <div className="px-6 py-4">
          <div className="space-y-4">
            {expense.approvedBy && (
              <div className="flex items-start space-x-3">
                <div className="flex-shrink-0">
                  <div className="w-8 h-8 bg-green-100 rounded-full flex items-center justify-center">
                    <svg
                      className="w-4 h-4 text-green-600"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M5 13l4 4L19 7"
                      />
                    </svg>
                  </div>
                </div>
                <div className="flex-1">
                  <p className="text-sm text-gray-900">
                    Expense <span className="font-medium">approved</span> by{' '}
                    {expense.approvedBy}
                  </p>
                  <p className="text-xs text-gray-500">
                    {formatDateTime(expense.approvedAt)}
                  </p>
                </div>
              </div>
            )}

            <div className="flex items-start space-x-3">
              <div className="flex-shrink-0">
                <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                  <svg
                    className="w-4 h-4 text-blue-600"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M12 6v6m0 0v6m0-6h6m-6 0H6"
                    />
                  </svg>
                </div>
              </div>
              <div className="flex-1">
                <p className="text-sm text-gray-900">
                  Expense created by{' '}
                  <span className="font-medium">{expense.createdBy}</span>
                </p>
                <p className="text-xs text-gray-500">
                  {formatDateTime(expense.createdAt)}
                </p>
              </div>
            </div>
          </div>
        </div>
      </Card>

      {/* Delete Confirmation Modal */}
      <ConfirmModal
        isOpen={showDeleteModal}
        onClose={() => setShowDeleteModal(false)}
        onConfirm={handleDelete}
        title="Delete Expense"
        message={`Are you sure you want to delete expense ${expense.id}? This action cannot be undone.`}
        confirmText={deleting ? 'Deleting...' : 'Delete'}
        variant="danger"
      />
    </div>
  );
};

export default ExpenseDetailPage;
