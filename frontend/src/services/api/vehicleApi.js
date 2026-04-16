import httpClient from '../httpClient';
import API_ENDPOINTS from '../apiEndpoints';
import { ApiResponseHandler } from '../apiUtils';
import { ErrorHandler } from '../errorHandler';

const vehicleApi = {
  getAll: async (params = {}) => {
    try {
      const url = API_ENDPOINTS.VEHICLES.BASE;
      const response = await httpClient.get(url, { params });
      return ApiResponseHandler.handleSuccess(response);
    } catch (error) {
      const handled = ErrorHandler.handleError(error);
      throw handled.error;
    }
  },
  getById: async id => {
    try {
      const url = API_ENDPOINTS.VEHICLES.BY_ID(id);
      const response = await httpClient.get(url);
      return ApiResponseHandler.handleSuccess(response);
    } catch (error) {
      const handled = ErrorHandler.handleError(error);
      throw handled.error;
    }
  },
  create: async payload => {
    try {
      const url = API_ENDPOINTS.VEHICLES.BASE;
      const response = await httpClient.post(url, payload);
      return ApiResponseHandler.handleSuccess(response);
    } catch (error) {
      const handled = ErrorHandler.handleError(error);
      throw handled.error;
    }
  },
  update: async (id, payload) => {
    try {
      const url = API_ENDPOINTS.VEHICLES.BY_ID(id);
      const response = await httpClient.put(url, payload);
      return ApiResponseHandler.handleSuccess(response);
    } catch (error) {
      const handled = ErrorHandler.handleError(error);
      throw handled.error;
    }
  },
  remove: async id => {
    try {
      const url = API_ENDPOINTS.VEHICLES.BY_ID(id);
      const response = await httpClient.delete(url);
      return ApiResponseHandler.handleSuccess(response);
    } catch (error) {
      const handled = ErrorHandler.handleError(error);
      throw handled.error;
    }
  },
};

export default vehicleApi;


