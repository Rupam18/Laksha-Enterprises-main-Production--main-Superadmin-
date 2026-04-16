/**
 * Routes hook
 * Provides route-related functionality and utilities
 */

import { useMemo } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import { useAuth } from './useAuth';
import routes, { navigationMenu, getNavigationForRole } from '../routes';
import {
  findRouteByPath,
  hasRouteAccess,
  getBreadcrumbs,
  getActiveNavItem,
  generateNavUrl,
  isPathActive,
  getPageTitle,
  navigationHistory,
} from '../routes/navigationUtils';

/**
 * useRoutes hook
 * Provides comprehensive route management functionality
 */
export const useRoutes = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const params = useParams();
  const { user } = useAuth();

  // Current route information
  const currentRoute = useMemo(() => {
    return findRouteByPath(location.pathname);
  }, [location.pathname]);

  // Navigation menu for current user
  const navigationItems = useMemo(() => {
    if (!user?.role) return [];
    return getNavigationForRole(user.role);
  }, [user?.role]);

  // Breadcrumbs for current path
  const breadcrumbs = useMemo(() => {
    return getBreadcrumbs(location.pathname, params);
  }, [location.pathname, params]);

  // Active navigation item
  const activeNavItem = useMemo(() => {
    return getActiveNavItem(location.pathname);
  }, [location.pathname]);

  // Page title
  const pageTitle = useMemo(() => {
    return getPageTitle(location.pathname, params);
  }, [location.pathname, params]);

  // Navigation functions
  const navigation = useMemo(
    () => ({
      /**
       * Navigate to a route with parameters
       * @param {string} path - Route path
       * @param {Object} routeParams - Route parameters
       * @param {Object} queryParams - Query parameters
       * @param {Object} options - Navigation options
       */
      goTo: (path, routeParams = {}, queryParams = {}, options = {}) => {
        const url = generateNavUrl(path, routeParams, queryParams);
        navigate(url, options);
      },

      /**
       * Navigate back in history
       * @param {number} steps - Number of steps to go back
       */
      goBack: (steps = -1) => {
        navigate(steps);
      },

      /**
       * Replace current route
       * @param {string} path - Route path
       * @param {Object} routeParams - Route parameters
       * @param {Object} queryParams - Query parameters
       */
      replace: (path, routeParams = {}, queryParams = {}) => {
        const url = generateNavUrl(path, routeParams, queryParams);
        navigate(url, { replace: true });
      },

      /**
       * Navigate to dashboard
       */
      goToDashboard: () => {
        navigate('/dashboard');
      },

      /**
       * Navigate to login
       */
      goToLogin: () => {
        navigate('/login');
      },

      /**
       * Navigate to previous page or fallback
       * @param {string} fallback - Fallback route
       */
      goToPrevious: (fallback = '/dashboard') => {
        const from = location.state?.from?.pathname;
        navigate(from || fallback);
      },
    }),
    [navigate, location.state]
  );

  // Route utilities
  const utils = useMemo(
    () => ({
      /**
       * Check if user has access to a route
       * @param {string} path - Route path
       * @returns {boolean} Access permission
       */
      hasAccess: path => {
        const route = findRouteByPath(path);
        if (!route || !user) return false;
        return hasRouteAccess(route, user.role);
      },

      /**
       * Check if current path matches given path
       * @param {string} path - Path to check
       * @returns {boolean} Whether paths match
       */
      isActive: path => {
        return isPathActive(location.pathname, path);
      },

      /**
       * Get route by path
       * @param {string} path - Route path
       * @returns {Object|null} Route object
       */
      getRoute: path => {
        return findRouteByPath(path);
      },

      /**
       * Get all available routes for current user
       * @returns {Array} Available routes
       */
      getAvailableRoutes: () => {
        if (!user?.role) return [];

        return routes.protected.filter(route =>
          hasRouteAccess(route, user.role)
        );
      },

      /**
       * Add current page to navigation history
       */
      addToHistory: () => {
        navigationHistory.addToHistory(location.pathname, pageTitle);
      },

      /**
       * Get navigation history
       * @returns {Array} Navigation history
       */
      getHistory: () => {
        return navigationHistory.getHistory();
      },
    }),
    [location.pathname, user, pageTitle]
  );

  // Route state
  const routeState = useMemo(
    () => ({
      pathname: location.pathname,
      search: location.search,
      hash: location.hash,
      state: location.state,
      params,
      query: Object.fromEntries(new URLSearchParams(location.search)),
    }),
    [location, params]
  );

  return {
    // Current route information
    currentRoute,
    routeState,
    pageTitle,
    breadcrumbs,

    // Navigation
    navigationItems,
    activeNavItem,
    navigation,

    // Utilities
    utils,

    // Raw data
    routes,
    navigationMenu,
  };
};

/**
 * useNavigation hook
 * Simplified navigation hook for common use cases
 */
export const useNavigation = () => {
  const { navigation, utils } = useRoutes();

  return {
    ...navigation,
    hasAccess: utils.hasAccess,
    isActive: utils.isActive,
  };
};

/**
 * useBreadcrumbs hook
 * Hook specifically for breadcrumb functionality
 */
export const useBreadcrumbs = () => {
  const { breadcrumbs } = useRoutes();
  return breadcrumbs;
};

/**
 * usePageTitle hook
 * Hook for getting current page title
 */
export const usePageTitle = () => {
  const { pageTitle } = useRoutes();
  return pageTitle;
};

export default useRoutes;
