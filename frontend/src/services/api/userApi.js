/**
 * User Management API Service
 * Handles all user-related API calls
 */

import httpClient from '../httpClient';

class UserApiService {
  /**
   * Get all users with pagination
   */
  async getUsers(params = {}) {
    const response = await httpClient.get('/users', { params });
    return response;
  }

  /**
   * Get user by ID
   */
  async getUserById(id) {
    const response = await httpClient.get(`/users/${id}`);
    return response;
  }

  /**
   * Get user by username
   */
  async getUserByUsername(username) {
    const response = await httpClient.get(`/users/username/${username}`);
    return response;
  }

  /**
   * Get users by role
   */
  async getUsersByRole(role) {
    const response = await httpClient.get(`/users/role/${role}`);
    return response;
  }

  /**
   * Get active users
   */
  async getActiveUsers() {
    const response = await httpClient.get('/users/active');
    return response;
  }

  /**
   * Create new user
   */
  async createUser(userData) {
    const response = await httpClient.post('/users', userData);
    return response;
  }

  /**
   * Update user
   */
  async updateUser(id, userData) {
    const response = await httpClient.put(`/users/${id}`, userData);
    return response;
  }

  /**
   * Delete user
   */
  async deleteUser(id) {
    const response = await httpClient.delete(`/users/${id}`);
    return response;
  }

  /**
   * Activate user
   */
  async activateUser(id) {
    const response = await httpClient.put(`/users/${id}/activate`);
    return response;
  }

  /**
   * Deactivate user
   */
  async deactivateUser(id) {
    const response = await httpClient.put(`/users/${id}/deactivate`);
    return response;
  }

  /**
   * Change user password
   */
  async changePassword(id, passwordData) {
    const response = await httpClient.put(`/users/${id}/change-password`, passwordData);
    return response;
  }

  /**
   * Reset user password
   */
  async resetPassword(id, passwordData) {
    const response = await httpClient.put(`/users/${id}/reset-password`, passwordData);
    return response;
  }

  /**
   * Check if username is available
   */
  async checkUsernameAvailability(username) {
    const response = await httpClient.get(`/users/check-username/${username}`);
    return response;
  }

  /**
   * Check if email is available
   */
  async checkEmailAvailability(email) {
    const response = await httpClient.get(`/users/check-email/${email}`);
    return response;
  }

  /**
   * Get user statistics
   */
  async getUserStats() {
    const response = await httpClient.get('/users/stats');
    return response;
  }
}

export const userApiService = new UserApiService();
export default userApiService;
