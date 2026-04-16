/**
 * Profile API Service
 * Handles all profile-related API calls
 */

import httpClient from './httpClient';

export const profileApiService = {
  /**
   * Get current user profile
   */
  getCurrentUserProfile: async () => {
    const response = await httpClient.get('/profile/user');
    return response;
  },

  /**
   * Upload company logo
   */
  uploadCompanyLogo: async (logoFile) => {
    const formData = new FormData();
    formData.append('logo', logoFile);
    
    const response = await httpClient.post('/profile/company-logo', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response;
  },

  /**
   * Get company logo info
   */
  getCompanyLogoInfo: async () => {
    const response = await httpClient.get('/profile/company-logo');
    return response;
  },

  /**
   * Get company logo image URL
   */
  getCompanyLogoImageUrl: () => {
    return `${httpClient.getInstance().defaults.baseURL}/profile/company-logo/image`;
  },

  /**
   * Update user profile
   */
  updateUserProfile: async (profileData) => {
    const response = await httpClient.put('/profile/user', profileData);
    return response;
  },
};