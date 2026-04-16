/**
 * Customer API service tests
 */

import customerApi from '../api/customerApi';
import httpClient from '../httpClient';
import { API_ENDPOINTS } from '../apiEndpoints';

// Mock the HTTP client
jest.mock('../httpClient');

describe('CustomerApiService', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('getCustomerDetails', () => {
    it('should fetch customer details with performance and credit limit', async () => {
      const mockCustomer = { id: '1', name: 'Test Customer' };
      const mockPerformance = { totalSales: 10, averageAmount: 50000 };
      const mockCreditLimit = { limit: 100000, used: 25000 };

      httpClient.get
        .mockResolvedValueOnce(mockCustomer)
        .mockResolvedValueOnce(mockPerformance)
        .mockResolvedValueOnce(mockCreditLimit);

      const result = await customerApi.getCustomerDetails('1');

      expect(result.success).toBe(true);
      expect(result.data.name).toBe('Test Customer');
      expect(result.data.performance).toEqual(mockPerformance);
      expect(result.data.creditLimit).toEqual(mockCreditLimit);
    });

    it('should handle missing optional data gracefully', async () => {
      const mockCustomer = { id: '1', name: 'Test Customer' };

      httpClient.get
        .mockResolvedValueOnce(mockCustomer)
        .mockRejectedValueOnce(new Error('Performance data not found'))
        .mockRejectedValueOnce(new Error('Credit limit not found'));

      const result = await customerApi.getCustomerDetails('1');

      expect(result.success).toBe(true);
      expect(result.data.name).toBe('Test Customer');
      expect(result.data.performance).toBeUndefined();
      expect(result.data.creditLimit).toBeUndefined();
    });
  });

  describe('getCustomerPayments', () => {
    it('should fetch customer payments with filters', async () => {
      const mockPayments = {
        content: [{ id: '1', amount: 10000 }],
        page: 1,
        size: 10,
        totalElements: 1,
        totalPages: 1,
        first: true,
        last: true,
      };

      httpClient.get.mockResolvedValue(mockPayments);

      const filters = {
        page: 1,
        size: 10,
        startDate: '2024-01-01',
        endDate: '2024-01-31',
        paymentMethod: 'bank_transfer',
      };

      const result = await customerApi.getCustomerPayments('1', filters);

      expect(httpClient.get).toHaveBeenCalledWith(
        API_ENDPOINTS.CUSTOMERS.PAYMENTS('1'),
        expect.objectContaining({
          params: expect.objectContaining({
            page: 1,
            size: 10,
            paymentMethod: 'bank_transfer',
          }),
        })
      );
      expect(result.success).toBe(true);
      expect(result.data).toEqual(mockPayments.content);
      expect(result.pagination.page).toBe(1);
    });
  });

  describe('getCustomersWithReceivables', () => {
    it('should fetch customers with outstanding receivables', async () => {
      const mockCustomers = {
        content: [{ id: '1', name: 'Customer 1', outstandingAmount: 15000 }],
        page: 1,
        size: 10,
        totalElements: 1,
        totalPages: 1,
        first: true,
        last: true,
      };

      httpClient.get.mockResolvedValue(mockCustomers);

      const filters = {
        page: 1,
        size: 10,
        minAmount: 10000,
        maxAmount: 50000,
      };

      const result = await customerApi.getCustomersWithReceivables(filters);

      expect(httpClient.get).toHaveBeenCalledWith(
        API_ENDPOINTS.CUSTOMERS.RECEIVABLES,
        expect.objectContaining({
          params: expect.objectContaining({
            page: 1,
            size: 10,
            minAmount: 10000,
            maxAmount: 50000,
          }),
        })
      );
      expect(result.success).toBe(true);
    });
  });

  describe('updateCustomerCreditLimit', () => {
    it('should update customer credit limit', async () => {
      const creditLimitData = {
        limit: 150000,
        reason: 'Increased business volume',
      };
      const mockResponse = { id: '1', ...creditLimitData };

      httpClient.put.mockResolvedValue(mockResponse);

      const result = await customerApi.updateCustomerCreditLimit(
        '1',
        creditLimitData
      );

      expect(httpClient.put).toHaveBeenCalledWith(
        API_ENDPOINTS.CUSTOMERS.CREDIT_LIMIT('1'),
        creditLimitData
      );
      expect(result.success).toBe(true);
      expect(result.data).toEqual(mockResponse);
    });
  });

  describe('searchCustomers', () => {
    it('should search customers with query and options', async () => {
      const mockResults = {
        content: [{ id: '1', name: 'Test Customer' }],
        page: 1,
        size: 10,
        totalElements: 1,
        totalPages: 1,
        first: true,
        last: true,
      };

      httpClient.get.mockResolvedValue(mockResults);

      const options = {
        page: 1,
        size: 10,
        city: 'Delhi',
        isActive: true,
      };

      const result = await customerApi.searchCustomers('test', options);

      expect(httpClient.get).toHaveBeenCalledWith(
        API_ENDPOINTS.CUSTOMERS.SEARCH,
        expect.objectContaining({
          params: expect.objectContaining({
            search: 'test',
            page: 1,
            size: 10,
            city: 'Delhi',
            isActive: true,
          }),
        })
      );
      expect(result.success).toBe(true);
    });
  });

  describe('exportCustomers', () => {
    it('should export customer data', async () => {
      const mockBlob = new Blob(['test data']);
      httpClient.downloadFile.mockResolvedValue(mockBlob);

      const filters = { isActive: true, hasReceivables: true };
      const result = await customerApi.exportCustomers('excel', filters);

      expect(httpClient.downloadFile).toHaveBeenCalledWith(
        `${API_ENDPOINTS.CUSTOMERS.BASE}/export`,
        expect.stringContaining('customers_export_')
      );
      expect(result).toBe(mockBlob);
    });
  });
});
