import { formatCurrency, formatDate } from './helpers';
import { PAYMENT_STATUS, EXPENSE_CATEGORIES, USER_ROLES } from './constants';

/**
 * Format payment status for display
 * @param {string} status - Payment status
 * @returns {Object} Formatted status with color and text
 */
export const formatPaymentStatus = status => {
  const statusMap = {
    [PAYMENT_STATUS.PAID]: {
      text: 'Paid',
      color: 'text-green-600',
      bgColor: 'bg-green-100',
      badge: 'success',
    },
    [PAYMENT_STATUS.PARTIAL]: {
      text: 'Partial',
      color: 'text-yellow-600',
      bgColor: 'bg-yellow-100',
      badge: 'warning',
    },
    [PAYMENT_STATUS.PENDING]: {
      text: 'Pending',
      color: 'text-red-600',
      bgColor: 'bg-red-100',
      badge: 'danger',
    },
  };

  return (
    statusMap[status] || {
      text: 'Unknown',
      color: 'text-gray-600',
      bgColor: 'bg-gray-100',
      badge: 'secondary',
    }
  );
};

/**
 * Format expense category for display
 * @param {string} category - Expense category
 * @returns {string} Formatted category
 */
export const formatExpenseCategory = category => {
  const categoryMap = {
    [EXPENSE_CATEGORIES.FUEL]: 'Fuel',
    [EXPENSE_CATEGORIES.MAINTENANCE]: 'Maintenance',
    [EXPENSE_CATEGORIES.FEED]: 'Feed',
    [EXPENSE_CATEGORIES.LABOUR]: 'Labour',
    [EXPENSE_CATEGORIES.MISCELLANEOUS]: 'Miscellaneous',
  };

  return categoryMap[category] || category;
};

/**
 * Format user role for display
 * @param {string} role - User role
 * @returns {Object} Formatted role with color and text
 */
export const formatUserRole = role => {
  const roleMap = {
    [USER_ROLES.ADMIN]: {
      text: 'Administrator',
      color: 'text-purple-600',
      bgColor: 'bg-purple-100',
    },
    [USER_ROLES.ACCOUNTANT]: {
      text: 'Accountant',
      color: 'text-blue-600',
      bgColor: 'bg-blue-100',
    },
    [USER_ROLES.STAFF]: {
      text: 'Staff',
      color: 'text-green-600',
      bgColor: 'bg-green-100',
    },
  };

  return (
    roleMap[role] || {
      text: 'Unknown',
      color: 'text-gray-600',
      bgColor: 'bg-gray-100',
    }
  );
};

/**
 * Format number with thousand separators
 * @param {number} num - Number to format
 * @returns {string} Formatted number
 */
export const formatNumber = num => {
  if (num === null || num === undefined) return '0';
  return new Intl.NumberFormat('en-IN').format(num);
};

/**
 * Format weight with unit
 * @param {number} weight - Weight in kg
 * @returns {string} Formatted weight
 */
export const formatWeight = weight => {
  if (weight === null || weight === undefined) return '0 kg';
  return `${formatNumber(weight)} kg`;
};

/**
 * Format percentage
 * @param {number} percentage - Percentage value
 * @param {number} decimals - Number of decimal places
 * @returns {string} Formatted percentage
 */
export const formatPercentage = (percentage, decimals = 2) => {
  if (percentage === null || percentage === undefined) return '0%';
  return `${percentage.toFixed(decimals)}%`;
};

/**
 * Format file size
 * @param {number} bytes - File size in bytes
 * @returns {string} Formatted file size
 */
export const formatFileSize = bytes => {
  if (bytes === 0) return '0 Bytes';

  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));

  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
};

/**
 * Format address for display
 * @param {Object} address - Address object
 * @returns {string} Formatted address
 */
export const formatAddress = address => {
  if (!address) return '';

  const { street, city, state, pincode } = address;
  const parts = [street, city, state, pincode].filter(Boolean);

  return parts.join(', ');
};

/**
 * Format phone number for display
 * @param {string} phone - Phone number
 * @returns {string} Formatted phone number
 */
export const formatPhoneNumber = phone => {
  if (!phone) return '';

  // Format as +91 XXXXX XXXXX
  const cleaned = phone.replace(/\D/g, '');
  if (cleaned.length === 10) {
    return `+91 ${cleaned.slice(0, 5)} ${cleaned.slice(5)}`;
  }

  return phone;
};

/**
 * Format table data for export
 * @param {Array} data - Array of objects
 * @param {Array} columns - Column definitions
 * @returns {Array} Formatted data for export
 */
export const formatForExport = (data, columns) => {
  return data.map(row => {
    const formattedRow = {};
    columns.forEach(col => {
      let value = row[col.key];

      // Apply formatting based on column type
      switch (col.type) {
        case 'currency':
          value = formatCurrency(value);
          break;
        case 'date':
          value = formatDate(value);
          break;
        case 'number':
          value = formatNumber(value);
          break;
        case 'percentage':
          value = formatPercentage(value);
          break;
        case 'weight':
          value = formatWeight(value);
          break;
        default:
          value = value || '';
      }

      formattedRow[col.header] = value;
    });
    return formattedRow;
  });
};
