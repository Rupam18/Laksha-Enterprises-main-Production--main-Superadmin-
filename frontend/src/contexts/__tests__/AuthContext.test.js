/**
 * AuthContext Tests
 */

import React from 'react';
import { render, screen, fireEvent, waitFor } from '../../utils/test-utils';
import { AuthProvider, useAuth } from '../AuthContext';
import { mockHttpClient, mockUser } from '../../utils/test-utils';

// Mock HTTP client
jest.mock('../../services/httpClient', () => ({
  __esModule: true,
  default: {
    post: jest.fn(),
    get: jest.fn(),
    setAuthToken: jest.fn(),
    clearAuth: jest.fn(),
  },
}));

// Test component that uses auth context
const TestComponent = () => {
  const { user, isAuthenticated, isLoading, login, logout, updateUser } =
    useAuth();

  return (
    <div>
      <div data-testid="auth-status">
        {isLoading
          ? 'Loading'
          : isAuthenticated
            ? 'Authenticated'
            : 'Not Authenticated'}
      </div>
      <div data-testid="user-name">{user?.name || 'No User'}</div>
      <button onClick={() => login('test@example.com', 'password')}>
        Login
      </button>
      <button onClick={logout}>Logout</button>
      <button onClick={() => updateUser({ ...user, name: 'Updated User' })}>
        Update User
      </button>
    </div>
  );
};

const renderWithAuthProvider = component => {
  return render(<AuthProvider>{component}</AuthProvider>);
};

