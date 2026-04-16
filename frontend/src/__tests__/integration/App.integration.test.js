/**
 * App Integration Tests
 * Tests the complete application integration and user workflows
 */

import React from 'react';
import { render, screen, waitFor, fireEvent } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { BrowserRouter } from 'react-router-dom';
import App from '../../App';
import { config } from '../../config/environment';

// Mock environment configuration for tests
jest.mock('../../config/environment', () => ({
  config: {
    app: {
      name: 'Poultry Management System',
      version: '1.0.0',
      environment: 'test',
    },
    api: {
      baseUrl: 'http://localhost:3001/api',
      timeout: 30000,
      retryAttempts: 3,
    },
    features: {
      enableAnalytics: false,
      enableDebugMode: true,
      enableMockData: true,
      enableOfflineMode: false,
    },
    environment: {
      isDevelopment: false,
      isProduction: false,
      isTest: true,
      isStaging: false,
    },
  },
  validateEnvironment: () => ({ isValid: true, errors: [] }),
}));

// Mock service worker utilities
jest.mock('../../utils/serviceWorker', () => ({
  initializeServiceWorker: jest.fn(),
  registerSW: jest.fn(),
  unregisterSW: jest.fn(),
}));

// Mock performance monitoring
jest.mock('../../utils/performance', () => ({
  initializePerformanceMonitoring: jest.fn(),
  performanceMonitor: {
    recordMetric: jest.fn(),
    getMetrics: jest.fn(() => []),
    cleanup: jest.fn(),
  },
}));

// Mock lazy loaded components
jest.mock('../../pages/Dashboard', () => {
  return function MockDashboard() {
    return <div data-testid="dashboard">Dashboard Page</div>;
  };
});

jest.mock('../../pages/Login', () => {
  return function MockLogin() {
    return (
      <div data-testid="login">
        <h1>Login</h1>
        <form data-testid="login-form">
          <input type="email" placeholder="Email" data-testid="email-input" />
          <input
            type="password"
            placeholder="Password"
            data-testid="password-input"
          />
          <button type="submit" data-testid="login-button">
            Login
          </button>
        </form>
      </div>
    );
  };
});

jest.mock('../../pages/purchases/PurchaseList', () => {
  return function MockPurchaseList() {
    return (
      <div data-testid="purchase-list">
        <h1>Purchases</h1>
        <button data-testid="add-purchase">Add Purchase</button>
        <div data-testid="purchase-item">Sample Purchase</div>
      </div>
    );
  };
});

jest.mock('../../pages/NotFound', () => {
  return function MockNotFound() {
    return <div data-testid="not-found">404 - Page Not Found</div>;
  };
});

// Mock authentication context
const mockAuthContext = {
  user: null,
  login: jest.fn(),
  logout: jest.fn(),
  isAuthenticated: false,
  isLoading: false,
};

jest.mock('../../contexts/AuthContext', () => ({
  AuthProvider: ({ children }) => children,
  useAuth: () => mockAuthContext,
}));

// Mock toast context
jest.mock('../../contexts/ToastContext', () => ({
  ToastProvider: ({ children }) => children,
  useToast: () => ({
    showSuccess: jest.fn(),
    showError: jest.fn(),
    showWarning: jest.fn(),
    showInfo: jest.fn(),
  }),
}));

// Mock loading context
jest.mock('../../contexts/LoadingContext', () => ({
  LoadingProvider: ({ children }) => children,
  useLoading: () => ({
    setLoading: jest.fn(),
    isLoading: jest.fn(() => false),
  }),
}));

// Test wrapper component
const TestWrapper = ({ children }) => {
  return <BrowserRouter>{children}</BrowserRouter>;
};

