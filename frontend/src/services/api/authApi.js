/**
 * Authentication API service
 * Handles all authentication-related API calls
 */

import httpClient from '../httpClient';
import { API_ENDPOINTS } from '../apiEndpoints';
import { ApiResponseHandler } from '../apiUtils';
import { ErrorHandler } from '../errorHandler';

/**
 * Authentication API service class
 */
class AuthApiService {
  /**
   * Login user with credentials
   * @param {Object} credentials - Login credentials
   * @returns {Promise<Object>} Login response with user and token
   */
  async login(credentials) {
    try {
      const response = await httpClient.post(
        API_ENDPOINTS.AUTH.LOGIN,
        credentials
      );

      // Store tokens after successful login
      if (response.token) {
        httpClient.setAuthToken(response.token);
      }
      if (response.refreshToken) {
        httpClient.setRefreshToken(response.refreshToken);
      }

      return ApiResponseHandler.handleSuccess(response);
    } catch (error) {
      const handledError = ErrorHandler.handleError(error);
      throw handledError.error;
    }
  }

  /**
   * Logout current user
   * @returns {Promise<Object>} Logout response
   */
  async logout() {
    try {
      const response = await httpClient.post(API_ENDPOINTS.AUTH.LOGOUT);

      // Clear tokens after logout
      httpClient.clearAuthTokens();

      return ApiResponseHandler.handleSuccess(response);
    } catch (error) {
      // Clear tokens even if logout request fails
      httpClient.clearAuthTokens();

      const handledError = ErrorHandler.handleError(error);
      throw handledError.error;
    }
  }

  /**
   * Get current user profile
   * @returns {Promise<Object>} User profile data
   */
  async getProfile() {
    try {
      const response = await httpClient.get(API_ENDPOINTS.AUTH.PROFILE);
      return ApiResponseHandler.handleSuccess(response);
    } catch (error) {
      const handledError = ErrorHandler.handleError(error);
      throw handledError.error;
    }
  }

  /**
   * Update user profile
   * @param {Object} profileData - Updated profile data
   * @returns {Promise<Object>} Updated profile response
   */
  async updateProfile(profileData) {
    try {
      const response = await httpClient.put(
        API_ENDPOINTS.AUTH.PROFILE,
        profileData
      );
      return ApiResponseHandler.handleSuccess(response);
    } catch (error) {
      const handledError = ErrorHandler.handleError(error);
      throw handledError.error;
    }
  }

  /**
   * Change user password
   * @param {Object} passwordData - Password change data
   * @returns {Promise<Object>} Password change response
   */
  async changePassword(passwordData) {
    try {
      const response = await httpClient.post(
        API_ENDPOINTS.AUTH.CHANGE_PASSWORD,
        passwordData
      );
      return ApiResponseHandler.handleSuccess(response);
    } catch (error) {
      const handledError = ErrorHandler.handleError(error);
      throw handledError.error;
    }
  }

  /**
   * Request password reset
   * @param {Object} resetData - Password reset request data
   * @returns {Promise<Object>} Reset request response
   */
  async requestPasswordReset(resetData) {
    try {
      const response = await httpClient.post(
        API_ENDPOINTS.AUTH.RESET_PASSWORD,
        resetData
      );
      return ApiResponseHandler.handleSuccess(response);
    } catch (error) {
      const handledError = ErrorHandler.handleError(error);
      throw handledError.error;
    }
  }

  /**
   * Confirm password reset with token
   * @param {Object} confirmData - Password reset confirmation data
   * @returns {Promise<Object>} Reset confirmation response
   */
  async confirmPasswordReset(confirmData) {
    try {
      const response = await httpClient.post(
        API_ENDPOINTS.AUTH.RESET_PASSWORD_CONFIRM,
        confirmData
      );
      return ApiResponseHandler.handleSuccess(response);
    } catch (error) {
      const handledError = ErrorHandler.handleError(error);
      throw handledError.error;
    }
  }

  /**
   * Refresh authentication token
   * @returns {Promise<Object>} New token response
   */
  async refreshToken() {
    try {
      const refreshToken = httpClient.getRefreshToken();
      if (!refreshToken) {
        throw new Error('No refresh token available');
      }

      const response = await httpClient.post(API_ENDPOINTS.AUTH.REFRESH, {
        refreshToken,
      });

      // Update stored tokens
      if (response.token) {
        httpClient.setAuthToken(response.token);
      }
      if (response.refreshToken) {
        httpClient.setRefreshToken(response.refreshToken);
      }

      return ApiResponseHandler.handleSuccess(response);
    } catch (error) {
      // Clear tokens if refresh fails
      httpClient.clearAuthTokens();

      const handledError = ErrorHandler.handleError(error);
      throw handledError.error;
    }
  }

  /**
   * Check if user is currently authenticated
   * @returns {boolean} Authentication status
   */
  isAuthenticated() {
    const token = httpClient.getAuthToken();
    return !!token;
  }

  /**
   * Get current auth token
   * @returns {string|null} Current auth token
   */
  getToken() {
    return httpClient.getAuthToken();
  }

  /**
   * Validate current session
   * @returns {Promise<Object>} Session validation response
   */
  async validateSession() {
    try {
      const response = await httpClient.get(API_ENDPOINTS.AUTH.PROFILE);
      return ApiResponseHandler.handleSuccess(response);
    } catch (error) {
      // If session validation fails, clear tokens
      if (error.status === 401) {
        httpClient.clearAuthTokens();
      }

      const handledError = ErrorHandler.handleError(error);
      throw handledError.error;
    }
  }
}

// Create and export singleton instance
const authApi = new AuthApiService();

export default authApi;