describe('AuthContext', () => {
  beforeEach(() => {
    jest.clearAllMocks();

    // Mock localStorage
    const localStorageMock = {
      getItem: jest.fn(),
      setItem: jest.fn(),
      removeItem: jest.fn(),
      clear: jest.fn(),
    };
    Object.defineProperty(window, 'localStorage', {
      value: localStorageMock,
    });
  });

  it('throws error when used outside provider', () => {
    // Suppress console.error for this test
    const consoleSpy = jest
      .spyOn(console, 'error')
      .mockImplementation(() => {});

    expect(() => {
      render(<TestComponent />);
    }).toThrow('useAuth must be used within an AuthProvider');

    consoleSpy.mockRestore();
  });

  it('provides initial unauthenticated state', () => {
    window.localStorage.getItem.mockReturnValue(null);

    renderWithAuthProvider(<TestComponent />);

    expect(screen.getByTestId('auth-status')).toHaveTextContent(
      'Not Authenticated'
    );
    expect(screen.getByTestId('user-name')).toHaveTextContent('No User');
  });

  it('restores authentication from localStorage', async () => {
    window.localStorage.getItem.mockImplementation(key => {
      if (key === 'authToken') return 'mock-token';
      if (key === 'user') return JSON.stringify(mockUser);
      return null;
    });

    renderWithAuthProvider(<TestComponent />);

    await waitFor(() => {
      expect(screen.getByTestId('auth-status')).toHaveTextContent(
        'Authenticated'
      );
      expect(screen.getByTestId('user-name')).toHaveTextContent('Test User');
    });
  });

  it('handles successful login', async () => {
    mockHttpClient.post.mockResolvedValue({
      token: 'new-token',
      user: mockUser,
    });

    renderWithAuthProvider(<TestComponent />);

    const loginButton = screen.getByText('Login');
    fireEvent.click(loginButton);

    await waitFor(() => {
      expect(mockHttpClient.post).toHaveBeenCalledWith('/auth/login', {
        email: 'test@example.com',
        password: 'password',
      });
      expect(screen.getByTestId('auth-status')).toHaveTextContent(
        'Authenticated'
      );
      expect(screen.getByTestId('user-name')).toHaveTextContent('Test User');
    });

    expect(window.localStorage.setItem).toHaveBeenCalledWith(
      'authToken',
      'new-token'
    );
    expect(window.localStorage.setItem).toHaveBeenCalledWith(
      'user',
      JSON.stringify(mockUser)
    );
  });

  it('handles login failure', async () => {
    const loginError = new Error('Invalid credentials');
    loginError.response = {
      status: 401,
      data: { message: 'Invalid credentials' },
    };
    mockHttpClient.post.mockRejectedValue(loginError);

    renderWithAuthProvider(<TestComponent />);

    const loginButton = screen.getByText('Login');
    fireEvent.click(loginButton);

    await waitFor(() => {
      expect(screen.getByTestId('auth-status')).toHaveTextContent(
        'Not Authenticated'
      );
    });
  });

  it('handles logout', async () => {
    // Start with authenticated state
    window.localStorage.getItem.mockImplementation(key => {
      if (key === 'authToken') return 'mock-token';
      if (key === 'user') return JSON.stringify(mockUser);
      return null;
    });

    mockHttpClient.post.mockResolvedValue({});

    renderWithAuthProvider(<TestComponent />);

    await waitFor(() => {
      expect(screen.getByTestId('auth-status')).toHaveTextContent(
        'Authenticated'
      );
    });

    const logoutButton = screen.getByText('Logout');
    fireEvent.click(logoutButton);

    await waitFor(() => {
      expect(mockHttpClient.post).toHaveBeenCalledWith('/auth/logout');
      expect(screen.getByTestId('auth-status')).toHaveTextContent(
        'Not Authenticated'
      );
      expect(screen.getByTestId('user-name')).toHaveTextContent('No User');
    });

    expect(window.localStorage.removeItem).toHaveBeenCalledWith('authToken');
    expect(window.localStorage.removeItem).toHaveBeenCalledWith('user');
  });

  it('updates user information', async () => {
    // Start with authenticated state
    window.localStorage.getItem.mockImplementation(key => {
      if (key === 'authToken') return 'mock-token';
      if (key === 'user') return JSON.stringify(mockUser);
      return null;
    });

    renderWithAuthProvider(<TestComponent />);

    await waitFor(() => {
      expect(screen.getByTestId('user-name')).toHaveTextContent('Test User');
    });

    const updateButton = screen.getByText('Update User');
    fireEvent.click(updateButton);

    await waitFor(() => {
      expect(screen.getByTestId('user-name')).toHaveTextContent('Updated User');
    });

    expect(window.localStorage.setItem).toHaveBeenCalledWith(
      'user',
      JSON.stringify({ ...mockUser, name: 'Updated User' })
    );
  });

  it('shows loading state during authentication', async () => {
    // Mock slow login response
    mockHttpClient.post.mockImplementation(
      () =>
        new Promise(resolve =>
          setTimeout(
            () =>
              resolve({
                token: 'new-token',
                user: mockUser,
              }),
            100
          )
        )
    );

    renderWithAuthProvider(<TestComponent />);

    const loginButton = screen.getByText('Login');
    fireEvent.click(loginButton);

    // Should show loading state
    expect(screen.getByTestId('auth-status')).toHaveTextContent('Loading');

    await waitFor(() => {
      expect(screen.getByTestId('auth-status')).toHaveTextContent(
        'Authenticated'
      );
    });
  });

  it('handles token refresh', async () => {
    // Mock expired token scenario
    const refreshError = new Error('Token expired');
    refreshError.response = { status: 401 };

    mockHttpClient.get.mockRejectedValueOnce(refreshError);
    mockHttpClient.post.mockResolvedValue({
      token: 'refreshed-token',
      user: mockUser,
    });

    window.localStorage.getItem.mockImplementation(key => {
      if (key === 'authToken') return 'expired-token';
      if (key === 'refreshToken') return 'refresh-token';
      if (key === 'user') return JSON.stringify(mockUser);
      return null;
    });

    renderWithAuthProvider(<TestComponent />);

    await waitFor(() => {
      expect(mockHttpClient.post).toHaveBeenCalledWith('/auth/refresh', {
        refreshToken: 'refresh-token',
      });
    });
  });
});
