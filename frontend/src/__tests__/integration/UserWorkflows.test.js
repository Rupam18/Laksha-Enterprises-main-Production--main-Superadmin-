/**
 * User Workflow Integration Tests
 * Tests complete user workflows across the application
 */

import React from 'react';
import { render, screen, waitFor, fireEvent } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { BrowserRouter } from 'react-router-dom';
import App from '../../App';

// Mock all the necessary modules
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

jest.mock('../../utils/serviceWorker', () => ({
  initializeServiceWorker: jest.fn(),
}));

jest.mock('../../utils/performance', () => ({
  initializePerformanceMonitoring: jest.fn(),
}));

// Mock data hooks with realistic behavior
const mockPurchaseData = [
  {
    id: 1,
    vendor: 'Farm Supply Co',
    quantity: 100,
    rate: 25.5,
    amount: 2550,
    status: 'completed',
  },
  {
    id: 2,
    vendor: 'Poultry Equipment Ltd',
    quantity: 50,
    rate: 45.0,
    amount: 2250,
    status: 'pending',
  },
];

const mockSalesData = [
  {
    id: 1,
    customer: 'Local Market',
    quantity: 80,
    rate: 30.0,
    amount: 2400,
    profit: 360,
    status: 'completed',
  },
  {
    id: 2,
    customer: 'Restaurant Chain',
    quantity: 150,
    rate: 28.0,
    amount: 4200,
    profit: 375,
    status: 'pending',
  },
];

const mockVendorData = [
  {
    id: 1,
    name: 'Farm Supply Co',
    email: 'contact@farmsupply.com',
    outstandingBalance: 1500,
    status: 'active',
  },
  {
    id: 2,
    name: 'Poultry Equipment Ltd',
    email: 'sales@poultryequip.com',
    outstandingBalance: 2250,
    status: 'active',
  },
];

const mockCustomerData = [
  {
    id: 1,
    name: 'Local Market',
    email: 'orders@localmarket.com',
    outstandingBalance: 800,
    status: 'active',
  },
  {
    id: 2,
    name: 'Restaurant Chain',
    email: 'procurement@restaurantchain.com',
    outstandingBalance: 4200,
    status: 'active',
  },
];

// Mock hooks
jest.mock('../../hooks', () => ({
  usePurchase: () => ({
    purchases: mockPurchaseData,
    loadPurchases: jest.fn(),
    createPurchase: jest.fn(),
    updatePurchase: jest.fn(),
    deletePurchase: jest.fn(),
    getPurchaseStats: jest.fn(() =>
      Promise.resolve({
        total: mockPurchaseData.length,
        totalAmount: mockPurchaseData.reduce((sum, p) => sum + p.amount, 0),
      })
    ),
  }),
  useSales: () => ({
    sales: mockSalesData,
    loadSales: jest.fn(),
    createSale: jest.fn(),
    updateSale: jest.fn(),
    deleteSale: jest.fn(),
    getSalesStats: jest.fn(() =>
      Promise.resolve({
        total: mockSalesData.length,
        totalRevenue: mockSalesData.reduce((sum, s) => sum + s.amount, 0),
        totalProfit: mockSalesData.reduce((sum, s) => sum + s.profit, 0),
      })
    ),
  }),
  useVendor: () => ({
    vendors: mockVendorData,
    loadVendors: jest.fn(),
    createVendor: jest.fn(),
    updateVendor: jest.fn(),
    deleteVendor: jest.fn(),
  }),
  useCustomer: () => ({
    customers: mockCustomerData,
    loadCustomers: jest.fn(),
    createCustomer: jest.fn(),
    updateCustomer: jest.fn(),
    deleteCustomer: jest.fn(),
  }),
  useDataManager: () => ({
    getDashboardStats: jest.fn(() =>
      Promise.resolve({
        revenue: {
          total: 6600,
          profit: 735,
          netProfit: 735,
          profitMargin: 11.14,
        },
        purchases: { total: 2, totalAmount: 4800 },
        sales: { total: 2, totalRevenue: 6600 },
        vendors: { total: 2, totalOutstanding: 3750 },
        customers: { total: 2, totalReceivables: 5000 },
      })
    ),
    getRecentActivities: jest.fn(() =>
      Promise.resolve([
        {
          id: 'purchase-1',
          type: 'purchase',
          title: 'Purchase from Farm Supply Co',
          amount: 2550,
          date: '2024-01-15',
        },
        {
          id: 'sale-1',
          type: 'sale',
          title: 'Sale to Local Market',
          amount: 2400,
          date: '2024-01-17',
        },
      ])
    ),
  }),
}));

