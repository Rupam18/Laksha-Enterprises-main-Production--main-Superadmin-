/**
 * Public Route Component
 * Handles routes that should redirect authenticated users
 */

import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';

/**
 * PublicRoute component
 * Redirects authenticated users away from public routes (like login)
 */
const PublicRoute = ({
  children,
  redirectTo = '/dashboard',
  redirectAuthenticated = true,
}) => {
  const { isAuthenticated } = useAuth();
  const location = useLocation();

  // Get the intended destination from location state, or use default
  const from = location.state?.from?.pathname || redirectTo;

  // Redirect authenticated users to dashboard or intended destination
  if (redirectAuthenticated && isAuthenticated) {
    return <Navigate to={from} replace />;
  }

  // Render the public component
  return children;
};

export default PublicRoute;
