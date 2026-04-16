/**
 * Expense related type definitions and data models
 */

import { ExpenseCategory } from './common';

/**
 * Expense data model
 * @typedef {Object} Expense
 * @property {string} id - Unique expense ID
 * @property {string} category - Expense category (FUEL, MAINTENANCE, FEED, LABOUR, MISCELLANEOUS)
 * @property {Date} date - Expense date
 * @property {string} description - Expense description
 * @property {number} amount - Expense amount
 * @property {Array<Object>} attachments - File attachments (receipts, bills)
 * @property {boolean} isRecurring - Whether expense is recurring
 * @property {string} recurringFrequency - Frequency if recurring (MONTHLY, QUARTERLY, YEARLY)
 * @property {Array<string>} tags - Tags for categorization
 * @property {string} paymentMethod - Payment method used
 * @property {string} vendor - Vendor/supplier name
 * @property {Date} createdAt - Creation timestamp
 * @property {Date} updatedAt - Last update timestamp
 * @property {string} notes - Additional notes
 */
export const createExpense = () => ({
  id: '',
  category: ExpenseCategory.MISCELLANEOUS,
  date: new Date(),
  description: '',
  amount: 0,
  attachments: [],
  isRecurring: false,
  recurringFrequency: '',
  tags: [],
  paymentMethod: '',
  vendor: '',
  createdAt: new Date(),
  updatedAt: new Date(),
  notes: '',
});

/**
 * Create expense request data model
 * @typedef {Object} CreateExpenseRequest
 */
export const createExpenseRequest = () => ({
  category: ExpenseCategory.MISCELLANEOUS,
  date: new Date(),
  description: '',
  amount: 0,
  attachments: [],
  isRecurring: false,
  recurringFrequency: '',
  tags: [],
  paymentMethod: '',
  vendor: '',
  notes: '',
});

/**
 * Update expense request data model
 * @typedef {Object} UpdateExpenseRequest
 */
export const createUpdateExpenseRequest = () => ({
  category: ExpenseCategory.MISCELLANEOUS,
  date: new Date(),
  description: '',
  amount: 0,
  attachments: [],
  isRecurring: false,
  recurringFrequency: '',
  tags: [],
  paymentMethod: '',
  vendor: '',
  notes: '',
});

/**
 * Expense filters for search and filtering
 * @typedef {Object} ExpenseFilters
 */
export const createExpenseFilters = () => ({
  category: '',
  startDate: null,
  endDate: null,
  minAmount: 0,
  maxAmount: 0,
  tags: [],
  isRecurring: null,
  paymentMethod: '',
  vendor: '',
  page: 0,
  size: 10,
  sortBy: 'date',
  sortDirection: 'desc',
});

/**
 * Expense report data model
 * @typedef {Object} ExpenseReport
 */
export const createExpenseReport = () => ({
  totalExpenses: 0,
  totalAmount: 0,
  categoryBreakdown: {
    [ExpenseCategory.FUEL]: { count: 0, amount: 0, percentage: 0 },
    [ExpenseCategory.MAINTENANCE]: { count: 0, amount: 0, percentage: 0 },
    [ExpenseCategory.FEED]: { count: 0, amount: 0, percentage: 0 },
    [ExpenseCategory.LABOUR]: { count: 0, amount: 0, percentage: 0 },
    [ExpenseCategory.MISCELLANEOUS]: { count: 0, amount: 0, percentage: 0 },
  },
  monthlyTrends: [],
  averageMonthlyExpense: 0,
  recurringExpenses: 0,
  topExpenseCategories: [],
  expenseGrowthRate: 0,
  dateRange: {
    startDate: null,
    endDate: null,
  },
});

/**
 * Expense category summary
 * @typedef {Object} ExpenseCategorySummary
 */
export const createExpenseCategorySummary = () => ({
  category: '',
  totalAmount: 0,
  count: 0,
  percentage: 0,
  averageAmount: 0,
  monthlyAverage: 0,
  trend: 'stable', // 'increasing', 'decreasing', 'stable'
});

/**
 * Expense summary for dashboard
 * @typedef {Object} ExpenseSummary
 */
export const createExpenseSummary = () => ({
  todayExpenses: 0,
  todayAmount: 0,
  monthlyExpenses: 0,
  monthlyAmount: 0,
  yearlyExpenses: 0,
  yearlyAmount: 0,
  averageDailyExpense: 0,
  recurringExpensesAmount: 0,
  topCategory: '',
});

/**
 * Recurring expense template
 * @typedef {Object} RecurringExpenseTemplate
 */
export const createRecurringExpenseTemplate = () => ({
  id: '',
  name: '',
  category: ExpenseCategory.MISCELLANEOUS,
  description: '',
  amount: 0,
  frequency: '', // DAILY, WEEKLY, MONTHLY, QUARTERLY, YEARLY
  startDate: new Date(),
  endDate: null,
  isActive: true,
  lastGenerated: null,
  nextDue: new Date(),
  tags: [],
  paymentMethod: '',
  vendor: '',
});

/**
 * Expense budget information
 * @typedef {Object} ExpenseBudget
 */
export const createExpenseBudget = () => ({
  id: '',
  category: '',
  monthlyBudget: 0,
  yearlyBudget: 0,
  currentMonthSpent: 0,
  currentYearSpent: 0,
  remainingBudget: 0,
  budgetUtilization: 0, // Percentage
  isOverBudget: false,
});

/**
 * Validate expense data
 * @param {Object} expense - Expense object to validate
 * @returns {Object} Validation result with isValid and errors
 */
export const validateExpense = expense => {
  const errors = [];

  if (!expense.category) errors.push('Category is required');
  if (!expense.date) errors.push('Date is required');
  if (!expense.description || expense.description.trim().length < 5) {
    errors.push('Description must be at least 5 characters');
  }
  if (!expense.amount || expense.amount <= 0) {
    errors.push('Amount must be greater than 0');
  }
  if (expense.isRecurring && !expense.recurringFrequency) {
    errors.push('Recurring frequency is required for recurring expenses');
  }

  return {
    isValid: errors.length === 0,
    errors,
  };
};
