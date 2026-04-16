/**
 * useApiData Hook Tests
 */

import { renderHook, act } from '@testing-library/react';
import { ToastProvider } from '../../contexts/ToastContext';
import { LoadingProvider } from '../../contexts/LoadingContext';
import useApiData from '../useApiData';

// Mock the contexts
const wrapper = ({ children }) => (
  <LoadingProvider>
    <ToastProvider>{children}</ToastProvider>
  </LoadingProvider>
);

// Mock API function
const mockApiFunction = jest.fn();

describe('useApiData', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('initializes with correct default state', () => {
    const { result } = renderHook(
      () => useApiData(mockApiFunction, { autoFetch: false }),
      { wrapper }
    );

    expect(result.current.data).toBeNull();
    expect(result.current.error).toBeNull();
    expect(result.current.isLoading).toBe(false);
    expect(result.current.lastFetch).toBeNull();
  });

  it('fetches data successfully', async () => {
    const mockData = { id: 1, name: 'Test Data' };
    mockApiFunction.mockResolvedValue(mockData);

    const { result } = renderHook(
      () => useApiData(mockApiFunction, { autoFetch: false }),
      { wrapper }
    );

    await act(async () => {
      await result.current.fetchData();
    });

    expect(result.current.data).toEqual(mockData);
    expect(result.current.error).toBeNull();
    expect(result.current.isLoading).toBe(false);
    expect(result.current.lastFetch).toBeTruthy();
  });

  it('handles errors correctly', async () => {
    const mockError = new Error('API Error');
    mockApiFunction.mockRejectedValue(mockError);

    const { result } = renderHook(
      () => useApiData(mockApiFunction, { autoFetch: false }),
      { wrapper }
    );

    await act(async () => {
      try {
        await result.current.fetchData();
      } catch (error) {
        // Expected to throw
      }
    });

    expect(result.current.data).toBeNull();
    expect(result.current.error).toEqual(mockError);
    expect(result.current.isLoading).toBe(false);
  });

  it('caches data correctly', async () => {
    const mockData = { id: 1, name: 'Test Data' };
    mockApiFunction.mockResolvedValue(mockData);

    const { result } = renderHook(
      () =>
        useApiData(mockApiFunction, {
          autoFetch: false,
          enableCache: true,
          cacheKey: 'test-key',
        }),
      { wrapper }
    );

    // First fetch
    await act(async () => {
      await result.current.fetchData();
    });

    expect(mockApiFunction).toHaveBeenCalledTimes(1);

    // Second fetch should use cache
    await act(async () => {
      await result.current.fetchData();
    });

    expect(mockApiFunction).toHaveBeenCalledTimes(1); // Still only called once
    expect(result.current.data).toEqual(mockData);
  });

  it('refreshes data bypassing cache', async () => {
    const mockData = { id: 1, name: 'Test Data' };
    mockApiFunction.mockResolvedValue(mockData);

    const { result } = renderHook(
      () =>
        useApiData(mockApiFunction, {
          autoFetch: false,
          enableCache: true,
          cacheKey: 'test-key',
        }),
      { wrapper }
    );

    // First fetch
    await act(async () => {
      await result.current.fetchData();
    });

    // Refresh should bypass cache
    await act(async () => {
      await result.current.refresh();
    });

    expect(mockApiFunction).toHaveBeenCalledTimes(2);
  });

  it('mutates data optimistically', async () => {
    const initialData = { id: 1, name: 'Initial' };
    const newData = { id: 1, name: 'Updated' };

    const { result } = renderHook(
      () =>
        useApiData(mockApiFunction, {
          autoFetch: false,
          initialData,
        }),
      { wrapper }
    );

    act(() => {
      result.current.mutate(newData);
    });

    expect(result.current.data).toEqual(newData);
  });

  it('clears cache correctly', async () => {
    const mockData = { id: 1, name: 'Test Data' };
    mockApiFunction.mockResolvedValue(mockData);

    const { result } = renderHook(
      () =>
        useApiData(mockApiFunction, {
          autoFetch: false,
          enableCache: true,
          cacheKey: 'test-key',
        }),
      { wrapper }
    );

    // Fetch and cache data
    await act(async () => {
      await result.current.fetchData();
    });

    // Clear cache
    act(() => {
      result.current.clearCache();
    });

    // Next fetch should call API again
    await act(async () => {
      await result.current.fetchData();
    });

    expect(mockApiFunction).toHaveBeenCalledTimes(2);
  });

  it('auto-fetches on mount when enabled', async () => {
    const mockData = { id: 1, name: 'Test Data' };
    mockApiFunction.mockResolvedValue(mockData);

    renderHook(() => useApiData(mockApiFunction, { autoFetch: true }), {
      wrapper,
    });

    // Wait for auto-fetch
    await act(async () => {
      await new Promise(resolve => setTimeout(resolve, 0));
    });

    expect(mockApiFunction).toHaveBeenCalledTimes(1);
  });

  it('calls success callback on successful fetch', async () => {
    const mockData = { id: 1, name: 'Test Data' };
    const onSuccess = jest.fn();
    mockApiFunction.mockResolvedValue(mockData);

    const { result } = renderHook(
      () =>
        useApiData(mockApiFunction, {
          autoFetch: false,
          onSuccess,
        }),
      { wrapper }
    );

    await act(async () => {
      await result.current.fetchData();
    });

    expect(onSuccess).toHaveBeenCalledWith(mockData);
  });

  it('calls error callback on failed fetch', async () => {
    const mockError = new Error('API Error');
    const onError = jest.fn();
    mockApiFunction.mockRejectedValue(mockError);

    const { result } = renderHook(
      () =>
        useApiData(mockApiFunction, {
          autoFetch: false,
          onError,
        }),
      { wrapper }
    );

    await act(async () => {
      try {
        await result.current.fetchData();
      } catch (error) {
        // Expected to throw
      }
    });

    expect(onError).toHaveBeenCalledWith(mockError);
  });
});