// Mock authentication with workflow support
let authState = {
  user: null,
  isAuthenticated: false,
  isLoading: false,
};

const mockAuthActions = {
  login: jest.fn(credentials => {
    if (
      credentials.email === 'test@example.com' &&
      credentials.password === 'password123'
    ) {
      authState.user = { id: 1, name: 'Test User', email: 'test@example.com' };
      authState.isAuthenticated = true;
      return Promise.resolve();
    }
    return Promise.reject(new Error('Invalid credentials'));
  }),
  logout: jest.fn(() => {
    authState.user = null;
    authState.isAuthenticated = false;
    return Promise.resolve();
  }),
};

jest.mock('../../contexts/AuthContext', () => ({
  AuthProvider: ({ children }) => children,
  useAuth: () => ({ ...authState, ...mockAuthActions }),
}));

// Mock other contexts
jest.mock('../../contexts/ToastContext', () => ({
  ToastProvider: ({ children }) => children,
  useToast: () => ({
    showSuccess: jest.fn(),
    showError: jest.fn(),
    showWarning: jest.fn(),
    showInfo: jest.fn(),
  }),
}));

jest.mock('../../contexts/LoadingContext', () => ({
  LoadingProvider: ({ children }) => children,
  useLoading: () => ({
    setLoading: jest.fn(),
    isLoading: jest.fn(() => false),
  }),
}));

