import axiosInstance from '../utils/axiosInstance';

// Use the synchronized axios instance for all superadmin requests
const api = {
  get: (url, config) => axiosInstance.get(`/superadmin${url}`, config),
  post: (url, data, config) => axiosInstance.post(`/superadmin${url}`, data, config),
  put: (url, data, config) => axiosInstance.put(`/superadmin${url}`, data, config),
  delete: (url, config) => axiosInstance.delete(`/superadmin${url}`, config),
};

export default api;