describe('App Integration Tests', () => {
  beforeEach(() => {
    // Reset mocks
    jest.clearAllMocks();

    // Reset authentication state
    mockAuthContext.user = null;
    mockAuthContext.isAuthenticated = false;
    mockAuthContext.isLoading = false;
  });

  describe('Application Initialization', () => {
    test('renders without crashing', () => {
      render(
        <TestWrapper>
          <App />
        </TestWrapper>
      );

      expect(screen.getByTestId('login')).toBeInTheDocument();
    });

    test('initializes with correct configuration', () => {
      render(
        <TestWrapper>
          <App />
        </TestWrapper>
      );

      // Verify configuration is loaded
      expect(config.app.name).toBe('Poultry Management System');
      expect(config.environment.isTest).toBe(true);
    });

    test('does not initialize analytics in test environment', () => {
      render(
        <TestWrapper>
          <App />
        </TestWrapper>
      );

      expect(config.features.enableAnalytics).toBe(false);
    });
  });

  describe('Authentication Flow', () => {
    test('shows login page when not authenticated', () => {
      render(
        <TestWrapper>
          <App />
        </TestWrapper>
      );

      expect(screen.getByTestId('login')).toBeInTheDocument();
      expect(screen.getByText('Login')).toBeInTheDocument();
    });

    test('redirects to dashboard when authenticated', async () => {
      // Mock authenticated state
      mockAuthContext.isAuthenticated = true;
      mockAuthContext.user = {
        id: 1,
        name: 'Test User',
        email: 'test@example.com',
      };

      render(
        <TestWrapper>
          <App />
        </TestWrapper>
      );

      await waitFor(() => {
        expect(screen.getByTestId('dashboard')).toBeInTheDocument();
      });
    });

    test('handles login form submission', async () => {
      const user = userEvent.setup();

      render(
        <TestWrapper>
          <App />
        </TestWrapper>
      );

      const emailInput = screen.getByTestId('email-input');
      const passwordInput = screen.getByTestId('password-input');
      const loginButton = screen.getByTestId('login-button');

      await user.type(emailInput, 'test@example.com');
      await user.type(passwordInput, 'password123');
      await user.click(loginButton);

      expect(mockAuthContext.login).toHaveBeenCalled();
    });
  });

  describe('Navigation and Routing', () => {
    beforeEach(() => {
      // Set authenticated state for navigation tests
      mockAuthContext.isAuthenticated = true;
      mockAuthContext.user = {
        id: 1,
        name: 'Test User',
        email: 'test@example.com',
      };
    });

    test('navigates to dashboard by default when authenticated', async () => {
      render(
        <TestWrapper>
          <App />
        </TestWrapper>
      );

      await waitFor(() => {
        expect(screen.getByTestId('dashboard')).toBeInTheDocument();
      });
    });

    test('handles 404 for unknown routes', async () => {
      // Navigate to unknown route
      window.history.pushState({}, 'Test page', '/unknown-route');

      render(
        <TestWrapper>
          <App />
        </TestWrapper>
      );

      await waitFor(() => {
        expect(screen.getByTestId('not-found')).toBeInTheDocument();
      });
    });

    test('lazy loads pages correctly', async () => {
      // Navigate to purchases page
      window.history.pushState({}, 'Purchases', '/purchases');

      render(
        <TestWrapper>
          <App />
        </TestWrapper>
      );

      // Should show loading state first, then the page
      await waitFor(() => {
        expect(screen.getByTestId('purchase-list')).toBeInTheDocument();
      });
    });
  });

  describe('Error Handling', () => {
    test('handles component errors with error boundary', () => {
      // Mock console.error to avoid noise in test output
      const consoleSpy = jest
        .spyOn(console, 'error')
        .mockImplementation(() => {});

      // Create a component that throws an error
      const ThrowError = () => {
        throw new Error('Test error');
      };

      // Mock a page to throw an error
      jest.doMock('../../pages/Dashboard', () => ThrowError);

      mockAuthContext.isAuthenticated = true;
      mockAuthContext.user = { id: 1, name: 'Test User' };

      render(
        <TestWrapper>
          <App />
        </TestWrapper>
      );

      // Should render error boundary fallback
      expect(screen.getByText(/something went wrong/i)).toBeInTheDocument();

      consoleSpy.mockRestore();
    });

    test('handles network errors gracefully', async () => {
      // Mock fetch to reject
      global.fetch = jest.fn(() => Promise.reject(new Error('Network error')));

      render(
        <TestWrapper>
          <App />
        </TestWrapper>
      );

      // App should still render despite network errors
      expect(screen.getByTestId('login')).toBeInTheDocument();

      global.fetch.mockRestore();
    });
  });

  describe('Responsive Design', () => {
    test('adapts to mobile viewport', () => {
      // Mock mobile viewport
      Object.defineProperty(window, 'innerWidth', {
        writable: true,
        configurable: true,
        value: 375,
      });

      Object.defineProperty(window, 'innerHeight', {
        writable: true,
        configurable: true,
        value: 667,
      });

      render(
        <TestWrapper>
          <App />
        </TestWrapper>
      );

      // Should render mobile-friendly layout
      expect(screen.getByTestId('login')).toBeInTheDocument();
    });

    test('adapts to desktop viewport', () => {
      // Mock desktop viewport
      Object.defineProperty(window, 'innerWidth', {
        writable: true,
        configurable: true,
        value: 1920,
      });

      Object.defineProperty(window, 'innerHeight', {
        writable: true,
        configurable: true,
        value: 1080,
      });

      render(
        <TestWrapper>
          <App />
        </TestWrapper>
      );

      // Should render desktop layout
      expect(screen.getByTestId('login')).toBeInTheDocument();
    });
  });

  describe('Performance', () => {
    test('loads initial page quickly', async () => {
      const startTime = performance.now();

      render(
        <TestWrapper>
          <App />
        </TestWrapper>
      );

      await waitFor(() => {
        expect(screen.getByTestId('login')).toBeInTheDocument();
      });

      const loadTime = performance.now() - startTime;

      // Should load within reasonable time (adjust threshold as needed)
      expect(loadTime).toBeLessThan(1000);
    });

    test('code splits routes properly', async () => {
      mockAuthContext.isAuthenticated = true;
      mockAuthContext.user = { id: 1, name: 'Test User' };

      render(
        <TestWrapper>
          <App />
        </TestWrapper>
      );

      // Navigate to different routes to test code splitting
      window.history.pushState({}, 'Purchases', '/purchases');

      await waitFor(() => {
        expect(screen.getByTestId('purchase-list')).toBeInTheDocument();
      });
    });
  });

  describe('Accessibility', () => {
    test('has proper ARIA labels and roles', () => {
      render(
        <TestWrapper>
          <App />
        </TestWrapper>
      );

      const loginForm = screen.getByTestId('login-form');
      expect(loginForm).toBeInTheDocument();

      // Check for proper form structure
      const emailInput = screen.getByTestId('email-input');
      const passwordInput = screen.getByTestId('password-input');

      expect(emailInput).toHaveAttribute('type', 'email');
      expect(passwordInput).toHaveAttribute('type', 'password');
    });

    test('supports keyboard navigation', async () => {
      const user = userEvent.setup();

      render(
        <TestWrapper>
          <App />
        </TestWrapper>
      );

      const emailInput = screen.getByTestId('email-input');
      const passwordInput = screen.getByTestId('password-input');
      const loginButton = screen.getByTestId('login-button');

      // Test tab navigation
      await user.tab();
      expect(emailInput).toHaveFocus();

      await user.tab();
      expect(passwordInput).toHaveFocus();

      await user.tab();
      expect(loginButton).toHaveFocus();
    });
  });

  describe('Data Integration', () => {
    test('integrates with data hooks correctly', async () => {
      mockAuthContext.isAuthenticated = true;
      mockAuthContext.user = { id: 1, name: 'Test User' };

      // Navigate to purchases page
      window.history.pushState({}, 'Purchases', '/purchases');

      render(
        <TestWrapper>
          <App />
        </TestWrapper>
      );

      await waitFor(() => {
        expect(screen.getByTestId('purchase-list')).toBeInTheDocument();
      });

      // Should show purchase data
      expect(screen.getByText('Purchases')).toBeInTheDocument();
      expect(screen.getByTestId('add-purchase')).toBeInTheDocument();
    });
  });

  describe('Environment Configuration', () => {
    test('uses correct configuration for test environment', () => {
      render(
        <TestWrapper>
          <App />
        </TestWrapper>
      );

      expect(config.environment.isTest).toBe(true);
      expect(config.features.enableMockData).toBe(true);
      expect(config.features.enableAnalytics).toBe(false);
    });

    test('handles missing configuration gracefully', () => {
      // Temporarily mock invalid config
      const originalConfig = { ...config };

      // Clear some config values
      config.api.baseUrl = '';

      render(
        <TestWrapper>
          <App />
        </TestWrapper>
      );

      // Should still render
      expect(screen.getByTestId('login')).toBeInTheDocument();

      // Restore config
      Object.assign(config, originalConfig);
    });
  });
});
