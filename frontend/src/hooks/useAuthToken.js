/**
 * Authentication Token Hook
 * Provides utilities for managing authentication tokens
 */

import { useCallback, useEffect, useRef } from 'react';
import { useAuth } from '../contexts/AuthContext';

/**
 * Hook for managing authentication tokens
 * @returns {Object} Token management utilities
 */
export const useAuthToken = () => {
  const { token, refreshAuthToken, logout, isAuthenticated } = useAuth();
  const refreshTimeoutRef = useRef(null);

  /**
   * Decode JWT token to get expiration time
   */
  const decodeToken = useCallback(token => {
    if (!token) return null;

    try {
      const base64Url = token.split('.')[1];
      const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
      const jsonPayload = decodeURIComponent(
        atob(base64)
          .split('')
          .map(c => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2))
          .join('')
      );
      return JSON.parse(jsonPayload);
    } catch (error) {
      console.error('Error decoding token:', error);
      return null;
    }
  }, []);

  /**
   * Check if token is expired
   */
  const isTokenExpired = useCallback(
    token => {
      const decoded = decodeToken(token);
      if (!decoded || !decoded.exp) return true;

      const currentTime = Date.now() / 1000;
      return decoded.exp < currentTime;
    },
    [decodeToken]
  );

  /**
   * Get token expiration time
   */
  const getTokenExpiration = useCallback(
    token => {
      const decoded = decodeToken(token);
      return decoded?.exp ? new Date(decoded.exp * 1000) : null;
    },
    [decodeToken]
  );

  /**
   * Get time until token expires (in milliseconds)
   */
  const getTimeUntilExpiration = useCallback(
    token => {
      const expiration = getTokenExpiration(token);
      if (!expiration) return 0;

      return Math.max(0, expiration.getTime() - Date.now());
    },
    [getTokenExpiration]
  );

  /**
   * Schedule automatic token refresh
   */
  const scheduleTokenRefresh = useCallback(() => {
    if (!token || !isAuthenticated) return;

    // Clear existing timeout
    if (refreshTimeoutRef.current) {
      clearTimeout(refreshTimeoutRef.current);
    }

    const timeUntilExpiration = getTimeUntilExpiration(token);

    // Refresh token 5 minutes before expiration
    const refreshTime = Math.max(0, timeUntilExpiration - 5 * 60 * 1000);

    if (refreshTime > 0) {
      refreshTimeoutRef.current = setTimeout(async () => {
        try {
          await refreshAuthToken();
        } catch (error) {
          console.error('Automatic token refresh failed:', error);
          logout();
        }
      }, refreshTime);
    } else if (isTokenExpired(token)) {
      // Token is already expired, logout immediately
      logout();
    }
  }, [
    token,
    isAuthenticated,
    getTimeUntilExpiration,
    isTokenExpired,
    refreshAuthToken,
    logout,
  ]);

  /**
   * Manually refresh token if needed
   */
  const refreshTokenIfNeeded = useCallback(async () => {
    if (!token || !isAuthenticated) return false;

    // Check if token expires within next 10 minutes
    const timeUntilExpiration = getTimeUntilExpiration(token);
    const shouldRefresh = timeUntilExpiration < 10 * 60 * 1000;

    if (shouldRefresh) {
      try {
        const result = await refreshAuthToken();
        return result.success;
      } catch (error) {
        console.error('Token refresh failed:', error);
        return false;
      }
    }

    return true;
  }, [token, isAuthenticated, getTimeUntilExpiration, refreshAuthToken]);

  /**
   * Get token info
   */
  const getTokenInfo = useCallback(() => {
    if (!token) return null;

    const decoded = decodeToken(token);
    const expiration = getTokenExpiration(token);
    const timeUntilExpiration = getTimeUntilExpiration(token);
    const isExpired = isTokenExpired(token);

    return {
      decoded,
      expiration,
      timeUntilExpiration,
      isExpired,
      isValid: !isExpired && decoded !== null,
    };
  }, [
    token,
    decodeToken,
    getTokenExpiration,
    getTimeUntilExpiration,
    isTokenExpired,
  ]);

  // Set up automatic token refresh
  useEffect(() => {
    if (isAuthenticated && token) {
      scheduleTokenRefresh();
    }

    // Cleanup timeout on unmount
    return () => {
      if (refreshTimeoutRef.current) {
        clearTimeout(refreshTimeoutRef.current);
      }
    };
  }, [isAuthenticated, token, scheduleTokenRefresh]);

  return {
    token,
    isTokenExpired: token ? isTokenExpired(token) : true,
    getTokenInfo,
    refreshTokenIfNeeded,
    scheduleTokenRefresh,
    timeUntilExpiration: token ? getTimeUntilExpiration(token) : 0,
  };
};
