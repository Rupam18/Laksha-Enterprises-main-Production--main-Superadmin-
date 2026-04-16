/**
 * Authentication related type definitions and data models
 */

import { UserRole } from './common';

/**
 * User data model
 * @typedef {Object} User
 * @property {string} id - Unique user ID
 * @property {string} email - User email address
 * @property {string} firstName - User first name
 * @property {string} lastName - User last name
 * @property {string} fullName - User full name
 * @property {string} role - User role (ADMIN, ACCOUNTANT, STAFF)
 * @property {Array<string>} permissions - User permissions
 * @property {boolean} isActive - Whether user is active
 * @property {Date} lastLoginAt - Last login timestamp
 * @property {Date} createdAt - Creation timestamp
 * @property {Date} updatedAt - Last update timestamp
 * @property {Object} preferences - User preferences
 */
export const createUser = () => ({
  id: '',
  email: '',
  firstName: '',
  lastName: '',
  fullName: '',
  role: UserRole.STAFF,
  permissions: [],
  isActive: true,
  lastLoginAt: null,
  createdAt: new Date(),
  updatedAt: new Date(),
  preferences: {
    theme: 'light',
    language: 'en',
    dateFormat: 'DD/MM/YYYY',
    currency: 'INR',
    notifications: {
      email: true,
      push: true,
      sms: false,
    },
  },
});

/**
 * Login request data model
 * @typedef {Object} LoginRequest
 */
export const createLoginRequest = () => ({
  email: '',
  password: '',
  rememberMe: false,
});

/**
 * Login response data model
 * @typedef {Object} LoginResponse
 */
export const createLoginResponse = () => ({
  user: null,
  token: '',
  refreshToken: '',
  expiresIn: 0,
  tokenType: 'Bearer',
  permissions: [],
});

/**
 * Change password request data model
 * @typedef {Object} ChangePasswordRequest
 */
export const createChangePasswordRequest = () => ({
  currentPassword: '',
  newPassword: '',
  confirmPassword: '',
});

/**
 * Reset password request data model
 * @typedef {Object} ResetPasswordRequest
 */
export const createResetPasswordRequest = () => ({
  email: '',
});

/**
 * Reset password confirm request data model
 * @typedef {Object} ResetPasswordConfirmRequest
 */
export const createResetPasswordConfirmRequest = () => ({
  token: '',
  newPassword: '',
  confirmPassword: '',
});

/**
 * Auth context state
 * @typedef {Object} AuthState
 */
export const createAuthState = () => ({
  user: null,
  token: '',
  refreshToken: '',
  isAuthenticated: false,
  isLoading: false,
  error: null,
  permissions: [],
});

/**
 * User session information
 * @typedef {Object} UserSession
 */
export const createUserSession = () => ({
  id: '',
  userId: '',
  token: '',
  deviceInfo: '',
  ipAddress: '',
  userAgent: '',
  isActive: true,
  expiresAt: new Date(),
  createdAt: new Date(),
  lastActivityAt: new Date(),
});

/**
 * User profile update request
 * @typedef {Object} UpdateProfileRequest
 */
export const createUpdateProfileRequest = () => ({
  firstName: '',
  lastName: '',
  email: '',
  preferences: {
    theme: 'light',
    language: 'en',
    dateFormat: 'DD/MM/YYYY',
    currency: 'INR',
    notifications: {
      email: true,
      push: true,
      sms: false,
    },
  },
});

/**
 * Permission definition
 * @typedef {Object} Permission
 */
export const createPermission = () => ({
  id: '',
  name: '',
  description: '',
  resource: '',
  action: '', // CREATE, READ, UPDATE, DELETE
  isActive: true,
});

/**
 * Role definition with permissions
 * @typedef {Object} Role
 */
export const createRole = () => ({
  id: '',
  name: '',
  description: '',
  permissions: [],
  isActive: true,
  createdAt: new Date(),
  updatedAt: new Date(),
});

/**
 * Validate login credentials
 * @param {Object} credentials - Login credentials
 * @returns {Object} Validation result with isValid and errors
 */
export const validateLoginCredentials = credentials => {
  const errors = [];

  if (!credentials.email) {
    errors.push('Email is required');
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(credentials.email)) {
    errors.push('Valid email address is required');
  }

  if (!credentials.password) {
    errors.push('Password is required');
  } else if (credentials.password.length < 6) {
    errors.push('Password must be at least 6 characters');
  }

  return {
    isValid: errors.length === 0,
    errors,
  };
};

/**
 * Validate password change request
 * @param {Object} passwordData - Password change data
 * @returns {Object} Validation result with isValid and errors
 */
export const validatePasswordChange = passwordData => {
  const errors = [];

  if (!passwordData.currentPassword) {
    errors.push('Current password is required');
  }

  if (!passwordData.newPassword) {
    errors.push('New password is required');
  } else if (passwordData.newPassword.length < 8) {
    errors.push('New password must be at least 8 characters');
  }

  if (passwordData.newPassword !== passwordData.confirmPassword) {
    errors.push('Passwords do not match');
  }

  if (passwordData.currentPassword === passwordData.newPassword) {
    errors.push('New password must be different from current password');
  }

  return {
    isValid: errors.length === 0,
    errors,
  };
};
