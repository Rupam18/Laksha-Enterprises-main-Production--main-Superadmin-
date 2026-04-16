/**
 * Expense API service tests
 */

import expenseApi from '../api/expenseApi';
import httpClient from '../httpClient';
import { API_ENDPOINTS } from '../apiEndpoints';

// Mock the HTTP client
jest.mock('../httpClient');

describe('ExpenseApiService', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('getExpenseDetails', () => {
    it('should fetch expense details with attachments', async () => {
      const mockExpense = { id: '1', category: 'feed', amount: 5000 };
      const mockAttachments = [{ id: 'a1', filename: 'receipt.pdf' }];

      httpClient.get
        .mockResolvedValueOnce(mockExpense)
        .mockResolvedValueOnce(mockAttachments);

      const result = await expenseApi.getExpenseDetails('1');

      expect(result.success).toBe(true);
      expect(result.data.id).toBe('1');
      expect(result.data.attachments).toEqual(mockAttachments);
    });
  });

  describe('getExpensesByCategory', () => {
    it('should fetch expenses by category with filters', async () => {
      const mockExpenses = {
        data: [{ id: '1', category: 'feed', amount: 5000 }],
        pagination: { page: 1, size: 10, total: 1 },
      };

      httpClient.get.mockResolvedValue(mockExpenses);

      const filters = {
        page: 1,
        size: 10,
        startDate: '2024-01-01',
        endDate: '2024-01-31',
        minAmount: 1000,
        vendor: 'Feed Supplier',
      };

      const result = await expenseApi.getExpensesByCategory('feed', filters);

      expect(httpClient.get).toHaveBeenCalledWith(
        API_ENDPOINTS.EXPENSES.BY_CATEGORY('feed'),
        expect.objectContaining({
          params: expect.objectContaining({
            page: 1,
            size: 10,
            minAmount: 1000,
            vendor: 'Feed Supplier',
          }),
        })
      );
      expect(result.success).toBe(true);
    });
  });

  describe('uploadExpenseReceipt', () => {
    it('should upload expense receipt', async () => {
      const mockFile = new File(['test'], 'receipt.pdf', {
        type: 'application/pdf',
      });
      const mockResponse = { id: '1', filename: 'receipt.pdf' };
      const mockProgress = jest.fn();

      httpClient.uploadFile.mockResolvedValue(mockResponse);

      const result = await expenseApi.uploadExpenseReceipt(
        '1',
        mockFile,
        mockProgress
      );

      expect(httpClient.uploadFile).toHaveBeenCalledWith(
        API_ENDPOINTS.EXPENSES.UPLOAD_RECEIPT('1'),
        expect.any(FormData),
        mockProgress
      );
      expect(result.success).toBe(true);
      expect(result.data).toEqual(mockResponse);
    });
  });

  describe('calculateExpenseTotals', () => {
    it('should calculate expense totals by category', () => {
      const expenses = [
        { category: 'feed', amount: 5000 },
        { category: 'feed', amount: 3000 },
        { category: 'medicine', amount: 2000 },
        { category: 'transport', amount: 1500 },
      ];

      const result = expenseApi.calculateExpenseTotals(expenses);

      expect(result.categories.feed.count).toBe(2);
      expect(result.categories.feed.total).toBe(8000);
      expect(result.categories.feed.percentage).toBe(69.57);
      expect(result.categories.medicine.count).toBe(1);
      expect(result.categories.medicine.total).toBe(2000);
      expect(result.grandTotal).toBe(11500);
      expect(result.totalCount).toBe(4);
    });

    it('should handle empty expenses array', () => {
      const result = expenseApi.calculateExpenseTotals([]);

      expect(result.categories).toEqual({});
      expect(result.grandTotal).toBe(0);
      expect(result.totalCount).toBe(0);
    });

    it('should handle expenses without category', () => {
      const expenses = [{ amount: 1000 }, { category: 'feed', amount: 2000 }];

      const result = expenseApi.calculateExpenseTotals(expenses);

      expect(result.categories.Uncategorized.count).toBe(1);
      expect(result.categories.Uncategorized.total).toBe(1000);
      expect(result.categories.feed.count).toBe(1);
      expect(result.categories.feed.total).toBe(2000);
    });
  });

  describe('getExpenseProfitImpact', () => {
    it('should fetch expense profit impact analysis', async () => {
      const mockAnalysis = {
        totalExpenses: 50000,
        profitImpact: -15.5,
        categoryBreakdown: {},
      };

      httpClient.get.mockResolvedValue(mockAnalysis);

      const filters = {
        startDate: '2024-01-01',
        endDate: '2024-01-31',
        category: 'feed',
      };

      const result = await expenseApi.getExpenseProfitImpact(filters);

      expect(httpClient.get).toHaveBeenCalledWith(
        API_ENDPOINTS.EXPENSES.PROFIT_IMPACT,
        expect.objectContaining({
          params: expect.objectContaining({
            category: 'feed',
          }),
        })
      );
      expect(result.success).toBe(true);
      expect(result.data).toEqual(mockAnalysis);
    });
  });

  describe('searchExpenses', () => {
    it('should search expenses with advanced filters', async () => {
      const mockResults = {
        data: [{ id: '1', category: 'feed' }],
        pagination: { page: 1, size: 10, total: 1 },
      };

      httpClient.get.mockResolvedValue(mockResults);

      const searchCriteria = {
        query: 'feed',
        category: 'feed',
        startDate: '2024-01-01',
        endDate: '2024-01-31',
        vendor: 'Feed Supplier',
        sortBy: 'date',
        sortDirection: 'desc',
      };

      const result = await expenseApi.searchExpenses(searchCriteria);

      expect(httpClient.get).toHaveBeenCalledWith(
        API_ENDPOINTS.EXPENSES.SEARCH,
        expect.objectContaining({
          params: expect.objectContaining({
            search: 'feed',
            category: 'feed',
            vendor: 'Feed Supplier',
            sort: 'date,desc',
          }),
        })
      );
      expect(result.success).toBe(true);
    });
  });
});
