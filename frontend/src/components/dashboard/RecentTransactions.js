import React from 'react';
import PropTypes from 'prop-types';
import { Card, Button, LoadingSpinner } from '../common';

const RecentTransactions = ({
  transactions = [],
  loading = false,
  onViewAll,
  className = '',
}) => {
  const getTransactionIcon = (type, icon, color) => {
    // If custom icon and color are provided, use them
    if (icon && color) {
      return (
        <div className="w-10 h-10 rounded-full flex items-center justify-center text-white font-bold text-lg" style={{ backgroundColor: color }}>
          {icon}
        </div>
      );
    }

    // Fallback to original logic
    switch (type) {
      case 'purchase':
        return (
          <div className="w-10 h-10 bg-red-100 rounded-full flex items-center justify-center">
            <span className="text-red-600 text-lg">📦</span>
          </div>
        );
      case 'wholesale_sale':
        return (
          <div className="w-10 h-10 bg-green-100 rounded-full flex items-center justify-center">
            <span className="text-green-600 text-lg">🏪</span>
          </div>
        );
      case 'retail_sale':
        return (
          <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
            <span className="text-blue-600 text-lg">🛒</span>
          </div>
        );
      case 'sale':
        return (
          <div className="w-10 h-10 bg-green-100 rounded-full flex items-center justify-center">
            <span className="text-green-700 text-lg">💰</span>
          </div>
        );
      case 'expense':
        return (
          <div className="w-10 h-10 bg-red-100 rounded-full flex items-center justify-center">
            <span className="text-red-600 text-lg">💸</span>
          </div>
        );
      default:
        return (
          <div className="w-10 h-10 bg-gray-100 rounded-full flex items-center justify-center">
            <span className="text-gray-600 text-lg">📄</span>
          </div>
        );
    }
  };

  const getStatusBadge = status => {
    const statusClasses = {
      completed: 'bg-green-100 text-green-800',
      pending: 'bg-yellow-100 text-yellow-800',
      cancelled: 'bg-red-100 text-red-800',
      draft: 'bg-gray-100 text-gray-800',
    };

    return (
      <span
        className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${statusClasses[status] || statusClasses.draft}`}
      >
        {status}
      </span>
    );
  };

  const formatAmount = (amount, type) => {
    const formattedAmount = new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      minimumFractionDigits: 0,
      maximumFractionDigits: 2,
    }).format(Math.abs(amount || 0));

    if (type === 'expense' || type === 'purchase') {
      return { amount: formattedAmount, color: 'text-red-600', prefix: '-' };
    } else if (type === 'sale' || type === 'wholesale_sale' || type === 'retail_sale') {
      return { amount: formattedAmount, color: 'text-green-600', prefix: '+' };
    }
    return { amount: formattedAmount, color: 'text-gray-900', prefix: '' };
  };

  const formatDate = dateString => {
    const date = new Date(dateString);
    const now = new Date();
    const diffTime = Math.abs(now - date);
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

    if (diffDays === 1) {
      return 'Today';
    } else if (diffDays === 2) {
      return 'Yesterday';
    } else if (diffDays <= 7) {
      return `${diffDays - 1} days ago`;
    } else {
      return date.toLocaleDateString();
    }
  };

  if (loading) {
    return (
      <Card className={className} title="Recent Activity">
        <div className="flex justify-center py-8">
          <LoadingSpinner size="md" text="Loading recent activity..." />
        </div>
      </Card>
    );
  }

  return (
    <Card
      className={className}
      title="Recent Activity"
      actions={
        onViewAll && (
          <Button variant="outline" size="sm" onClick={onViewAll}>
            View All
          </Button>
        )
      }
    >
      {transactions.length === 0 ? (
        <div className="text-center py-8">
          <div className="w-16 h-16 mx-auto bg-gray-100 rounded-full flex items-center justify-center mb-4">
            <span className="text-gray-400 text-2xl">📊</span>
          </div>
          <h3 className="mt-2 text-sm font-medium text-gray-900">
            No recent activity
          </h3>
          <p className="mt-1 text-sm text-gray-500">
            Your recent purchases and sales will appear here.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {transactions.map(transaction => {
            const amountInfo = formatAmount(transaction.amount, transaction.type);
            return (
              <div
                key={transaction.id}
                className="flex items-center justify-between p-4 bg-white border border-gray-200 rounded-lg hover:shadow-md transition-all duration-200 hover:border-gray-300"
              >
                <div className="flex items-center space-x-4">
                  {getTransactionIcon(transaction.type, transaction.icon, transaction.color)}
                  <div className="flex-1">
                    <div className="flex items-center space-x-2">
                      <p className="text-sm font-semibold text-gray-900">
                        {transaction.description}
                      </p>
                      {transaction.category && (
                        <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-800">
                          {transaction.category}
                        </span>
                      )}
                    </div>
                    <div className="flex items-center space-x-3 mt-1">
                      <p className="text-xs text-gray-500">
                        {formatDate(transaction.date)}
                      </p>
                      {transaction.vendor && (
                        <p className="text-xs text-gray-600 font-medium">
                          • {transaction.vendor}
                        </p>
                      )}
                      {transaction.status && getStatusBadge(transaction.status)}
                    </div>
                  </div>
                </div>

                <div className="text-right">
                  <p className={`text-sm font-bold ${amountInfo.color}`}>
                    {amountInfo.prefix}{amountInfo.amount}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </Card>
  );
};

RecentTransactions.propTypes = {
  transactions: PropTypes.arrayOf(
    PropTypes.shape({
      id: PropTypes.oneOfType([PropTypes.string, PropTypes.number]).isRequired,
      type: PropTypes.oneOf(['purchase', 'sale', 'expense', 'wholesale_sale', 'retail_sale']).isRequired,
      description: PropTypes.string,
      amount: PropTypes.number.isRequired,
      date: PropTypes.string.isRequired,
      status: PropTypes.oneOf(['completed', 'pending', 'cancelled', 'draft']),
      vendor: PropTypes.string,
      category: PropTypes.string,
      icon: PropTypes.string,
      color: PropTypes.string,
    })
  ),
  loading: PropTypes.bool,
  onViewAll: PropTypes.func,
  className: PropTypes.string,
};

export default RecentTransactions;
