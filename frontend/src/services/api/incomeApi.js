import BaseApiService from './baseApi';
import API_ENDPOINTS from '../apiEndpoints';
import { ApiResponseHandler } from '../apiUtils';

class IncomeApiService extends BaseApiService {
  constructor() {
    super(API_ENDPOINTS.INCOME.BASE);
  }

  async list() {
    const resp = await this.httpClient.get(this.baseEndpoint);
    return ApiResponseHandler.handleSuccess(resp);
  }

  async create(payload) {
    const resp = await this.httpClient.post(this.baseEndpoint, payload);
    return ApiResponseHandler.handleSuccess(resp);
  }

  async createMultipart(formData) {
    const resp = await this.httpClient.post(
      `${this.baseEndpoint}/upload`,
      formData,
      { headers: { 'Content-Type': 'multipart/form-data' } }
    );
    return ApiResponseHandler.handleSuccess(resp);
  }

  async sum(start, end) {
    const params = new URLSearchParams();
    if (start) params.append('start', start);
    if (end) params.append('end', end);
    const resp = await this.httpClient.get(`${API_ENDPOINTS.INCOME.SUM}?${params.toString()}`);
    return ApiResponseHandler.handleSuccess(resp);
  }
}

const incomeApi = new IncomeApiService();
export default incomeApi;


