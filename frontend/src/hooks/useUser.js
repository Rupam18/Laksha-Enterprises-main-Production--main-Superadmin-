/**
 * User Management Hook
 * Provides user management functionality and state
 */

import { useState, useEffect, useCallback } from 'react';
import { userApiService } from '../services/api/userApi';
import { useAuth } from '../contexts/AuthContext';

export const useUser = () => {
  const { user: currentUser } = useAuth();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [filters, setFilters] = useState({
    role: '',
    isActive: '',
    search: '',
    page: 0,
    size: 10,
    sort: 'createdAt,desc'
  });

  /**
   * Load users with current filters
   */
  const loadUsers = useCallback(async () => {
    setLoading(true);
    setError(null);
    
    try {
      console.log('Loading users with filters:', filters);
      // Load all users from API (no filters sent to backend)
      const response = await userApiService.getUsers({});
      console.log('Full API Response:', response);
      
      let usersData = response.responseData?.content || [];
      console.log('Raw users data:', usersData);
      
      // Apply client-side filtering
      if (filters.search) {
        const searchTerm = filters.search.toLowerCase();
        usersData = usersData.filter(user => 
          user.username?.toLowerCase().includes(searchTerm) ||
          user.fullName?.toLowerCase().includes(searchTerm) ||
          user.email?.toLowerCase().includes(searchTerm)
        );
        console.log('After search filter:', usersData);
      }
      
      if (filters.role) {
        usersData = usersData.filter(user => user.role === filters.role);
        console.log('After role filter:', usersData);
      }
      
      if (filters.isActive !== '' && filters.isActive !== null && filters.isActive !== undefined) {
        usersData = usersData.filter(user => user.isActive === filters.isActive);
        console.log('After status filter:', usersData);
      }
      
      console.log('Final filtered users:', usersData);
      setUsers(usersData);
    } catch (err) {
      console.error('Error loading users:', err);
      setError(err.message || 'Failed to load users');
    } finally {
      setLoading(false);
    }
  }, [filters]);

  // Debounced search effect
  useEffect(() => {
    const timeoutId = setTimeout(() => {
      loadUsers();
    }, 300); // 300ms delay for search

    return () => clearTimeout(timeoutId);
  }, [filters.search, loadUsers]);

  // Immediate effect for role and status filters
  useEffect(() => {
    loadUsers();
  }, [filters.role, filters.isActive, loadUsers]);

  /**
   * Create new user
   */
  const createUser = async (userData) => {
    try {
      const response = await userApiService.createUser(userData);
      await loadUsers(); // Refresh the list
      return { success: true, data: response.responseData };
    } catch (err) {
      return { success: false, error: err.message || 'Failed to create user' };
    }
  };

  /**
   * Update user
   */
  const updateUser = async (id, userData) => {
    try {
      const response = await userApiService.updateUser(id, userData);
      await loadUsers(); // Refresh the list
      return { success: true, data: response.responseData };
    } catch (err) {
      return { success: false, error: err.message || 'Failed to update user' };
    }
  };

  /**
   * Delete user
   */
  const deleteUser = async (id) => {
    try {
      await userApiService.deleteUser(id);
      await loadUsers(); // Refresh the list
      return { success: true };
    } catch (err) {
      return { success: false, error: err.message || 'Failed to delete user' };
    }
  };

  /**
   * Activate user
   */
  const activateUser = async (id) => {
    try {
      await userApiService.activateUser(id);
      await loadUsers(); // Refresh the list
      return { success: true };
    } catch (err) {
      return { success: false, error: err.message || 'Failed to activate user' };
    }
  };

  /**
   * Deactivate user
   */
  const deactivateUser = async (id) => {
    try {
      await userApiService.deactivateUser(id);
      await loadUsers(); // Refresh the list
      return { success: true };
    } catch (err) {
      return { success: false, error: err.message || 'Failed to deactivate user' };
    }
  };

  /**
   * Change user password
   */
  const changePassword = async (id, passwordData) => {
    try {
      const response = await userApiService.changePassword(id, passwordData);
      return { success: true, data: response.responseData };
    } catch (err) {
      return { success: false, error: err.message || 'Failed to change password' };
    }
  };

  /**
   * Reset user password
   */
  const resetPassword = async (id, passwordData) => {
    try {
      const response = await userApiService.resetPassword(id, passwordData);
      return { success: true, data: response.responseData };
    } catch (err) {
      return { success: false, error: err.message || 'Failed to reset password' };
    }
  };

  /**
   * Update filters
   */
  const updateFilters = (newFilters) => {
    setFilters(prev => ({ ...prev, ...newFilters, page: 0 }));
  };

  /**
   * Clear filters
   */
  const clearFilters = () => {
    setFilters({
      role: '',
      isActive: '',
      search: '',
      page: 0,
      size: 10,
      sort: 'createdAt,desc'
    });
  };

  /**
   * Check if username is available
   */
  const checkUsernameAvailability = async (username) => {
    try {
      const response = await userApiService.checkUsernameAvailability(username);
      return response.responseData?.available || false;
    } catch (err) {
      return false;
    }
  };

  /**
   * Check if email is available
   */
  const checkEmailAvailability = async (email) => {
    try {
      const response = await userApiService.checkEmailAvailability(email);
      return response.responseData?.available || false;
    } catch (err) {
      return false;
    }
  };

  // Load users when filters change
  useEffect(() => {
    loadUsers();
  }, [loadUsers]);

  /**
   * Get user by ID
   */
  const getUserById = async (id) => {
    try {
      const response = await userApiService.getUserById(id);
      return response;
    } catch (err) {
      throw new Error(err.message || 'Failed to get user');
    }
  };

  return {
    users,
    loading,
    error,
    filters,
    currentUser,
    loadUsers,
    createUser,
    updateUser,
    deleteUser,
    activateUser,
    deactivateUser,
    changePassword,
    resetPassword,
    getUserById,
    updateFilters,
    clearFilters,
    checkUsernameAvailability,
    checkEmailAvailability
  };
};

export default useUser;
