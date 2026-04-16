/**
 * Navigation utilities
 * Helper functions for navigation and route management
 */

import { routes, navigationMenu } from './index';

/**
 * Find route by path
 * @param {string} path - Route path
 * @returns {Object|null} Route object or null if not found
 */
export const findRouteByPath = path => {
  const allRoutes = [...routes.public, ...routes.protected, ...routes.error];

  return allRoutes.find(route => route.path === path) || null;
};

/**
 * Check if user has access to route
 * @param {Object} route - Route object
 * @param {string} userRole - User role
 * @returns {boolean} Access permission
 */
export const hasRouteAccess = (route, userRole) => {
  if (!route.roles || route.roles.length === 0) {
    return true; // No role restriction
  }

  return route.roles.includes(userRole);
};

/**
 * Get breadcrumb items for current path
 * @param {string} pathname - Current path
 * @param {Object} params - Route parameters
 * @returns {Array} Breadcrumb items
 */
export const getBreadcrumbs = (pathname, params = {}) => {
  const breadcrumbs = [{ label: 'Home', path: '/dashboard' }];

  // Split path into segments
  const segments = pathname.split('/').filter(Boolean);

  // Build breadcrumbs based on path segments
  let currentPath = '';

  segments.forEach((segment, index) => {
    currentPath += `/${segment}`;

    // Skip parameter segments (they start with :)
    if (segment.startsWith(':')) {
      return;
    }

    const route = findRouteByPath(currentPath);

    if (route) {
      breadcrumbs.push({
        label: route.title,
        path: currentPath,
        isLast: index === segments.length - 1,
      });
    } else {
      // Handle dynamic routes
      const dynamicRoute = findDynamicRoute(currentPath, segments, index);
      if (dynamicRoute) {
        breadcrumbs.push({
          label: dynamicRoute.title,
          path: currentPath,
          isLast: index === segments.length - 1,
        });
      }
    }
  });

  return breadcrumbs;
};

/**
 * Find dynamic route for path segment
 * @param {string} currentPath - Current path being built
 * @param {Array} segments - Path segments
 * @param {number} index - Current segment index
 * @returns {Object|null} Route object or null
 */
const findDynamicRoute = (currentPath, segments, index) => {
  const allRoutes = [...routes.protected, ...routes.public];

  // Look for routes with parameters
  for (const route of allRoutes) {
    const routeSegments = route.path.split('/').filter(Boolean);

    if (routeSegments.length !== segments.length) {
      continue;
    }

    let matches = true;
    for (let i = 0; i <= index; i++) {
      const routeSegment = routeSegments[i];
      const pathSegment = segments[i];

      if (routeSegment.startsWith(':')) {
        // Parameter segment, always matches
        continue;
      }

      if (routeSegment !== pathSegment) {
        matches = false;
        break;
      }
    }

    if (matches) {
      return route;
    }
  }

  return null;
};

/**
 * Get active navigation item
 * @param {string} pathname - Current path
 * @returns {string|null} Active navigation item ID
 */
export const getActiveNavItem = pathname => {
  // Direct match first
  const directMatch = navigationMenu.find(item => item.path === pathname);
  if (directMatch) {
    return directMatch.id;
  }

  // Check children
  for (const item of navigationMenu) {
    if (item.children) {
      const childMatch = item.children.find(child => child.path === pathname);
      if (childMatch) {
        return item.id; // Return parent ID for highlighting
      }
    }
  }

  // Check for partial matches (for dynamic routes)
  for (const item of navigationMenu) {
    if (pathname.startsWith(item.path) && item.path !== '/') {
      return item.id;
    }
  }

  return null;
};

/**
 * Generate navigation URL with parameters
 * @param {string} path - Base path
 * @param {Object} params - URL parameters
 * @param {Object} query - Query parameters
 * @returns {string} Complete URL
 */
export const generateNavUrl = (path, params = {}, query = {}) => {
  let url = path;

  // Replace path parameters
  Object.entries(params).forEach(([key, value]) => {
    url = url.replace(`:${key}`, value);
  });

  // Add query parameters
  const queryString = new URLSearchParams(query).toString();
  if (queryString) {
    url += `?${queryString}`;
  }

  return url;
};

/**
 * Check if current path matches navigation item
 * @param {string} currentPath - Current pathname
 * @param {string} navPath - Navigation item path
 * @returns {boolean} Whether paths match
 */
export const isPathActive = (currentPath, navPath) => {
  if (navPath === '/') {
    return currentPath === '/' || currentPath === '/dashboard';
  }

  return currentPath === navPath || currentPath.startsWith(`${navPath}/`);
};

/**
 * Get page title for route
 * @param {string} pathname - Current path
 * @param {Object} params - Route parameters
 * @returns {string} Page title
 */
export const getPageTitle = (pathname, params = {}) => {
  const route = findRouteByPath(pathname);

  if (route) {
    return route.title;
  }

  // Handle dynamic routes
  const segments = pathname.split('/').filter(Boolean);
  const dynamicRoute = findDynamicRoute(
    pathname,
    segments,
    segments.length - 1
  );

  if (dynamicRoute) {
    return dynamicRoute.title;
  }

  return 'Poultry Management System';
};

/**
 * Navigation history utilities
 */
export const navigationHistory = {
  history: [],
  maxHistory: 10,

  /**
   * Add path to navigation history
   * @param {string} path - Path to add
   * @param {string} title - Page title
   */
  addToHistory(path, title) {
    // Remove existing entry if present
    this.history = this.history.filter(item => item.path !== path);

    // Add to beginning
    this.history.unshift({ path, title, timestamp: Date.now() });

    // Limit history size
    if (this.history.length > this.maxHistory) {
      this.history = this.history.slice(0, this.maxHistory);
    }
  },

  /**
   * Get navigation history
   * @returns {Array} Navigation history
   */
  getHistory() {
    return this.history;
  },

  /**
   * Clear navigation history
   */
  clearHistory() {
    this.history = [];
  },
};

export default {
  findRouteByPath,
  hasRouteAccess,
  getBreadcrumbs,
  getActiveNavItem,
  generateNavUrl,
  isPathActive,
  getPageTitle,
  navigationHistory,
};
