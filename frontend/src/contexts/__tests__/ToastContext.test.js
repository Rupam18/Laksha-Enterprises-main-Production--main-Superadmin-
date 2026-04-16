/**
 * ToastContext Tests
 */

import React from 'react';
import { render, screen, fireEvent, act } from '../../utils/test-utils';
import { ToastProvider, useToast } from '../ToastContext';

// Test component that uses the toast context
const TestComponent = () => {
  const {
    toasts,
    showSuccess,
    showError,
    showWarning,
    showInfo,
    removeToast,
    clearAllToasts,
  } = useToast();

  return (
    <div>
      <div data-testid="toast-count">{toasts.length}</div>
      <button onClick={() => showSuccess('Success message')}>
        Show Success
      </button>
      <button onClick={() => showError('Error message')}>Show Error</button>
      <button onClick={() => showWarning('Warning message')}>
        Show Warning
      </button>
      <button onClick={() => showInfo('Info message')}>Show Info</button>
      <button onClick={() => removeToast(toasts[0]?.id)}>Remove First</button>
      <button onClick={clearAllToasts}>Clear All</button>

      {toasts.map(toast => (
        <div key={toast.id} data-testid={`toast-${toast.type}`}>
          {toast.message}
        </div>
      ))}
    </div>
  );
};

const renderWithToastProvider = component => {
  return render(<ToastProvider>{component}</ToastProvider>);
};

describe('ToastContext', () => {
  beforeEach(() => {
    jest.useFakeTimers();
  });

  afterEach(() => {
    jest.runOnlyPendingTimers();
    jest.useRealTimers();
  });

  it('throws error when used outside provider', () => {
    // Suppress console.error for this test
    const consoleSpy = jest
      .spyOn(console, 'error')
      .mockImplementation(() => {});

    expect(() => {
      render(<TestComponent />);
    }).toThrow('useToast must be used within a ToastProvider');

    consoleSpy.mockRestore();
  });

  it('provides initial empty toast state', () => {
    renderWithToastProvider(<TestComponent />);

    expect(screen.getByTestId('toast-count')).toHaveTextContent('0');
  });

  it('adds success toast', () => {
    renderWithToastProvider(<TestComponent />);

    fireEvent.click(screen.getByText('Show Success'));

    expect(screen.getByTestId('toast-count')).toHaveTextContent('1');
    expect(screen.getByTestId('toast-success')).toHaveTextContent(
      'Success message'
    );
  });

  it('adds error toast', () => {
    renderWithToastProvider(<TestComponent />);

    fireEvent.click(screen.getByText('Show Error'));

    expect(screen.getByTestId('toast-count')).toHaveTextContent('1');
    expect(screen.getByTestId('toast-error')).toHaveTextContent(
      'Error message'
    );
  });

  it('adds warning toast', () => {
    renderWithToastProvider(<TestComponent />);

    fireEvent.click(screen.getByText('Show Warning'));

    expect(screen.getByTestId('toast-count')).toHaveTextContent('1');
    expect(screen.getByTestId('toast-warning')).toHaveTextContent(
      'Warning message'
    );
  });

  it('adds info toast', () => {
    renderWithToastProvider(<TestComponent />);

    fireEvent.click(screen.getByText('Show Info'));

    expect(screen.getByTestId('toast-count')).toHaveTextContent('1');
    expect(screen.getByTestId('toast-info')).toHaveTextContent('Info message');
  });

  it('removes specific toast', () => {
    renderWithToastProvider(<TestComponent />);

    fireEvent.click(screen.getByText('Show Success'));
    fireEvent.click(screen.getByText('Show Error'));

    expect(screen.getByTestId('toast-count')).toHaveTextContent('2');

    fireEvent.click(screen.getByText('Remove First'));

    expect(screen.getByTestId('toast-count')).toHaveTextContent('1');
    expect(screen.queryByTestId('toast-success')).not.toBeInTheDocument();
    expect(screen.getByTestId('toast-error')).toBeInTheDocument();
  });

  it('clears all toasts', () => {
    renderWithToastProvider(<TestComponent />);

    fireEvent.click(screen.getByText('Show Success'));
    fireEvent.click(screen.getByText('Show Error'));
    fireEvent.click(screen.getByText('Show Warning'));

    expect(screen.getByTestId('toast-count')).toHaveTextContent('3');

    fireEvent.click(screen.getByText('Clear All'));

    expect(screen.getByTestId('toast-count')).toHaveTextContent('0');
  });

  it('auto-removes toast after duration', () => {
    renderWithToastProvider(<TestComponent />);

    fireEvent.click(screen.getByText('Show Success'));

    expect(screen.getByTestId('toast-count')).toHaveTextContent('1');

    // Fast-forward time by 5 seconds (default duration)
    act(() => {
      jest.advanceTimersByTime(5000);
    });

    expect(screen.getByTestId('toast-count')).toHaveTextContent('0');
  });

  it('handles multiple toasts', () => {
    renderWithToastProvider(<TestComponent />);

    fireEvent.click(screen.getByText('Show Success'));
    fireEvent.click(screen.getByText('Show Error'));
    fireEvent.click(screen.getByText('Show Warning'));
    fireEvent.click(screen.getByText('Show Info'));

    expect(screen.getByTestId('toast-count')).toHaveTextContent('4');
    expect(screen.getByTestId('toast-success')).toBeInTheDocument();
    expect(screen.getByTestId('toast-error')).toBeInTheDocument();
    expect(screen.getByTestId('toast-warning')).toBeInTheDocument();
    expect(screen.getByTestId('toast-info')).toBeInTheDocument();
  });
});
