/**
 * Purchase API service tests
 */

import purchaseApi from '../api/purchaseApi';
import httpClient from '../httpClient';
import { API_ENDPOINTS } from '../apiEndpoints';

// Mock the HTTP client
jest.mock('../httpClient');

describe('PurchaseApiService', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('getPurchaseDetails', () => {
    it('should fetch purchase details with attachments', async () => {
      const mockPurchase = { id: '1', vendorId: 'v1', quantity: 100 };
      const mockAttachments = [{ id: 'a1', filename: 'invoice.pdf' }];

      httpClient.get
        .mockResolvedValueOnce(mockPurchase)
        .mockResolvedValueOnce(mockAttachments);

      const result = await purchaseApi.getPurchaseDetails('1');

      expect(result.success).toBe(true);
      expect(result.data.id).toBe('1');
      expect(result.data.attachments).toEqual(mockAttachments);
    });
  });

  describe('getPurchasesByVendor', () => {
    it('should fetch purchases by vendor with filters', async () => {
      const mockPurchases = {
        data: [{ id: '1', vendorId: 'v1' }],
        pagination: { page: 1, size: 10, total: 1 },
      };

      httpClient.get.mockResolvedValue(mockPurchases);

      const filters = {
        page: 1,
        size: 10,
        startDate: '2024-01-01',
        endDate: '2024-01-31',
        paymentStatus: 'pending',
      };

      const result = await purchaseApi.getPurchasesByVendor('v1', filters);

      expect(httpClient.get).toHaveBeenCalledWith(
        API_ENDPOINTS.PURCHASES.BY_VENDOR('v1'),
        expect.objectContaining({
          params: expect.objectContaining({
            page: 1,
            size: 10,
            paymentStatus: 'pending',
          }),
        })
      );
      expect(result.success).toBe(true);
    });
  });

  describe('uploadPurchaseInvoice', () => {
    it('should upload purchase invoice', async () => {
      const mockFile = new File(['test'], 'invoice.pdf', {
        type: 'application/pdf',
      });
      const mockResponse = { id: '1', filename: 'invoice.pdf' };
      const mockProgress = jest.fn();

      httpClient.uploadFile.mockResolvedValue(mockResponse);

      const result = await purchaseApi.uploadPurchaseInvoice(
        '1',
        mockFile,
        mockProgress
      );

      expect(httpClient.uploadFile).toHaveBeenCalledWith(
        API_ENDPOINTS.PURCHASES.UPLOAD_INVOICE('1'),
        expect.any(FormData),
        mockProgress
      );
      expect(result.success).toBe(true);
      expect(result.data).toEqual(mockResponse);
    });
  });

  describe('searchPurchases', () => {
    it('should search purchases with advanced filters', async () => {
      const mockResults = {
        data: [{ id: '1', vendorId: 'v1' }],
        pagination: { page: 1, size: 10, total: 1 },
      };

      httpClient.get.mockResolvedValue(mockResults);

      const searchCriteria = {
        query: 'test',
        vendorId: 'v1',
        startDate: '2024-01-01',
        endDate: '2024-01-31',
        paymentStatus: 'paid',
        vehicleNumber: 'MH01AB1234',
        sortBy: 'date',
        sortDirection: 'desc',
      };

      const result = await purchaseApi.searchPurchases(searchCriteria);

      expect(httpClient.get).toHaveBeenCalledWith(
        API_ENDPOINTS.PURCHASES.SEARCH,
        expect.objectContaining({
          params: expect.objectContaining({
            search: 'test',
            vendorId: 'v1',
            paymentStatus: 'paid',
            vehicleNumber: 'MH01AB1234',
            sort: 'date,desc',
            startDate: '2024-01-01',
            endDate: '2024-01-31',
          }),
        })
      );
      expect(result.success).toBe(true);
    });
  });

  describe('calculatePurchaseTotals', () => {
    it('should calculate purchase totals correctly', () => {
      const purchaseData = {
        quantity: 100,
        totalWeight: 5000,
        ratePerUnit: 50,
        mortalityCount: 5,
      };

      const result = purchaseApi.calculatePurchaseTotals(purchaseData);

      expect(result.liveQuantity).toBe(95);
      expect(result.averageWeight).toBe(50);
      expect(result.totalAmount).toBe(5000);
      expect(result.mortalityRate).toBe(5);
    });

    it('should handle zero values correctly', () => {
      const purchaseData = {
        quantity: 0,
        totalWeight: 0,
        ratePerUnit: 0,
        mortalityCount: 0,
      };

      const result = purchaseApi.calculatePurchaseTotals(purchaseData);

      expect(result.liveQuantity).toBe(0);
      expect(result.totalAmount).toBe(0);
      expect(result.mortalityRate).toBe(0);
    });
  });

  describe('getPurchaseReports', () => {
    it('should fetch purchase reports with filters', async () => {
      const mockReports = {
        totalPurchases: 100,
        totalAmount: 500000,
        averageAmount: 5000,
      };

      httpClient.get.mockResolvedValue(mockReports);

      const filters = {
        startDate: '2024-01-01',
        endDate: '2024-01-31',
        vendorId: 'v1',
        groupBy: 'vendor',
      };

      const result = await purchaseApi.getPurchaseReports(filters);

      expect(httpClient.get).toHaveBeenCalledWith(
        API_ENDPOINTS.PURCHASES.REPORTS,
        expect.objectContaining({
          params: expect.objectContaining({
            vendorId: 'v1',
            groupBy: 'vendor',
          }),
        })
      );
      expect(result.success).toBe(true);
      expect(result.data).toEqual(mockReports);
    });
  });
});
