/**
 * Application routes configuration
 * Defines all routes with their components and access control
 */

import { lazy } from 'react';

// Lazy load components for better performance
const Dashboard = lazy(() => import('../pages/Dashboard'));
const Login = lazy(() => import('../pages/Login'));
const Profile = lazy(() => import('../pages/Profile'));

// Purchase module routes
const PurchaseList = lazy(() => import('../pages/Purchase/PurchaseList'));
const PurchaseForm = lazy(() => import('../pages/Purchase/PurchaseForm'));
const PurchaseDetail = lazy(() => import('../pages/Purchase/PurchaseDetail'));

// Sales module routes
const SalesList = lazy(() => import('../pages/Sales/SalesList'));
const SalesForm = lazy(() => import('../pages/Sales/SalesForm'));
const SalesDetail = lazy(() => import('../pages/Sales/SalesDetail'));
const RetailSalesDetailPage = lazy(() => import('../pages/Sales/RetailSalesDetailPage'));
const RetailSalesFormPage = lazy(() => import('../pages/Sales/RetailSalesFormPage'));
const DailySalesPage = lazy(() => import('../pages/Sales/DailySalesPage'));

// Vendor module routes
const VendorList = lazy(() => import('../pages/Vendor/VendorList'));
const VendorForm = lazy(() => import('../pages/Vendor/VendorForm'));
const VendorDetail = lazy(() => import('../pages/Vendor/VendorDetail'));

// Customer module routes
const CustomerList = lazy(() => import('../pages/Customer/CustomerList'));
const CustomerForm = lazy(() => import('../pages/Customer/CustomerForm'));
const CustomerDetail = lazy(() => import('../pages/Customer/CustomerDetail'));

// Expense module routes (folder: Expenses)
const ExpenseList = lazy(() => import('../pages/Expenses/ExpenseList'));
const ExpenseForm = lazy(() => import('../pages/Expenses/ExpenseForm'));
const ExpenseDetail = lazy(() => import('../pages/Expenses/ExpenseDetail'));
const ExpenseCategoriesPage = lazy(() => import('../pages/Expenses/ExpenseCategoriesPage'));

// User module routes
const UserList = lazy(() => import('../pages/User/UserListPage'));
const UserForm = lazy(() => import('../pages/User/UserFormPage'));
const UserDetail = lazy(() => import('../pages/User/UserDetailPage'));

// Audit Log routes
const AuditLog = lazy(() => import('../pages/AuditLog/AuditLogPage'));

// Reports module routes
const Reports = lazy(() => import('../pages/Reports'));

// Error pages
const NotFound = lazy(() => import('../pages/NotFound'));
const ServerError = lazy(() => import('../pages/ServerError'));
const LandingPage = lazy(() => import('../pages/Landing/LandingPage'));

/**
 * Route configuration object
 * Each route defines path, component, access requirements, and metadata
 */
