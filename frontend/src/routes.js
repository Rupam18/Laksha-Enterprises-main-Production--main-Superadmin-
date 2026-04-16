import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';

// Import pages (these will be created in later tasks)
// import {
//   Dashboard,
//   Purchase,
//   Sales,
//   Vendors,
//   Customers,
//   Expenses,
//   Reports,
//   Login,
//   Profile,
// } from '@/pages';

// Placeholder components for now
const PlaceholderPage = ({ title }) => (
  <div className="p-6">
    <h1 className="text-2xl font-bold text-primary-700">{title}</h1>
    <p className="text-secondary-600 mt-2">
      This page will be implemented in upcoming tasks.
    </p>
  </div>
);

// Protected Route wrapper (will be enhanced with authentication)
const ProtectedRoute = ({ children }) => {
  // TODO: Add authentication check
  // const { isAuthenticated } = useAuth();
  // if (!isAuthenticated) {
  //   return <Navigate to="/login" replace />;
  // }
  return children;
};

// Main routing configuration
const AppRoutes = () => {
  return (
    <Routes>
      {/* Public Routes */}
      <Route path="/login" element={<PlaceholderPage title="Login Page" />} />

      {/* Protected Routes */}
      <Route
        path="/"
        element={
          <ProtectedRoute>
            <PlaceholderPage title="Dashboard" />
          </ProtectedRoute>
        }
      />
      <Route
        path="/dashboard"
        element={
          <ProtectedRoute>
            <PlaceholderPage title="Dashboard" />
          </ProtectedRoute>
        }
      />
      <Route
        path="/purchases"
        element={
          <ProtectedRoute>
            <PlaceholderPage title="Purchase Management" />
          </ProtectedRoute>
        }
      />
      <Route
        path="/sales"
        element={
          <ProtectedRoute>
            <PlaceholderPage title="Sales Management" />
          </ProtectedRoute>
        }
      />
      <Route
        path="/vendors"
        element={
          <ProtectedRoute>
            <PlaceholderPage title="Vendor Management" />
          </ProtectedRoute>
        }
      />
      <Route
        path="/buyers"
        element={
          <ProtectedRoute>
            <PlaceholderPage title="Customer Management" />
          </ProtectedRoute>
        }
      />
      <Route
        path="/expenses"
        element={
          <ProtectedRoute>
            <PlaceholderPage title="Expense Management" />
          </ProtectedRoute>
        }
      />
      <Route
        path="/reports"
        element={
          <ProtectedRoute>
            <PlaceholderPage title="Reports & Analytics" />
          </ProtectedRoute>
        }
      />
      <Route
        path="/profile"
        element={
          <ProtectedRoute>
            <PlaceholderPage title="User Profile" />
          </ProtectedRoute>
        }
      />

      {/* Catch all route */}
      <Route path="*" element={<Navigate to="/dashboard" replace />} />
    </Routes>
  );
};

// Navigation menu configuration
export const navigationMenu = [
  { path: '/', label: 'Dashboard', icon: 'home' },
  { path: '/purchases', label: 'Purchases', icon: 'shopping-cart' },
  { path: '/sales', label: 'Sales', icon: 'currency-dollar' },
  { path: '/vendors', label: 'Vendors', icon: 'users' },
  { path: '/buyers', label: 'Buyers', icon: 'user-group' },
  { path: '/expenses', label: 'Expenses', icon: 'receipt-tax' },
  { path: '/reports', label: 'Reports', icon: 'chart-bar' },
];

// Get navigation items for user role
export const getNavigationForRole = role => {
  // For now, return all navigation items
  // In a real app, this would filter based on role permissions
  return navigationMenu;
};

export default AppRoutes;
