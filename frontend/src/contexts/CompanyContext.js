import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { profileApiService } from '../services/profileApi';
import { bustImageCache, getBaseImageUrl } from '../utils/imageCache';

const CompanyContext = createContext();

export const useCompany = () => {
  const context = useContext(CompanyContext);
  if (!context) {
    throw new Error('useCompany must be used within a CompanyProvider');
  }
  return context;
};

export const CompanyProvider = ({ children }) => {
  const [companyData, setCompanyData] = useState({
    name: 'PoultryPro360',
    logo: null,
    loading: false, // Start as not loading
    loaded: false, // Track if data has been loaded
  });

  // Don't auto-load on mount, let components trigger loading when needed
  useEffect(() => {
    // Empty effect - components will call loadCompanyData when ready
  }, []);

  const loadCompanyData = useCallback(async () => {
    // Prevent multiple simultaneous calls or reloading already loaded data
    let shouldLoad = false;
    setCompanyData(prev => {
      if (prev.loading || prev.loaded) {
        return prev; // Already loading or loaded, don't start another call
      }
      shouldLoad = true;
      return { ...prev, loading: true };
    });
    
    if (!shouldLoad) return;
    
    try {
      // Get user profile to check for company logo
      const response = await profileApiService.getCurrentUserProfile();
      if (response.responseData && response.responseData.companyLogo) {
        const logoUrl = bustImageCache(profileApiService.getCompanyLogoImageUrl());
        setCompanyData(prev => ({
          ...prev,
          logo: logoUrl,
          name: prev.name, // Keep existing name
          loading: false,
          loaded: true,
        }));
      } else {
        setCompanyData(prev => ({ 
          ...prev, 
          loading: false,
          loaded: true,
        }));
      }
    } catch (error) {
      console.log('No company logo found, using default');
      setCompanyData(prev => ({ 
        ...prev, 
        loading: false,
        loaded: true,
      }));
    }
  }, []); // Empty dependency array since it doesn't depend on any props or state

  const updateCompanyLogo = async (logoFile) => {
    try {
      const response = await profileApiService.uploadCompanyLogo(logoFile);
      // Add timestamp to prevent caching issues
      const logoUrl = bustImageCache(profileApiService.getCompanyLogoImageUrl());
      setCompanyData(prev => ({
        ...prev,
        logo: logoUrl,
      }));
      return response;
    } catch (error) {
      throw error;
    }
  };

  const updateCompanyLogoUrl = useCallback((logoUrl) => {
    // Always add a fresh timestamp to prevent caching issues
    const urlWithTimestamp = bustImageCache(logoUrl);
    
    setCompanyData(prev => ({
      ...prev,
      logo: urlWithTimestamp,
    }));
  }, []);

  const updateCompanyName = useCallback((name) => {
    setCompanyData(prev => ({
      ...prev,
      name: name || 'PoultryPro360',
    }));
  }, []);

  const forceRefreshLogo = useCallback(() => {
    if (companyData.logo) {
      const baseUrl = getBaseImageUrl(companyData.logo);
      const newLogoUrl = bustImageCache(baseUrl);
      setCompanyData(prev => ({
        ...prev,
        logo: newLogoUrl,
      }));
    }
  }, [companyData.logo]);

  const value = {
    companyData,
    updateCompanyLogo,
    updateCompanyLogoUrl,
    updateCompanyName,
    loadCompanyData,
    refreshCompanyData: loadCompanyData,
    forceRefreshLogo,
  };

  return (
    <CompanyContext.Provider value={value}>
      {children}
    </CompanyContext.Provider>
  );
};

export default CompanyContext;