export const routes = {
  // Public routes (no authentication required)
  public: [
    {
      path: '/',
      component: LandingPage,
      exact: true,
      title: 'Welcome',
      description: 'Marketing landing page',
    },
    {
      path: '/login',
      component: Login,
      exact: true,
      title: 'Login',
      description: 'User authentication page',
    },
  ],

  // Protected routes (authentication required)
  protected: [
    // Dashboard remains at /dashboard (root is public landing)
    {
      path: '/dashboard',
      component: Dashboard,
      exact: true,
      title: 'Dashboard',
      description: 'Main dashboard with business overview',
      roles: ['ADMIN', 'ACCOUNTANT', 'STAFF'],
    },
    {
      path: '/profile',
      component: Profile,
      exact: true,
      title: 'Profile',
      description: 'User profile management',
      roles: ['ADMIN', 'ACCOUNTANT', 'STAFF'],
    },

    // Purchase routes
    {
      path: '/purchases',
      component: PurchaseList,
      exact: true,
      title: 'Purchases',
      description: 'Purchase management and listing',
      roles: ['ADMIN', 'ACCOUNTANT', 'STAFF'],
      module: 'purchases',
    },
    {
      path: '/purchases/new',
      component: PurchaseForm,
      exact: true,
      title: 'New Purchase',
      description: 'Create new purchase record',
      roles: ['ADMIN', 'ACCOUNTANT', 'STAFF'],
      module: 'purchases',
    },
    {
      path: '/purchases/:id/edit',
      component: PurchaseForm,
      exact: true,
      title: 'Edit Purchase',
      description: 'Edit existing purchase record',
      roles: ['ADMIN', 'ACCOUNTANT'],
      module: 'purchases',
    },
    {
      path: '/purchases/:id',
      component: PurchaseDetail,
      exact: true,
      title: 'Purchase Details',
      description: 'View purchase details and history',
      roles: ['ADMIN', 'ACCOUNTANT', 'STAFF'],
      module: 'purchases',
    },

    // Sales routes
    {
      path: '/sales',
      component: SalesList,
      exact: true,
      title: 'Sales',
      description: 'Sales management and listing',
      roles: ['ADMIN', 'ACCOUNTANT', 'STAFF'],
      module: 'sales',
    },
    {
      path: '/sales/new',
      component: SalesForm,
      exact: true,
      title: 'New Sale',
      description: 'Create new sales record',
      roles: ['ADMIN', 'ACCOUNTANT', 'STAFF'],
      module: 'sales',
    },
    {
      path: '/sales/new-retail',
      component: RetailSalesFormPage,
      exact: true,
      title: 'New Retail Sale',
      description: 'Create new retail sale record',
      roles: ['ADMIN', 'ACCOUNTANT', 'STAFF'],
      module: 'sales',
    },
    {
      path: '/sales/daily',
      component: DailySalesPage,
      exact: true,
      title: 'Daily Retail Sales Entry',
      description: 'Create multiple retail sales entries for a day',
      roles: ['ADMIN', 'ACCOUNTANT', 'STAFF'],
      module: 'sales',
    },
    {
      path: '/sales/retail/:id',
      component: RetailSalesDetailPage,
      exact: true,
      title: 'Retail Sale Details',
      description: 'View retail sale details',
      roles: ['ADMIN', 'ACCOUNTANT', 'STAFF'],
      module: 'sales',
    },
    {
      path: '/sales/retail/:id/edit',
      component: RetailSalesFormPage,
      exact: true,
      title: 'Edit Retail Sale',
      description: 'Edit retail sale record',
      roles: ['ADMIN', 'ACCOUNTANT'],
      module: 'sales',
    },
    {
      path: '/sales/:id/edit',
      component: SalesForm,
      exact: true,
      title: 'Edit Sale',
      description: 'Edit existing sales record',
      roles: ['ADMIN', 'ACCOUNTANT'],
      module: 'sales',
    },
    {
      path: '/sales/:id',
      component: SalesDetail,
      exact: true,
      title: 'Sale Details',
      description: 'View sales details and profit analysis',
      roles: ['ADMIN', 'ACCOUNTANT', 'STAFF'],
      module: 'sales',
    },

    // Vendor routes
    {
      path: '/vendors',
      component: VendorList,
      exact: true,
      title: 'Vendors',
      description: 'Vendor management and listing',
      roles: ['ADMIN', 'ACCOUNTANT', 'STAFF'],
      module: 'vendors',
    },
    {
      path: '/vendors/new',
      component: VendorForm,
      exact: true,
      title: 'New Vendor',
      description: 'Add new vendor',
      roles: ['ADMIN', 'ACCOUNTANT'],
      module: 'vendors',
    },
    {
      path: '/vendors/:id/edit',
      component: VendorForm,
      exact: true,
      title: 'Edit Vendor',
      description: 'Edit vendor information',
      roles: ['ADMIN', 'ACCOUNTANT'],
      module: 'vendors',
    },
    {
      path: '/vendors/:id',
      component: VendorDetail,
      exact: true,
      title: 'Vendor Details',
      description: 'View vendor details and transaction history',
      roles: ['ADMIN', 'ACCOUNTANT', 'STAFF'],
      module: 'vendors',
    },

    // Customer routes
    {
      path: '/buyers',
      component: CustomerList,
      exact: true,
      title: 'Buyers',
      description: 'Buyer management and listing',
      roles: ['ADMIN', 'ACCOUNTANT', 'STAFF'],
      module: 'customers',
    },
    {
      path: '/buyers/new',
      component: CustomerForm,
      exact: true,
      title: 'New Buyer',
      description: 'Add new buyer',
      roles: ['ADMIN', 'ACCOUNTANT'],
      module: 'customers',
    },
    {
      path: '/buyers/:id/edit',
      component: CustomerForm,
      exact: true,
      title: 'Edit Buyer',
      description: 'Edit buyer information',
      roles: ['ADMIN', 'ACCOUNTANT'],
      module: 'customers',
    },
    {
      path: '/buyers/:id',
      component: CustomerDetail,
      exact: true,
      title: 'Buyer Details',
      description: 'View buyer details and sales history',
      roles: ['ADMIN', 'ACCOUNTANT', 'STAFF'],
      module: 'customers',
    },

    // Expense routes
    {
      path: '/expenses',
      component: ExpenseList,
      exact: true,
      title: 'Expenses',
      description: 'Expense management and tracking',
      roles: ['ADMIN', 'ACCOUNTANT', 'STAFF'],
      module: 'expenses',
    },
    {
      path: '/expenses/new',
      component: ExpenseForm,
      exact: true,
      title: 'New Expense',
      description: 'Add new expense record',
      roles: ['ADMIN', 'ACCOUNTANT', 'STAFF'],
      module: 'expenses',
    },
    {
      path: '/expenses/:id/edit',
      component: ExpenseForm,
      exact: true,
      title: 'Edit Expense',
      description: 'Edit expense record',
      roles: ['ADMIN', 'ACCOUNTANT'],
      module: 'expenses',
    },
    {
      path: '/expenses/:id',
      component: ExpenseDetail,
      exact: true,
      title: 'Expense Details',
      description: 'View expense details',
      roles: ['ADMIN', 'ACCOUNTANT', 'STAFF'],
      module: 'expenses',
    },
    {
      path: '/expenses/categories',
      component: ExpenseCategoriesPage,
      exact: true,
      title: 'Expense Categories',
      description: 'Manage expense categories',
      roles: ['ADMIN', 'ACCOUNTANT', 'STAFF'],
      module: 'expenses',
    },

    // User Management routes
    {
      path: '/users',
      component: UserList,
      exact: true,
      title: 'Users',
      description: 'User management and listing',
      roles: ['ADMIN'],
      module: 'users',
    },
    {
      path: '/users/new',
      component: UserForm,
      exact: true,
      title: 'New User',
      description: 'Create new user',
      roles: ['ADMIN'],
      module: 'users',
    },
    {
      path: '/users/:id/edit',
      component: UserForm,
      exact: true,
      title: 'Edit User',
      description: 'Edit user information',
      roles: ['ADMIN'],
      module: 'users',
    },
    {
      path: '/users/:id',
      component: UserDetail,
      exact: true,
      title: 'User Details',
      description: 'View user details and manage user',
      roles: ['ADMIN'],
      module: 'users',
    },

    // Audit Log routes
    {
      path: '/audit-logs',
      component: AuditLog,
      exact: true,
      title: 'Audit Trail',
      description: 'View system audit logs and user activities',
      roles: ['ADMIN'],
      module: 'audit',
    },

    // Reports routes
    {
      path: '/reports',
      component: Reports,
      exact: true,
      title: 'Reports',
      description: 'Business reports and analytics',
      roles: ['ADMIN', 'ACCOUNTANT'],
      module: 'reports',
    },
  ],

  // Error routes
  error: [
    {
      path: '/500',
      component: ServerError,
      exact: true,
      title: 'Server Error',
      description: 'Internal server error page',
    },
    {
      path: '*',
      component: NotFound,
      title: 'Page Not Found',
      description: '404 error page',
    },
  ],
};

