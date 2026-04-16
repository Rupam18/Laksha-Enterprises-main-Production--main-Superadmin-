/**
 * Route Guard Component
 * Advanced route protection with multiple guard types
 */

import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { hasRouteAccess } from './navigationUtils';
import LoadingSpinner from '../components/common/LoadingSpinner';

/**
 * Route guard types
 */
export const GUARD_TYPES = {
  AUTH: 'auth', // Requires authentication
  ROLE: 'role', // Requires specific role
  PERMISSION: 'permission', // Requires specific permission
  CUSTOM: 'custom', // Custom guard function
};

/**
 * RouteGuard component
 * Flexible route protection with multiple guard strategies
 */
const RouteGuard = ({
  children,
  guards = [],
  fallbackComponent = null,
  redirectTo = '/login',
  showLoading = true,
}) => {
  const { user, isAuthenticated, isLoading, permissions } = useAuth();
  const location = useLocation();

  // Show loading spinner while checking authentication
  if (isLoading && showLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  // Process each guard
  for (const guard of guards) {
    const guardResult = processGuard(guard, {
      user,
      isAuthenticated,
      permissions,
      location,
    });

    if (!guardResult.allowed) {
      if (guardResult.redirect) {
        return (
          <Navigate
            to={guardResult.redirect}
            state={{ from: location }}
            replace
          />
        );
      }

      if (fallbackComponent) {
        return fallbackComponent;
      }

      // Default redirect
      return <Navigate to={redirectTo} state={{ from: location }} replace />;
    }
  }

  // All guards passed, render children
  return children;
};

/**
 * Process individual guard
 * @param {Object} guard - Guard configuration
 * @param {Object} context - Guard context (user, auth state, etc.)
 * @returns {Object} Guard result
 */
const processGuard = (guard, context) => {
  const { user, isAuthenticated, permissions, location } = context;

  switch (guard.type) {
    case GUARD_TYPES.AUTH:
      return processAuthGuard(guard, { isAuthenticated, location });

    case GUARD_TYPES.ROLE:
      return processRoleGuard(guard, { user, isAuthenticated });

    case GUARD_TYPES.PERMISSION:
      return processPermissionGuard(guard, { permissions, isAuthenticated });

    case GUARD_TYPES.CUSTOM:
      return processCustomGuard(guard, context);

    default:
      console.warn(`Unknown guard type: ${guard.type}`);
      return { allowed: true };
  }
};

/**
 * Process authentication guard
 */
const processAuthGuard = (guard, { isAuthenticated, location }) => {
  if (!isAuthenticated) {
    return {
      allowed: false,
      redirect: guard.redirectTo || '/login',
    };
  }

  return { allowed: true };
};

/**
 * Process role-based guard
 */
const processRoleGuard = (guard, { user, isAuthenticated }) => {
  if (!isAuthenticated || !user) {
    return {
      allowed: false,
      redirect: '/login',
    };
  }

  const requiredRoles = Array.isArray(guard.roles)
    ? guard.roles
    : [guard.roles];
  const hasRequiredRole = requiredRoles.includes(user.role);

  if (!hasRequiredRole) {
    return {
      allowed: false,
      redirect: guard.redirectTo || '/dashboard',
    };
  }

  return { allowed: true };
};

/**
 * Process permission-based guard
 */
const processPermissionGuard = (guard, { permissions, isAuthenticated }) => {
  if (!isAuthenticated || !permissions) {
    return {
      allowed: false,
      redirect: '/login',
    };
  }

  const requiredPermissions = Array.isArray(guard.permissions)
    ? guard.permissions
    : [guard.permissions];

  const hasAllPermissions = requiredPermissions.every(permission =>
    permissions.includes(permission)
  );

  if (!hasAllPermissions) {
    return {
      allowed: false,
      redirect: guard.redirectTo || '/dashboard',
    };
  }

  return { allowed: true };
};

/**
 * Process custom guard
 */
const processCustomGuard = (guard, context) => {
  if (typeof guard.check !== 'function') {
    console.warn('Custom guard must have a check function');
    return { allowed: true };
  }

  try {
    const result = guard.check(context);

    // Handle boolean result
    if (typeof result === 'boolean') {
      return {
        allowed: result,
        redirect: result ? null : guard.redirectTo || '/dashboard',
      };
    }

    // Handle object result
    if (typeof result === 'object') {
      return {
        allowed: result.allowed !== false,
        redirect:
          result.redirect ||
          (result.allowed === false ? guard.redirectTo : null),
      };
    }

    return { allowed: true };
  } catch (error) {
    console.error('Error in custom guard:', error);
    return { allowed: false, redirect: '/dashboard' };
  }
};

/**
 * Pre-defined guard configurations
 */
export const commonGuards = {
  /**
   * Requires user to be authenticated
   */
  requireAuth: {
    type: GUARD_TYPES.AUTH,
    redirectTo: '/login',
  },

  /**
   * Requires admin role
   */
  requireAdmin: {
    type: GUARD_TYPES.ROLE,
    roles: ['ADMIN'],
    redirectTo: '/dashboard',
  },

  /**
   * Requires manager or admin role (Accounting/Finance)
   */
  requireManager: {
    type: GUARD_TYPES.ROLE,
    roles: ['ADMIN', 'ACCOUNTANT'],
    redirectTo: '/dashboard',
  },

  /**
   * Requires any authenticated user with a valid system role
   */
  requireUser: {
    type: GUARD_TYPES.ROLE,
    roles: ['ADMIN', 'ACCOUNTANT', 'STAFF'],
    redirectTo: '/login',
  },
};

/**
 * Guard composition utilities
 */
export const guardComposers = {
  /**
   * Combine multiple guards with AND logic
   * @param {...Object} guards - Guards to combine
   * @returns {Array} Combined guards
   */
  and: (...guards) => guards,

  /**
   * Create a role-based guard
   * @param {string|Array} roles - Required roles
   * @param {string} redirectTo - Redirect path on failure
   * @returns {Object} Role guard
   */
  roles: (roles, redirectTo = '/dashboard') => ({
    type: GUARD_TYPES.ROLE,
    roles: Array.isArray(roles) ? roles : [roles],
    redirectTo,
  }),

  /**
   * Create a permission-based guard
   * @param {string|Array} permissions - Required permissions
   * @param {string} redirectTo - Redirect path on failure
   * @returns {Object} Permission guard
   */
  permissions: (permissions, redirectTo = '/dashboard') => ({
    type: GUARD_TYPES.PERMISSION,
    permissions: Array.isArray(permissions) ? permissions : [permissions],
    redirectTo,
  }),

  /**
   * Create a custom guard
   * @param {Function} checkFunction - Custom check function
   * @param {string} redirectTo - Redirect path on failure
   * @returns {Object} Custom guard
   */
  custom: (checkFunction, redirectTo = '/dashboard') => ({
    type: GUARD_TYPES.CUSTOM,
    check: checkFunction,
    redirectTo,
  }),
};

export default RouteGuard;