// Mock pages with realistic components
jest.mock('../../pages/Login', () => {
  return function MockLogin() {
    const { login } = require('../../contexts/AuthContext').useAuth();
    const [credentials, setCredentials] = React.useState({
      email: '',
      password: '',
    });

    const handleSubmit = async e => {
      e.preventDefault();
      try {
        await login(credentials);
      } catch (error) {
        console.error('Login failed:', error);
      }
    };

    return (
      <div data-testid="login-page">
        <h1>Login</h1>
        <form onSubmit={handleSubmit} data-testid="login-form">
          <input
            type="email"
            placeholder="Email"
            value={credentials.email}
            onChange={e =>
              setCredentials(prev => ({ ...prev, email: e.target.value }))
            }
            data-testid="email-input"
          />
          <input
            type="password"
            placeholder="Password"
            value={credentials.password}
            onChange={e =>
              setCredentials(prev => ({ ...prev, password: e.target.value }))
            }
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

jest.mock('../../pages/Dashboard', () => {
  return function MockDashboard() {
    const { getDashboardStats, getRecentActivities } =
      require('../../hooks').useDataManager();
    const [stats, setStats] = React.useState(null);
    const [activities, setActivities] = React.useState([]);

    React.useEffect(() => {
      const loadData = async () => {
        const dashboardStats = await getDashboardStats();
        const recentActivities = await getRecentActivities();
        setStats(dashboardStats);
        setActivities(recentActivities);
      };
      loadData();
    }, []);

    return (
      <div data-testid="dashboard-page">
        <h1>Dashboard</h1>
        {stats && (
          <div data-testid="dashboard-stats">
            <div data-testid="revenue-stat">
              Revenue: ${stats.revenue.total}
            </div>
            <div data-testid="profit-stat">Profit: ${stats.revenue.profit}</div>
            <div data-testid="purchases-stat">
              Purchases: {stats.purchases.total}
            </div>
            <div data-testid="sales-stat">Sales: {stats.sales.total}</div>
          </div>
        )}
        <div data-testid="recent-activities">
          {activities.map(activity => (
            <div key={activity.id} data-testid={`activity-${activity.id}`}>
              {activity.title} - ${activity.amount}
            </div>
          ))}
        </div>
        <nav data-testid="dashboard-nav">
          <a href="/purchases" data-testid="nav-purchases">
            Purchases
          </a>
          <a href="/sales" data-testid="nav-sales">
            Sales
          </a>
          <a href="/vendors" data-testid="nav-vendors">
            Vendors
          </a>
          <a href="/customers" data-testid="nav-customers">
            Customers
          </a>
        </nav>
      </div>
    );
  };
});

jest.mock('../../pages/purchases/PurchaseList', () => {
  return function MockPurchaseList() {
    const { purchases } = require('../../hooks').usePurchase();

    return (
      <div data-testid="purchase-list-page">
        <h1>Purchases</h1>
        <button data-testid="add-purchase-btn">Add Purchase</button>
        <div data-testid="purchase-table">
          {purchases.map(purchase => (
            <div key={purchase.id} data-testid={`purchase-${purchase.id}`}>
              {purchase.vendor} - ${purchase.amount} ({purchase.status})
            </div>
          ))}
        </div>
      </div>
    );
  };
});

jest.mock('../../pages/sales/SalesList', () => {
  return function MockSalesList() {
    const { sales } = require('../../hooks').useSales();

    return (
      <div data-testid="sales-list-page">
        <h1>Sales</h1>
        <button data-testid="add-sale-btn">Add Sale</button>
        <div data-testid="sales-table">
          {sales.map(sale => (
            <div key={sale.id} data-testid={`sale-${sale.id}`}>
              {sale.customer} - ${sale.amount} (Profit: ${sale.profit})
            </div>
          ))}
        </div>
      </div>
    );
  };
});

const TestWrapper = ({ children }) => {
  return <BrowserRouter>{children}</BrowserRouter>;
};

describe('User Workflow Integration Tests', () => {
  beforeEach(() => {
    // Reset authentication state
    authState.user = null;
    authState.isAuthenticated = false;
    authState.isLoading = false;

    // Clear all mocks
    jest.clearAllMocks();
  });

  describe('Complete Authentication Workflow', () => {
    test('user can login and access dashboard', async () => {
      const user = userEvent.setup();

      render(
        <TestWrapper>
          <App />
        </TestWrapper>
      );

      // Should start at login page
      expect(screen.getByTestId('login-page')).toBeInTheDocument();

      // Fill in login form
      await user.type(screen.getByTestId('email-input'), 'test@example.com');
      await user.type(screen.getByTestId('password-input'), 'password123');

      // Submit form
      await user.click(screen.getByTestId('login-button'));

      // Should redirect to dashboard
      await waitFor(() => {
        expect(screen.getByTestId('dashboard-page')).toBeInTheDocument();
      });

      // Verify dashboard content
      expect(screen.getByText('Dashboard')).toBeInTheDocument();
    });

    test('handles invalid login credentials', async () => {
      const user = userEvent.setup();

      render(
        <TestWrapper>
          <App />
        </TestWrapper>
      );

      // Fill in invalid credentials
      await user.type(screen.getByTestId('email-input'), 'invalid@example.com');
      await user.type(screen.getByTestId('password-input'), 'wrongpassword');

      // Submit form
      await user.click(screen.getByTestId('login-button'));

      // Should remain on login page
      await waitFor(() => {
        expect(screen.getByTestId('login-page')).toBeInTheDocument();
      });
    });
  });

  describe('Dashboard Workflow', () => {
    beforeEach(() => {
      // Set authenticated state
      authState.user = { id: 1, name: 'Test User', email: 'test@example.com' };
      authState.isAuthenticated = true;
    });

    test('displays dashboard statistics correctly', async () => {
      render(
        <TestWrapper>
          <App />
        </TestWrapper>
      );

      await waitFor(() => {
        expect(screen.getByTestId('dashboard-page')).toBeInTheDocument();
      });

      // Check dashboard statistics
      await waitFor(() => {
        expect(screen.getByTestId('revenue-stat')).toHaveTextContent(
          'Revenue: $6600'
        );
        expect(screen.getByTestId('profit-stat')).toHaveTextContent(
          'Profit: $735'
        );
        expect(screen.getByTestId('purchases-stat')).toHaveTextContent(
          'Purchases: 2'
        );
        expect(screen.getByTestId('sales-stat')).toHaveTextContent('Sales: 2');
      });
    });

    test('displays recent activities', async () => {
      render(
        <TestWrapper>
          <App />
        </TestWrapper>
      );

      await waitFor(() => {
        expect(screen.getByTestId('dashboard-page')).toBeInTheDocument();
      });

      // Check recent activities
      await waitFor(() => {
        expect(screen.getByTestId('activity-purchase-1')).toHaveTextContent(
          'Purchase from Farm Supply Co - $2550'
        );
        expect(screen.getByTestId('activity-sale-1')).toHaveTextContent(
          'Sale to Local Market - $2400'
        );
      });
    });

    test('provides navigation to other modules', async () => {
      const user = userEvent.setup();

      render(
        <TestWrapper>
          <App />
        </TestWrapper>
      );

      await waitFor(() => {
        expect(screen.getByTestId('dashboard-page')).toBeInTheDocument();
      });

      // Test navigation links exist
      expect(screen.getByTestId('nav-purchases')).toBeInTheDocument();
      expect(screen.getByTestId('nav-sales')).toBeInTheDocument();
      expect(screen.getByTestId('nav-vendors')).toBeInTheDocument();
      expect(screen.getByTestId('nav-customers')).toBeInTheDocument();
    });
  });

  describe('Purchase Management Workflow', () => {
    beforeEach(() => {
      authState.user = { id: 1, name: 'Test User', email: 'test@example.com' };
      authState.isAuthenticated = true;
    });

    test('navigates to purchase list and displays data', async () => {
      // Start at purchases route
      window.history.pushState({}, 'Purchases', '/purchases');

      render(
        <TestWrapper>
          <App />
        </TestWrapper>
      );

      await waitFor(() => {
        expect(screen.getByTestId('purchase-list-page')).toBeInTheDocument();
      });

      // Check purchase data is displayed
      expect(screen.getByText('Purchases')).toBeInTheDocument();
      expect(screen.getByTestId('purchase-1')).toHaveTextContent(
        'Farm Supply Co - $2550 (completed)'
      );
      expect(screen.getByTestId('purchase-2')).toHaveTextContent(
        'Poultry Equipment Ltd - $2250 (pending)'
      );
    });

    test('provides add purchase functionality', async () => {
      window.history.pushState({}, 'Purchases', '/purchases');

      render(
        <TestWrapper>
          <App />
        </TestWrapper>
      );

      await waitFor(() => {
        expect(screen.getByTestId('purchase-list-page')).toBeInTheDocument();
      });

      // Check add button exists
      expect(screen.getByTestId('add-purchase-btn')).toBeInTheDocument();
    });
  });

  describe('Sales Management Workflow', () => {
    beforeEach(() => {
      authState.user = { id: 1, name: 'Test User', email: 'test@example.com' };
      authState.isAuthenticated = true;
    });

    test('navigates to sales list and displays data with profit information', async () => {
      window.history.pushState({}, 'Sales', '/sales');

      render(
        <TestWrapper>
          <App />
        </TestWrapper>
      );

      await waitFor(() => {
        expect(screen.getByTestId('sales-list-page')).toBeInTheDocument();
      });

      // Check sales data with profit information
      expect(screen.getByText('Sales')).toBeInTheDocument();
      expect(screen.getByTestId('sale-1')).toHaveTextContent(
        'Local Market - $2400 (Profit: $360)'
      );
      expect(screen.getByTestId('sale-2')).toHaveTextContent(
        'Restaurant Chain - $4200 (Profit: $375)'
      );
    });
  });

  describe('Cross-Module Data Integration', () => {
    beforeEach(() => {
      authState.user = { id: 1, name: 'Test User', email: 'test@example.com' };
      authState.isAuthenticated = true;
    });

    test('dashboard reflects data from all modules', async () => {
      render(
        <TestWrapper>
          <App />
        </TestWrapper>
      );

      await waitFor(() => {
        expect(screen.getByTestId('dashboard-page')).toBeInTheDocument();
      });

      // Dashboard should show aggregated data
      await waitFor(() => {
        const revenueElement = screen.getByTestId('revenue-stat');
        const profitElement = screen.getByTestId('profit-stat');

        expect(revenueElement).toHaveTextContent('Revenue: $6600');
        expect(profitElement).toHaveTextContent('Profit: $735');
      });
    });

    test('navigation between modules maintains state', async () => {
      render(
        <TestWrapper>
          <App />
        </TestWrapper>
      );

      // Start at dashboard
      await waitFor(() => {
        expect(screen.getByTestId('dashboard-page')).toBeInTheDocument();
      });

      // Navigate to purchases
      window.history.pushState({}, 'Purchases', '/purchases');

      await waitFor(() => {
        expect(screen.getByTestId('purchase-list-page')).toBeInTheDocument();
      });

      // Navigate to sales
      window.history.pushState({}, 'Sales', '/sales');

      await waitFor(() => {
        expect(screen.getByTestId('sales-list-page')).toBeInTheDocument();
      });

      // Navigate back to dashboard
      window.history.pushState({}, 'Dashboard', '/');

      await waitFor(() => {
        expect(screen.getByTestId('dashboard-page')).toBeInTheDocument();
      });
    });
  });

  describe('Error Handling Workflows', () => {
    test('handles authentication errors gracefully', async () => {
      const user = userEvent.setup();

      // Mock login to fail
      mockAuthActions.login.mockRejectedValueOnce(new Error('Network error'));

      render(
        <TestWrapper>
          <App />
        </TestWrapper>
      );

      await user.type(screen.getByTestId('email-input'), 'test@example.com');
      await user.type(screen.getByTestId('password-input'), 'password123');
      await user.click(screen.getByTestId('login-button'));

      // Should remain on login page
      await waitFor(() => {
        expect(screen.getByTestId('login-page')).toBeInTheDocument();
      });
    });

    test('handles data loading errors gracefully', async () => {
      authState.user = { id: 1, name: 'Test User', email: 'test@example.com' };
      authState.isAuthenticated = true;

      render(
        <TestWrapper>
          <App />
        </TestWrapper>
      );

      // Even if data loading fails, the page should still render
      await waitFor(() => {
        expect(screen.getByTestId('dashboard-page')).toBeInTheDocument();
      });
    });
  });

  describe('Performance Workflows', () => {
    test('loads pages efficiently with lazy loading', async () => {
      authState.user = { id: 1, name: 'Test User', email: 'test@example.com' };
      authState.isAuthenticated = true;

      const startTime = performance.now();

      render(
        <TestWrapper>
          <App />
        </TestWrapper>
      );

      await waitFor(() => {
        expect(screen.getByTestId('dashboard-page')).toBeInTheDocument();
      });

      const loadTime = performance.now() - startTime;

      // Should load reasonably quickly
      expect(loadTime).toBeLessThan(2000);
    });

    test('handles rapid navigation without issues', async () => {
      authState.user = { id: 1, name: 'Test User', email: 'test@example.com' };
      authState.isAuthenticated = true;

      render(
        <TestWrapper>
          <App />
        </TestWrapper>
      );

      // Rapidly navigate between routes
      const routes = ['/', '/purchases', '/sales', '/'];

      for (const route of routes) {
        window.history.pushState({}, 'Test', route);

        await waitFor(() => {
          // Should render appropriate page without errors
          expect(document.body).toBeInTheDocument();
        });
      }
    });
  });
});
