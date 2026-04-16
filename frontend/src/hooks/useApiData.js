/**
 * Base API Data Hook
 * Provides common data fetching, caching, and state management functionality
 */

import { useState, useEffect, useCallback, useRef } from 'react';
import { useToast } from '../contexts/ToastContext';
import { useLoading } from '../contexts/LoadingContext';
import useErrorHandler from './useErrorHandler';

/**
 * Custom hook for managing API data with caching, loading states, and error handling
 */
const useApiData = (apiFunction, options = {}) => {
  const {
    initialData = null,
    dependencies = [],
    enableCache = true,
    cacheKey = null,
    autoFetch = true,
    onSuccess = null,
    onError = null,
    loadingKey = null,
  } = options;

  const [data, setData] = useState(initialData);
  const [error, setError] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [lastFetch, setLastFetch] = useState(null);

  const { showError } = useToast();
  const { setLoading } = useLoading();
  const { handleError } = useErrorHandler();

  const cacheRef = useRef(new Map());
  const abortControllerRef = useRef(null);

  // Generate cache key
  const getCacheKey = useCallback(() => {
    if (cacheKey) return cacheKey;
    return `${apiFunction.name}_${JSON.stringify(dependencies)}`;
  }, [cacheKey, apiFunction.name, dependencies]);

  // Get cached data
  const getCachedData = useCallback(() => {
    if (!enableCache) return null;
    const key = getCacheKey();
    return cacheRef.current.get(key);
  }, [enableCache, getCacheKey]);

  // Set cached data
  const setCachedData = useCallback(
    newData => {
      if (!enableCache) return;
      const key = getCacheKey();
      cacheRef.current.set(key, {
        data: newData,
        timestamp: Date.now(),
      });
    },
    [enableCache, getCacheKey]
  );

  // Check if cache is valid (5 minutes by default)
  const isCacheValid = useCallback((cachedItem, maxAge = 5 * 60 * 1000) => {
    if (!cachedItem) return false;
    return Date.now() - cachedItem.timestamp < maxAge;
  }, []);

  // Fetch data function
  const fetchData = useCallback(
    async (...args) => {
      // Cancel previous request
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }

      // Check cache first
      const cachedItem = getCachedData();
      if (cachedItem && isCacheValid(cachedItem)) {
        setData(cachedItem.data);
        setError(null);
        return cachedItem.data;
      }

      // Create new abort controller
      abortControllerRef.current = new AbortController();

      try {
        setIsLoading(true);
        setError(null);

        if (loadingKey) {
          setLoading(loadingKey, true);
        }

        const result = await apiFunction(...args, {
          signal: abortControllerRef.current.signal,
        });

        setData(result);
        setCachedData(result);
        setLastFetch(Date.now());

        if (onSuccess) {
          onSuccess(result);
        }

        return result;
      } catch (err) {
        if (err.name === 'AbortError') {
          return; // Request was cancelled
        }

        setError(err);
        handleError(err, `Fetching ${apiFunction.name}`);

        if (onError) {
          onError(err);
        }

        throw err;
      } finally {
        setIsLoading(false);
        if (loadingKey) {
          setLoading(loadingKey, false);
        }
      }
    },
    [
      apiFunction,
      getCachedData,
      isCacheValid,
      setCachedData,
      loadingKey,
      setLoading,
      handleError,
      onSuccess,
      onError,
    ]
  );

  // Refresh data (bypass cache)
  const refresh = useCallback(
    async (...args) => {
      const key = getCacheKey();
      cacheRef.current.delete(key);
      return fetchData(...args);
    },
    [fetchData, getCacheKey]
  );

  // Mutate data optimistically
  const mutate = useCallback(
    newData => {
      setData(newData);
      setCachedData(newData);
    },
    [setCachedData]
  );

  // Clear cache
  const clearCache = useCallback(() => {
    const key = getCacheKey();
    cacheRef.current.delete(key);
  }, [getCacheKey]);

  // Auto-fetch on mount and dependency changes
  useEffect(() => {
    if (autoFetch) {
      fetchData();
    }

    // Cleanup on unmount
    return () => {
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }
    };
  }, dependencies); // eslint-disable-line react-hooks/exhaustive-deps

  return {
    data,
    error,
    isLoading,
    lastFetch,
    fetchData,
    refresh,
    mutate,
    clearCache,
  };
};

export default useApiData;
