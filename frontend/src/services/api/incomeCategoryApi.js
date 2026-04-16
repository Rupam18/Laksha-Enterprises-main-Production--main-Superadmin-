import BaseApiService from './baseApi';
import { API_ENDPOINTS } from '../apiEndpoints';
import { ApiResponseHandler } from '../apiUtils';

class IncomeCategoryApiService extends BaseApiService {
  constructor() {
    super(API_ENDPOINTS.INCOME_CATEGORIES.BASE);
  }

  async list() {
    const resp = await this.httpClient.get(this.baseEndpoint);
    return ApiResponseHandler.handleSuccess(resp);
  }

  async create(name, description = null) {
    const resp = await this.httpClient.post(this.baseEndpoint, { categoryName: name, description, isActive: true });
    return ApiResponseHandler.handleSuccess(resp);
  }

  async update(id, payload) {
    const resp = await this.httpClient.put(`${this.baseEndpoint}/${id}`, payload);
    return ApiResponseHandler.handleSuccess(resp);
  }

  async remove(id) {
    const resp = await this.httpClient.delete(`${this.baseEndpoint}/${id}`);
    return ApiResponseHandler.handleSuccess(resp);
  }

  async activate(id) {
    const resp = await this.httpClient.put(`${this.baseEndpoint}/${id}/activate`);
    return ApiResponseHandler.handleSuccess(resp);
  }

  async deactivate(id) {
    const resp = await this.httpClient.put(`${this.baseEndpoint}/${id}/deactivate`);
    return ApiResponseHandler.handleSuccess(resp);
  }
}

const incomeCategoryApi = new IncomeCategoryApiService();
export default incomeCategoryApi;


