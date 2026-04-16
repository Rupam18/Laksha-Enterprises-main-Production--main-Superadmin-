/**
 * LogoLoader Component
 * Automatically loads company logo when user is authenticated
 * Also refreshes logo when tab becomes visible to handle cache issues
 */

import { useEffect, useRef } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { useCompany } from '../../contexts/CompanyContext';

const LogoLoader = () => {
  const { user, isAuthenticated } = useAuth();
  const { loadCompanyData, companyData, forceRefreshLogo } = useCompany();
  const hasLoadedRef = useRef(false);

  useEffect(() => {
    // Only load company logo once per session when user becomes authenticated
    if (isAuthenticated && user && !hasLoadedRef.current && !companyData.loading) {
      hasLoadedRef.current = true;
      loadCompanyData();
    }
  }, [isAuthenticated, user]); // Minimal dependencies to prevent loops

  useEffect(() => {
    // Handle tab visibility changes to refresh logo when user returns to tab
    const handleVisibilityChange = () => {
      if (!document.hidden && isAuthenticated && companyData.logo) {
        // Force refresh logo when tab becomes visible
        forceRefreshLogo();
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    
    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, [isAuthenticated, companyData.logo, forceRefreshLogo]);

  // This component doesn't render anything
  return null;
};

export default LogoLoader;