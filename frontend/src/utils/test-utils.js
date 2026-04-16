/**
 * Test Utilities
 * Custom render functions and test helpers for React Testing Library
 */

import React from 'react';
import { render as rtlRender } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import { AuthProvider } from '../contexts/AuthContext';
import { ToastProvider } from '../contexts/ToastContext';
import { LoadingProvider } from '../contexts/LoadingContext';

/**
 * Custom render function that includes all necessary providers
 */
function render(ui, { initialEntries = ['/'], ...renderOptions } = {}) {
  function Wrapper({ children }) {
    return (
      <BrowserRouter>
        <LoadingProvider>
          <ToastProvider>
            <AuthProvider>{children}</AuthProvider>
          </ToastProvider>
        </LoadingProvider>
      </BrowserRouter>
    );
  }

  return rtlRender(ui, { wrapper: Wrapper, ...renderOptions });
}

/**
 * Custom render function with router history control
 */
function renderWithRouter(ui, { route = '/', history, ...renderOptions } = {}) {
  window.history.pushState({}, 'Test page', route);

  function Wrapper({ children }) {
    return (
      <BrowserRouter>
        <LoadingProvider>
          <ToastProvider>
            <AuthProvider>{children}</AuthProvider>
          </ToastProvider>
        </LoadingProvider>
      </BrowserRouter>
    );
  }

  return rtlRender(ui, { wrapper: Wrapper, ...renderOptions });
}

/**
 * Custom render function without authentication context
 */
function renderWithoutAuth(ui, { ...renderOptions } = {}) {
  function Wrapper({ children }) {
    return (
      <BrowserRouter>
        <LoadingProvider>
          <ToastProvider>{children}</ToastProvider>
        </LoadingProvider>
      </BrowserRouter>
    );
  }

  return rtlRender(ui, { wrapper: Wrapper, ...renderOptions });
}

/**
 * Mock user data for testing
 */
export const mockUser = {
  id: 1,
  name: 'Test User',
  email: 'test@example.com',
  role: 'admin',
  permissions: ['read', 'write', 'delete'],
};

/**
 * Mock authentication context
 */
export const mockAuthContext = {
  user: mockUser,
  isAuthenticated: true,
  isLoading: false,
  login: jest.fn(),
  logout: jest.fn(),
  updateUser: jest.fn(),
};

/**
 * Mock toast context
 */
export const mockToastContext = {
  toasts: [],
  addToast: jest.fn(),
  removeToast: jest.fn(),
  clearAllToasts: jest.fn(),
  showSuccess: jest.fn(),
  showError: jest.fn(),
  showWarning: jest.fn(),
  showInfo: jest.fn(),
};

/**
 * Mock loading context
 */
export const mockLoadingContext = {
  loadingStates: {},
  globalLoading: false,
  hasAnyLoading: false,
  setLoading: jest.fn(),
  setGlobalLoading: jest.fn(),
  isLoading: jest.fn(() => false),
  getLoadingMessage: jest.fn(() => ''),
  clearLoading: jest.fn(),
  clearAllLoading: jest.fn(),
  withLoading: jest.fn(),
};

/**
 * Mock API responses
 */
export const mockApiResponses = {
  purchases: [
    {
      id: 1,
      date: '2024-01-15',
      vendor: 'Test Vendor',
      quantity: 100,
      rate: 25.5,
      amount: 2550,
      status: 'completed',
    },
    {
      id: 2,
      date: '2024-01-16',
      vendor: 'Another Vendor',
      quantity: 150,
      rate: 24.0,
      amount: 3600,
      status: 'pending',
    },
  ],
  sales: [
    {
      id: 1,
      date: '2024-01-17',
      customer: 'Test Customer',
      quantity: 80,
      rate: 30.0,
      amount: 2400,
      profit: 360,
      status: 'completed',
    },
  ],
  vendors: [
    {
      id: 1,
      name: 'Test Vendor',
      email: 'vendor@example.com',
      phone: '+1234567890',
      address: '123 Vendor St',
      outstandingBalance: 1500,
    },
  ],
  customers: [
    {
      id: 1,
      name: 'Test Customer',
      email: 'customer@example.com',
      phone: '+1234567890',
      address: '456 Customer Ave',
      outstandingBalance: 800,
    },
  ],
  expenses: [
    {
      id: 1,
      date: '2024-01-18',
      category: 'Feed',
      description: 'Chicken feed purchase',
      amount: 500,
      status: 'approved',
    },
  ],
};

/**
 * Mock HTTP client
 */
export const mockHttpClient = {
  get: jest.fn(),
  post: jest.fn(),
  put: jest.fn(),
  patch: jest.fn(),
  delete: jest.fn(),
  upload: jest.fn(),
  download: jest.fn(),
};

/**
 * Create mock API error
 */
export const createMockApiError = (status = 500, message = 'Server Error') => {
  const error = new Error(message);
  error.response = {
    status,
    data: { message },
  };
  return error;
};

/**
 * Wait for async operations to complete
 */
export const waitForAsync = () =>
  new Promise(resolve => setTimeout(resolve, 0));

/**
 * Mock intersection observer for testing
 */
export const mockIntersectionObserver = () => {
  const mockIntersectionObserver = jest.fn();
  mockIntersectionObserver.mockReturnValue({
    observe: () => null,
    unobserve: () => null,
    disconnect: () => null,
  });
  window.IntersectionObserver = mockIntersectionObserver;
};

/**
 * Mock resize observer for testing
 */
export const mockResizeObserver = () => {
  const mockResizeObserver = jest.fn();
  mockResizeObserver.mockReturnValue({
    observe: () => null,
    unobserve: () => null,
    disconnect: () => null,
  });
  window.ResizeObserver = mockResizeObserver;
};

/**
 * Mock window.matchMedia for responsive testing
 */
export const mockMatchMedia = (matches = false) => {
  Object.defineProperty(window, 'matchMedia', {
    writable: true,
    value: jest.fn().mockImplementation(query => ({
      matches,
      media: query,
      onchange: null,
      addListener: jest.fn(), // deprecated
      removeListener: jest.fn(), // deprecated
      addEventListener: jest.fn(),
      removeEventListener: jest.fn(),
      dispatchEvent: jest.fn(),
    })),
  });
};

/**
 * Mock localStorage
 */
export const mockLocalStorage = () => {
  const localStorageMock = {
    getItem: jest.fn(),
    setItem: jest.fn(),
    removeItem: jest.fn(),
    clear: jest.fn(),
  };
  Object.defineProperty(window, 'localStorage', {
    value: localStorageMock,
  });
  return localStorageMock;
};

/**
 * Mock console methods
 */
export const mockConsole = () => {
  const originalConsole = { ...console };
  console.log = jest.fn();
  console.error = jest.fn();
  console.warn = jest.fn();
  console.info = jest.fn();

  return {
    restore: () => {
      Object.assign(console, originalConsole);
    },
  };
};

// Re-export everything from React Testing Library
export * from '@testing-library/react';
export { render, renderWithRouter, renderWithoutAuth };
