/**
 * Custom hook for Expense data management
 * Encapsulates all expense-related operations and state management
 */

import { useState, useEffect, useCallback } from 'react';
import { useToast } from '../contexts/ToastContext';
import { useLoading } from '../contexts/LoadingContext';

const useExpense = () => {
  const { showSuccess, showError } = useToast();
  const { setLoading } = useLoading();

  const [expenses, setExpenses] = useState([]);
  const [currentExpense, setCurrentExpense] = useState(null);
  const [filters, setFilters] = useState({
    category: '',
    status: '',
    dateFrom: '',
    dateTo: '',
    search: '',
  });
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 10,
    total: 0,
    totalPages: 0,
  });

  // Expense categories
  const expenseCategories = [
    'Feed',
    'Equipment',
    'Maintenance',
    'Utilities',
    'Labor',
    'Transportation',
    'Veterinary',
    'Insurance',
    'Rent',
    'Marketing',
    'Office Supplies',
    'Other',
  ];

  // Mock data for demonstration
  const mockExpenses = [
    {
      id: 1,
      date: '2024-01-18',
      category: 'Feed',
      description: 'Monthly feed purchase',
      amount: 500,
      status: 'approved',
      approvedBy: 'Manager',
      receiptNumber: 'RCP-001',
      vendor: 'Farm Supply Co',
      notes: 'Regular monthly feed order',
      tags: ['recurring', 'essential'],
      createdAt: '2024-01-18T09:00:00Z',
      updatedAt: '2024-01-18T09:00:00Z',
    },
    {
      id: 2,
      date: '2024-01-19',
      category: 'Equipment',
      description: 'Feeder repair and maintenance',
      amount: 150,
      status: 'pending',
      approvedBy: null,
      receiptNumber: 'RCP-002',
      vendor: 'Poultry Equipment Ltd',
      notes: 'Emergency repair for broken feeder',
      tags: ['maintenance', 'urgent'],
      createdAt: '2024-01-19T14:30:00Z',
      updatedAt: '2024-01-19T14:30:00Z',
    },
    {
      id: 3,
      date: '2024-01-20',
      category: 'Utilities',
      description: 'Electricity bill for poultry house',
      amount: 280,
      status: 'approved',
      approvedBy: 'Manager',
      receiptNumber: 'RCP-003',
      vendor: 'Electric Company',
      notes: 'Monthly electricity bill',
      tags: ['recurring', 'utilities'],
      createdAt: '2024-01-20T10:15:00Z',
      updatedAt: '2024-01-20T10:15:00Z',
    },
    {
      id: 4,
      date: '2024-01-21',
      category: 'Veterinary',
      description: 'Vaccination and health checkup',
      amount: 200,
      status: 'approved',
      approvedBy: 'Manager',
      receiptNumber: 'RCP-004',
      vendor: 'Veterinary Clinic',
      notes: 'Routine vaccination for flock',
      tags: ['health', 'preventive'],
      createdAt: '2024-01-21T11:45:00Z',
      updatedAt: '2024-01-21T11:45:00Z',
    },
  ];

  // Simulate API delay
  const simulateApiDelay = (ms = 1000) =>
    new Promise(resolve => setTimeout(resolve, ms));

  // Filter expenses based on current filters
  const getFilteredExpenses = useCallback(() => {
    let filtered = [...mockExpenses];

    if (filters.category) {
      filtered = filtered.filter(
        expense => expense.category === filters.category
      );
    }

    if (filters.status) {
      filtered = filtered.filter(expense => expense.status === filters.status);
    }

    if (filters.dateFrom) {
      filtered = filtered.filter(
        expense => new Date(expense.date) >= new Date(filters.dateFrom)
      );
    }

    if (filters.dateTo) {
      filtered = filtered.filter(
        expense => new Date(expense.date) <= new Date(filters.dateTo)
      );
    }

    if (filters.search) {
      const searchTerm = filters.search.toLowerCase();
      filtered = filtered.filter(
        expense =>
          expense.description.toLowerCase().includes(searchTerm) ||
          expense.vendor.toLowerCase().includes(searchTerm) ||
          expense.receiptNumber.toLowerCase().includes(searchTerm) ||
          expense.notes.toLowerCase().includes(searchTerm)
      );
    }

    return filtered;
  }, [filters]);

  // Load expenses with pagination
  const loadExpenses = useCallback(
    async (page = 1) => {
      setLoading('expenses', true, 'Loading expenses...');

      try {
        await simulateApiDelay();

        const filtered = getFilteredExpenses();
        const startIndex = (page - 1) * pagination.limit;
        const endIndex = startIndex + pagination.limit;
        const paginatedData = filtered.slice(startIndex, endIndex);

        setExpenses(paginatedData);
        setPagination(prev => ({
          ...prev,
          page,
          total: filtered.length,
          totalPages: Math.ceil(filtered.length / prev.limit),
        }));
      } catch (error) {
        showError(`Failed to load expenses: ${error.message}`);
      } finally {
        setLoading('expenses', false);
      }
    },
    [filters, pagination.limit, getFilteredExpenses, setLoading, showError]
  );

  // Load single expense by ID
  const loadExpense = useCallback(
    async id => {
      setLoading('expense', true, 'Loading expense details...');

      try {
        await simulateApiDelay(500);

        const expense = mockExpenses.find(e => e.id === parseInt(id));
        if (!expense) {
          throw new Error('Expense not found');
        }

        setCurrentExpense(expense);
        return expense;
      } catch (error) {
        showError(`Failed to load expense: ${error.message}`);
        throw error;
      } finally {
        setLoading('expense', false);
      }
    },
    [setLoading, showError]
  );

  // Create new expense
  const createExpense = useCallback(
    async expenseData => {
      setLoading('create-expense', true, 'Creating expense...');

      try {
        await simulateApiDelay();

        const newExpense = {
          ...expenseData,
          id: Math.max(...mockExpenses.map(e => e.id)) + 1,
          receiptNumber: `RCP-${String(Math.max(...mockExpenses.map(e => parseInt(e.receiptNumber.split('-')[1]))) + 1).padStart(3, '0')}`,
          status: 'pending',
          approvedBy: null,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        };

        // In real implementation, this would be an API call
        mockExpenses.push(newExpense);

        showSuccess('Expense created successfully');
        await loadExpenses(pagination.page);

        return newExpense;
      } catch (error) {
        showError(`Failed to create expense: ${error.message}`);
        throw error;
      } finally {
        setLoading('create-expense', false);
      }
    },
    [loadExpenses, pagination.page, setLoading, showSuccess, showError]
  );

  // Update existing expense
  const updateExpense = useCallback(
    async (id, expenseData) => {
      setLoading('update-expense', true, 'Updating expense...');

      try {
        await simulateApiDelay();

        const index = mockExpenses.findIndex(e => e.id === parseInt(id));
        if (index === -1) {
          throw new Error('Expense not found');
        }

        const updatedExpense = {
          ...mockExpenses[index],
          ...expenseData,
          updatedAt: new Date().toISOString(),
        };

        mockExpenses[index] = updatedExpense;

        if (currentExpense && currentExpense.id === parseInt(id)) {
          setCurrentExpense(updatedExpense);
        }

        showSuccess('Expense updated successfully');
        await loadExpenses(pagination.page);

        return updatedExpense;
      } catch (error) {
        showError(`Failed to update expense: ${error.message}`);
        throw error;
      } finally {
        setLoading('update-expense', false);
      }
    },
    [
      currentExpense,
      loadExpenses,
      pagination.page,
      setLoading,
      showSuccess,
      showError,
    ]
  );

  // Delete expense
  const deleteExpense = useCallback(
    async id => {
      setLoading('delete-expense', true, 'Deleting expense...');

      try {
        await simulateApiDelay();

        const index = mockExpenses.findIndex(e => e.id === parseInt(id));
        if (index === -1) {
          throw new Error('Expense not found');
        }

        // Check if expense is approved (might need special permission to delete)
        if (mockExpenses[index].status === 'approved') {
          throw new Error(
            'Cannot delete approved expense without manager permission'
          );
        }

        mockExpenses.splice(index, 1);

        showSuccess('Expense deleted successfully');
        await loadExpenses(pagination.page);
      } catch (error) {
        showError(`Failed to delete expense: ${error.message}`);
        throw error;
      } finally {
        setLoading('delete-expense', false);
      }
    },
    [loadExpenses, pagination.page, setLoading, showSuccess, showError]
  );

  // Approve expense
  const approveExpense = useCallback(
    async (id, approvedBy) => {
      setLoading('approve-expense', true, 'Approving expense...');

      try {
        await simulateApiDelay(500);

        const index = mockExpenses.findIndex(e => e.id === parseInt(id));
        if (index === -1) {
          throw new Error('Expense not found');
        }

        if (mockExpenses[index].status === 'approved') {
          throw new Error('Expense is already approved');
        }

        mockExpenses[index] = {
          ...mockExpenses[index],
          status: 'approved',
          approvedBy,
          updatedAt: new Date().toISOString(),
        };

        showSuccess('Expense approved successfully');
        await loadExpenses(pagination.page);

        return mockExpenses[index];
      } catch (error) {
        showError(`Failed to approve expense: ${error.message}`);
        throw error;
      } finally {
        setLoading('approve-expense', false);
      }
    },
    [loadExpenses, pagination.page, setLoading, showSuccess, showError]
  );

  // Reject expense
  const rejectExpense = useCallback(
    async (id, reason) => {
      setLoading('reject-expense', true, 'Rejecting expense...');

      try {
        await simulateApiDelay(500);

        const index = mockExpenses.findIndex(e => e.id === parseInt(id));
        if (index === -1) {
          throw new Error('Expense not found');
        }

        mockExpenses[index] = {
          ...mockExpenses[index],
          status: 'rejected',
          rejectionReason: reason,
          updatedAt: new Date().toISOString(),
        };

        showSuccess('Expense rejected');
        await loadExpenses(pagination.page);

        return mockExpenses[index];
      } catch (error) {
        showError(`Failed to reject expense: ${error.message}`);
        throw error;
      } finally {
        setLoading('reject-expense', false);
      }
    },
    [loadExpenses, pagination.page, setLoading, showSuccess, showError]
  );

  // Get expense statistics
  const getExpenseStats = useCallback(async () => {
    try {
      const filtered = getFilteredExpenses();

      const stats = {
        total: filtered.length,
        totalAmount: filtered.reduce((sum, e) => sum + e.amount, 0),
        averageAmount:
          filtered.length > 0
            ? filtered.reduce((sum, e) => sum + e.amount, 0) / filtered.length
            : 0,
        statusBreakdown: {
          pending: filtered.filter(e => e.status === 'pending').length,
          approved: filtered.filter(e => e.status === 'approved').length,
          rejected: filtered.filter(e => e.status === 'rejected').length,
        },
        categoryBreakdown: expenseCategories.reduce((acc, category) => {
          const categoryExpenses = filtered.filter(
            e => e.category === category
          );
          acc[category] = {
            count: categoryExpenses.length,
            total: categoryExpenses.reduce((sum, e) => sum + e.amount, 0),
          };
          return acc;
        }, {}),
        monthlyTrend: getMonthlyExpenseTrend(filtered),
        topCategories: Object.entries(
          filtered.reduce((acc, expense) => {
            acc[expense.category] =
              (acc[expense.category] || 0) + expense.amount;
            return acc;
          }, {})
        )
          .sort(([, a], [, b]) => b - a)
          .slice(0, 5)
          .map(([category, amount]) => ({ category, amount })),
      };

      return stats;
    } catch (error) {
      showError(`Failed to calculate statistics: ${error.message}`);
      return null;
    }
  }, [getFilteredExpenses, showError]);

  // Get monthly expense trend
  const getMonthlyExpenseTrend = useCallback(expenses => {
    const monthlyData = expenses.reduce((acc, expense) => {
      const month = new Date(expense.date).toISOString().slice(0, 7); // YYYY-MM
      acc[month] = (acc[month] || 0) + expense.amount;
      return acc;
    }, {});

    return Object.entries(monthlyData)
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([month, amount]) => ({ month, amount }));
  }, []);

  // Get expenses by category
  const getExpensesByCategory = useCallback(
    async category => {
      try {
        const categoryExpenses = mockExpenses.filter(
          e => e.category === category
        );
        return categoryExpenses;
      } catch (error) {
        showError(`Failed to get expenses by category: ${error.message}`);
        return [];
      }
    },
    [showError]
  );

  // Get pending expenses (for approval)
  const getPendingExpenses = useCallback(async () => {
    try {
      const pendingExpenses = mockExpenses.filter(e => e.status === 'pending');
      return pendingExpenses.sort(
        (a, b) => new Date(a.date) - new Date(b.date)
      );
    } catch (error) {
      showError(`Failed to get pending expenses: ${error.message}`);
      return [];
    }
  }, [showError]);

  // Calculate expense impact on profit
  const calculateExpenseImpact = useCallback((expenses, revenue) => {
    const totalExpenses = expenses.reduce((sum, e) => sum + e.amount, 0);
    const impactPercentage = revenue > 0 ? (totalExpenses / revenue) * 100 : 0;

    return {
      totalExpenses,
      impactPercentage: parseFloat(impactPercentage.toFixed(2)),
      netProfit: revenue - totalExpenses,
    };
  }, []);

  // Update filters
  const updateFilters = useCallback(newFilters => {
    setFilters(prev => ({ ...prev, ...newFilters }));
    setPagination(prev => ({ ...prev, page: 1 })); // Reset to first page
  }, []);

  // Clear filters
  const clearFilters = useCallback(() => {
    setFilters({
      category: '',
      status: '',
      dateFrom: '',
      dateTo: '',
      search: '',
    });
    setPagination(prev => ({ ...prev, page: 1 }));
  }, []);

  // Load expenses when filters change
  useEffect(() => {
    loadExpenses(pagination.page);
  }, [filters]); // Only depend on filters, not loadExpenses to avoid infinite loop

  return {
    // State
    expenses,
    currentExpense,
    filters,
    pagination,
    expenseCategories,

    // Actions
    loadExpenses,
    loadExpense,
    createExpense,
    updateExpense,
    deleteExpense,
    approveExpense,
    rejectExpense,

    // Utilities
    getExpenseStats,
    getExpensesByCategory,
    getPendingExpenses,
    calculateExpenseImpact,
    getMonthlyExpenseTrend,
    updateFilters,
    clearFilters,

    // Computed
    hasFilters: Object.values(filters).some(value => value !== ''),
    isEmpty: expenses.length === 0,
    isFiltered: Object.values(filters).some(value => value !== ''),
  };
};

export default useExpense;
