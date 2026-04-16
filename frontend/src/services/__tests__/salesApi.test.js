/**
 * Sales API service tests
 */

import salesApi from '../api/salesApi';
import httpClient from '../httpClient';
import { API_ENDPOINTS } from '../apiEndpoints';

// Mock the HTTP client
jest.mock('../httpClient');

describe('SalesApiService', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('getSaleDetails', () => {
    it('should fetch sale details with attachments', async () => {
      const mockSale = { id: '1', customerId: 'c1', quantity: 100 };
      const mockAttachments = [{ id: 'a1', filename: 'invoice.pdf' }];

      httpClient.get
        .mockResolvedValueOnce(mockSale)
        .mockResolvedValueOnce(mockAttachments);

      const result = await salesApi.getSaleDetails('1');

      expect(result.success).toBe(true);
      expect(result.data.id).toBe('1');
      expect(result.data.attachments).toEqual(mockAttachments);
    });
  });

  describe('getSalesByCustomer', () => {
    it('should fetch sales by customer with filters', async () => {
      const mockSales = {
        data: [{ id: '1', customerId: 'c1' }],
        pagination: { page: 1, size: 10, total: 1 },
      };

      httpClient.get.mockResolvedValue(mockSales);

      const filters = {
        page: 1,
        size: 10,
        startDate: '2024-01-01',
        endDate: '2024-01-31',
        paymentStatus: 'pending',
      };

      const result = await salesApi.getSalesByCustomer('c1', filters);

      expect(httpClient.get).toHaveBeenCalledWith(
        API_ENDPOINTS.SALES.BY_CUSTOMER('c1'),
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

  describe('calculateSaleTotals', () => {
    it('should calculate sale totals correctly', () => {
      const saleData = {
        quantity: 100,
        weight: 5000,
        rate: 60,
        mortalityAtCustomer: 2,
      };
      const purchaseCost = 250000;

      const result = salesApi.calculateSaleTotals(saleData, purchaseCost);

      expect(result.liveQuantity).toBe(98);
      expect(result.averageWeight).toBe(50);
      expect(result.saleAmount).toBe(300000);
      expect(result.profitAmount).toBe(50000);
      expect(result.profitMargin).toBe(20);
      expect(result.mortalityRate).toBe(2);
    });

    it('should handle zero values correctly', () => {
      const saleData = {
        quantity: 0,
        weight: 0,
        rate: 0,
        mortalityAtCustomer: 0,
      };

      const result = salesApi.calculateSaleTotals(saleData, 0);

      expect(result.liveQuantity).toBe(0);
      expect(result.averageWeight).toBe(0);
      expect(result.saleAmount).toBe(0);
      expect(result.profitAmount).toBe(0);
      expect(result.mortalityRate).toBe(0);
    });
  });

  describe('getProfitAnalysis', () => {
    it('should fetch profit analysis with filters', async () => {
      const mockAnalysis = {
        totalProfit: 100000,
        averageMargin: 15.5,
        topCustomers: [],
      };

      httpClient.get.mockResolvedValue(mockAnalysis);

      const filters = {
        startDate: '2024-01-01',
        endDate: '2024-01-31',
        customerId: 'c1',
        groupBy: 'customer',
      };

      const result = await salesApi.getProfitAnalysis(filters);

      expect(httpClient.get).toHaveBeenCalledWith(
        API_ENDPOINTS.SALES.PROFIT_ANALYSIS,
        expect.objectContaining({
          params: expect.objectContaining({
            customerId: 'c1',
            groupBy: 'customer',
          }),
        })
      );
      expect(result.success).toBe(true);
      expect(result.data).toEqual(mockAnalysis);
    });
  });

  describe('uploadSaleInvoice', () => {
    it('should upload sale invoice', async () => {
      const mockFile = new File(['test'], 'invoice.pdf', {
        type: 'application/pdf',
      });
      const mockResponse = { id: '1', filename: 'invoice.pdf' };
      const mockProgress = jest.fn();

      httpClient.uploadFile.mockResolvedValue(mockResponse);

      const result = await salesApi.uploadSaleInvoice(
        '1',
        mockFile,
        mockProgress
      );

      expect(httpClient.uploadFile).toHaveBeenCalledWith(
        API_ENDPOINTS.SALES.UPLOAD_INVOICE('1'),
        expect.any(FormData),
        mockProgress
      );
      expect(result.success).toBe(true);
      expect(result.data).toEqual(mockResponse);
    });
  });
});
