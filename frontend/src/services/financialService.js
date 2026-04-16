/**
 * Financial Service - Super Admin API calls
 */
import httpClient from './httpClient';

const BASE = '/superadmin/financials';

const financialService = {
  getSummary: (params = {}) =>
    httpClient.get(`${BASE}/summary`, { params }),

  getSales: (params = {}) =>
    httpClient.get(`${BASE}/sales`, { params }),

  getExpenses: (params = {}) =>
    httpClient.get(`${BASE}/expenses`, { params }),

  getProfit: (params = {}) =>
    httpClient.get(`${BASE}/profit`, { params }),
};

export default financialService;
