/**
 * Vendor API service tests
 */

import vendorApi from '../api/vendorApi';
import httpClient from '../httpClient';
import { API_ENDPOINTS } from '../apiEndpoints';

// Mock the HTTP client
jest.mock('../httpClient');

describe('VendorApiService', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('getVendorDetails', () => {
    it('should fetch vendor details with performance data', async () => {
      const mockVendor = { id: '1', name: 'Test Vendor' };
      const mockPerformance = { totalPurchases: 10, averageAmount: 5000 };

      httpClient.get
        .mockResolvedValueOnce(mockVendor)
        .mockResolvedValueOnce(mockPerformance);

      const result = await vendorApi.getVendorDetails('1');

      expect(result.success).toBe(true);
      expect(result.data.name).toBe('Test Vendor');
      expect(result.data.performance).toEqual(mockPerformance);
    });

    it('should handle missing performance data gracefully', async () => {
      const mockVendor = { id: '1', name: 'Test Vendor' };

      httpClient.get
        .mockResolvedValueOnce(mockVendor)
        .mockRejectedValueOnce(new Error('Performance data not found'));

      const result = await vendorApi.getVendorDetails('1');

      expect(result.success).toBe(true);
      expect(result.data.name).toBe('Test Vendor');
      expect(result.data.performance).toBeUndefined();
    });
  });

  describe('getVendorPayments', () => {
    it('should fetch vendor payments with filters', async () => {
      const mockPayments = {
        content: [{ id: '1', amount: 1000 }],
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
        paymentMethod: 'cash',
      };

      const result = await vendorApi.getVendorPayments('1', filters);

      expect(httpClient.get).toHaveBeenCalledWith(
        API_ENDPOINTS.VENDORS.PAYMENTS('1'),
        expect.objectContaining({
          params: expect.objectContaining({
            page: 1,
            size: 10,
            paymentMethod: 'cash',
          }),
        })
      );
      expect(result.success).toBe(true);
      expect(result.data).toEqual(mockPayments.content);
      expect(result.pagination.page).toBe(1);
    });
  });

  describe('addVendorPayment', () => {
    it('should add a new vendor payment', async () => {
      const paymentData = { amount: 1000, method: 'cash' };
      const mockResponse = { id: '1', ...paymentData };

      httpClient.post.mockResolvedValue(mockResponse);

      const result = await vendorApi.addVendorPayment('1', paymentData);

      expect(httpClient.post).toHaveBeenCalledWith(
        API_ENDPOINTS.VENDORS.PAYMENTS('1'),
        paymentData
      );
      expect(result.success).toBe(true);
      expect(result.data).toEqual(mockResponse);
    });
  });

  describe('searchVendors', () => {
    it('should search vendors with query and options', async () => {
      const mockResults = {
        content: [{ id: '1', name: 'Test Vendor' }],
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
        city: 'Mumbai',
        isActive: true,
      };

      const result = await vendorApi.searchVendors('test', options);

      expect(httpClient.get).toHaveBeenCalledWith(
        API_ENDPOINTS.VENDORS.SEARCH,
        expect.objectContaining({
          params: expect.objectContaining({
            search: 'test',
            page: 1,
            size: 10,
            city: 'Mumbai',
            isActive: true,
          }),
        })
      );
      expect(result.success).toBe(true);
    });
  });

  describe('exportVendors', () => {
    it('should export vendor data', async () => {
      const mockBlob = new Blob(['test data']);
      httpClient.downloadFile.mockResolvedValue(mockBlob);

      const filters = { isActive: true, hasOutstanding: true };
      const result = await vendorApi.exportVendors('excel', filters);

      expect(httpClient.downloadFile).toHaveBeenCalledWith(
        `${API_ENDPOINTS.VENDORS.BASE}/export`,
        expect.stringContaining('vendors_export_')
      );
      expect(result).toBe(mockBlob);
    });
  });

  describe('error handling', () => {
    it('should handle API errors properly', async () => {
      const mockError = new Error('API Error');
      httpClient.get.mockRejectedValue(mockError);

      await expect(vendorApi.getVendorDetails('1')).rejects.toThrow();
    });
  });
});
