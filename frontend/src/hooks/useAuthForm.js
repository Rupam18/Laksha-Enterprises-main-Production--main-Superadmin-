/**
 * Authentication Form Hook
 * Provides utilities for handling authentication forms (login, register, etc.)
 */

import { useState, useCallback } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useNavigate, useLocation } from 'react-router-dom';

/**
 * Hook for managing authentication forms
 * @param {Object} options - Configuration options
 * @returns {Object} Form utilities and state
 */
export const useAuthForm = (options = {}) => {
  const {
    redirectOnSuccess = '/dashboard',
    redirectOnError = null,
    clearErrorOnChange = true,
  } = options;

  const { login, logout, error, isLoading, clearError } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [formData, setFormData] = useState({
    email: '',
    password: '',
    rememberMe: false,
  });

  const [formErrors, setFormErrors] = useState({});
  const [touched, setTouched] = useState({});

  /**
   * Handle input change
   */
  const handleChange = useCallback(
    e => {
      const { name, value, type, checked } = e.target;
      const fieldValue = type === 'checkbox' ? checked : value;

      setFormData(prev => ({
        ...prev,
        [name]: fieldValue,
      }));

      // Clear field error when user starts typing
      if (formErrors[name]) {
        setFormErrors(prev => ({
          ...prev,
          [name]: '',
        }));
      }

      // Clear auth error if configured
      if (clearErrorOnChange && error) {
        clearError();
      }
    },
    [formErrors, error, clearError, clearErrorOnChange]
  );

  /**
   * Handle input blur
   */
  const handleBlur = useCallback(
    e => {
      const { name } = e.target;
      setTouched(prev => ({
        ...prev,
        [name]: true,
      }));

      // Validate field on blur
      validateField(name, formData[name]);
    },
    [formData]
  );

  /**
   * Validate individual field
   */
  const validateField = useCallback((name, value) => {
    let error = '';

    switch (name) {
      case 'email':
        if (!value) {
          error = 'Email is required';
        } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
          error = 'Please enter a valid email address';
        }
        break;

      case 'password':
        if (!value) {
          error = 'Password is required';
        } else if (value.length < 6) {
          error = 'Password must be at least 6 characters';
        }
        break;

      default:
        break;
    }

    setFormErrors(prev => ({
      ...prev,
      [name]: error,
    }));

    return error === '';
  }, []);

  /**
   * Validate entire form
   */
  const validateForm = useCallback(() => {
    const errors = {};
    let isValid = true;

    // Validate email
    if (!formData.email) {
      errors.email = 'Email is required';
      isValid = false;
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      errors.email = 'Please enter a valid email address';
      isValid = false;
    }

    // Validate password
    if (!formData.password) {
      errors.password = 'Password is required';
      isValid = false;
    } else if (formData.password.length < 6) {
      errors.password = 'Password must be at least 6 characters';
      isValid = false;
    }

    setFormErrors(errors);
    return isValid;
  }, [formData]);

  /**
   * Handle form submission
   */
  const handleSubmit = useCallback(
    async e => {
      e.preventDefault();

      // Clear previous errors
      clearError();

      // Validate form
      if (!validateForm()) {
        return;
      }

      try {
        const result = await login({
          email: formData.email,
          password: formData.password,
        });

        if (result.success) {
          // Get redirect path from location state or use default
          const from = location.state?.from?.pathname || redirectOnSuccess;
          navigate(from, { replace: true });
        } else {
          // Login failed, error is handled by auth context
          if (redirectOnError) {
            navigate(redirectOnError);
          }
        }
      } catch (error) {
        console.error('Login error:', error);
      }
    },
    [
      formData,
      login,
      navigate,
      location,
      redirectOnSuccess,
      redirectOnError,
      validateForm,
      clearError,
    ]
  );

  /**
   * Handle logout
   */
  const handleLogout = useCallback(async () => {
    try {
      await logout();
      navigate('/auth/login');
    } catch (error) {
      console.error('Logout error:', error);
    }
  }, [logout, navigate]);

  /**
   * Reset form
   */
  const resetForm = useCallback(() => {
    setFormData({
      email: '',
      password: '',
      rememberMe: false,
    });
    setFormErrors({});
    setTouched({});
    clearError();
  }, [clearError]);

  /**
   * Set form data
   */
  const setFormField = useCallback((name, value) => {
    setFormData(prev => ({
      ...prev,
      [name]: value,
    }));
  }, []);

  /**
   * Get field error
   */
  const getFieldError = useCallback(
    name => {
      return touched[name] ? formErrors[name] : '';
    },
    [formErrors, touched]
  );

  /**
   * Check if field has error
   */
  const hasFieldError = useCallback(
    name => {
      return touched[name] && !!formErrors[name];
    },
    [formErrors, touched]
  );

  /**
   * Check if form is valid
   */
  const isFormValid = useCallback(() => {
    return (
      Object.keys(formErrors).length === 0 &&
      formData.email &&
      formData.password
    );
  }, [formErrors, formData]);

  return {
    // Form data
    formData,
    formErrors,
    touched,

    // Form handlers
    handleChange,
    handleBlur,
    handleSubmit,
    handleLogout,

    // Utilities
    resetForm,
    setFormField,
    getFieldError,
    hasFieldError,
    isFormValid,
    validateForm,

    // Auth state
    isLoading,
    error,
  };
};