/**
 * Navigation menu structure
 * Defines the sidebar navigation menu items
 */
export const navigationMenu = [
  {
    id: 'dashboard',
    label: 'Dashboard',
    path: '/dashboard',
    icon: 'dashboard',
    roles: ['ADMIN', 'ACCOUNTANT', 'STAFF'],
  },
  {
    id: 'purchases',
    label: 'Purchases',
    path: '/purchases',
    icon: 'shopping-cart',
    roles: ['ADMIN', 'ACCOUNTANT', 'STAFF'],
    children: [
      {
        id: 'purchase-list',
        label: 'All Purchases',
        path: '/purchases',
        roles: ['ADMIN', 'ACCOUNTANT', 'STAFF'],
      },
      {
        id: 'purchase-new',
        label: 'New Purchase',
        path: '/purchases/new',
        roles: ['ADMIN', 'ACCOUNTANT', 'STAFF'],
      },
    ],
  },
  {
    id: 'sales',
    label: 'Sales',
    path: '/sales',
    icon: 'trending-up',
    roles: ['ADMIN', 'ACCOUNTANT', 'STAFF'],
    children: [
      {
        id: 'sales-list',
        label: 'All Sales',
        path: '/sales',
        roles: ['ADMIN', 'ACCOUNTANT', 'STAFF'],
      },
      {
        id: 'sales-new',
        label: 'New Sale',
        path: '/sales/new',
        roles: ['ADMIN', 'ACCOUNTANT', 'STAFF'],
      },
      {
        id: 'sales-daily',
        label: 'Daily Retail Sales',
        path: '/sales/daily',
        roles: ['ADMIN', 'ACCOUNTANT', 'STAFF'],
      },
    ],
  },
  {
    id: 'vendors',
    label: 'Vendors',
    path: '/vendors',
    icon: 'users',
    roles: ['ADMIN', 'ACCOUNTANT', 'STAFF'],
    children: [
      {
        id: 'vendor-list',
        label: 'All Vendors',
        path: '/vendors',
        roles: ['ADMIN', 'ACCOUNTANT', 'STAFF'],
      },
      {
        id: 'vendor-new',
        label: 'New Vendor',
        path: '/vendors/new',
        roles: ['ADMIN', 'ACCOUNTANT'],
      },
    ],
  },
  {
    id: 'customers',
    label: 'Buyers',
    path: '/customers',
    icon: 'user-check',
    roles: ['ADMIN', 'ACCOUNTANT', 'STAFF'],
    children: [
      {
        id: 'customer-list',
        label: 'All Buyers',
        path: '/buyers',
        roles: ['ADMIN', 'ACCOUNTANT', 'STAFF'],
      },
      {
        id: 'customer-new',
        label: 'New Buyer',
        path: '/buyers/new',
        roles: ['ADMIN', 'ACCOUNTANT'],
      },
    ],
  },
  {
    id: 'expenses',
    label: 'Expenses',
    path: '/expenses',
    icon: 'credit-card',
    roles: ['ADMIN', 'ACCOUNTANT', 'STAFF'],
    children: [
      {
        id: 'expense-list',
        label: 'All Expenses',
        path: '/expenses',
        roles: ['ADMIN', 'ACCOUNTANT', 'STAFF'],
      },
      {
        id: 'expense-new',
        label: 'New Expense',
        path: '/expenses/new',
        roles: ['ADMIN', 'ACCOUNTANT', 'STAFF'],
      },
    ],
  },
  {
    id: 'users',
    label: 'User Management',
    path: '/users',
    icon: 'users',
    roles: ['ADMIN'],
    children: [
      {
        id: 'user-list',
        label: 'All Users',
        path: '/users',
        roles: ['ADMIN'],
      },
      {
        id: 'user-new',
        label: 'New User',
        path: '/users/new',
        roles: ['ADMIN'],
      },
    ],
  },
  {
    id: 'audit',
    label: 'Audit Trail',
    path: '/audit-logs',
    icon: 'shield',
    roles: ['ADMIN'],
  },
  {
    id: 'reports',
    label: 'Reports',
    path: '/reports',
    icon: 'bar-chart',
    roles: ['ADMIN', 'ACCOUNTANT'],
  },
];

/**
 * Get routes by type
 * @param {string} type - Route type (public, protected, error)
 * @returns {Array} Array of routes
 */
export const getRoutesByType = type => {
  return routes[type] || [];
};

/**
 * Get all routes flattened
 * @returns {Array} All routes in a single array
 */
export const getAllRoutes = () => {
  return [...routes.public, ...routes.protected, ...routes.error];
};

/**
 * Get navigation menu items for user role
 * @param {string} userRole - User role
 * @returns {Array} Filtered navigation menu items
 */
export const getNavigationForRole = userRole => {
  return navigationMenu
    .filter(item => item.roles.includes(userRole))
    .map(item => ({
      ...item,
      children: item.children?.filter(child => child.roles.includes(userRole)),
    }));
};

export default routes;
