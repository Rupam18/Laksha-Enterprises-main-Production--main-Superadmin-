import BaseApiService from './baseApi';
import { API_ENDPOINTS } from '../apiEndpoints';
import { ApiResponseHandler } from '../apiUtils';
import { ErrorHandler } from '../errorHandler';

class ProfileApiService extends BaseApiService {
  constructor() {
    super('/profile');
  }

  async getProfile() {
    try {
      const response = await this.httpClient.get(`${this.baseEndpoint}`);
      return ApiResponseHandler.handleSuccess(response);
    } catch (error) {
      const handledError = ErrorHandler.handleError(error);
      throw handledError.error;
    }
  }

  async updateProfile(profileData) {
    try {
      const response = await this.httpClient.put(`${this.baseEndpoint}`, profileData);
      return ApiResponseHandler.handleSuccess(response);
    } catch (error) {
      const handledError = ErrorHandler.handleError(error);
      throw handledError.error;
    }
  }

  async uploadCompanyLogo(logoFile) {
    try {
      const formData = new FormData();
      formData.append('logo', logoFile);
      
      const response = await this.httpClient.post(`${this.baseEndpoint}/company-logo`, formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });
      return ApiResponseHandler.handleSuccess(response);
    } catch (error) {
      const handledError = ErrorHandler.handleError(error);
      throw handledError.error;
    }
  }

  async getCompanyLogo() {
    try {
      const response = await this.httpClient.get(`${this.baseEndpoint}/company-logo`);
      return ApiResponseHandler.handleSuccess(response);
    } catch (error) {
      const handledError = ErrorHandler.handleError(error);
      throw handledError.error;
    }
  }
}

const profileApi = new ProfileApiService();
export default profileApi;