/**
 * LoadingSpinner Component Tests
 */

import React from 'react';
import { render, screen } from '../../../utils/test-utils';
import LoadingSpinner, {
  ButtonSpinner,
  PageLoader,
  ContentLoader,
  TableLoader,
  CardLoader,
} from '../LoadingSpinner';

describe('LoadingSpinner Component', () => {
  it('renders with default props', () => {
    render(<LoadingSpinner />);

    const spinner =
      screen.getByRole('status', { hidden: true }) ||
      document.querySelector('svg');
    expect(spinner).toBeInTheDocument();
  });

  it('renders with different sizes', () => {
    const { rerender } = render(<LoadingSpinner size="xs" />);
    let spinner = document.querySelector('svg');
    expect(spinner).toHaveClass('w-4', 'h-4');

    rerender(<LoadingSpinner size="sm" />);
    spinner = document.querySelector('svg');
    expect(spinner).toHaveClass('w-6', 'h-6');

    rerender(<LoadingSpinner size="lg" />);
    spinner = document.querySelector('svg');
    expect(spinner).toHaveClass('w-12', 'h-12');

    rerender(<LoadingSpinner size="xl" />);
    spinner = document.querySelector('svg');
    expect(spinner).toHaveClass('w-16', 'h-16');
  });

  it('renders with text', () => {
    render(<LoadingSpinner text="Loading data..." />);

    expect(screen.getByText('Loading data...')).toBeInTheDocument();
  });

  it('renders with different colors', () => {
    const { rerender } = render(<LoadingSpinner color="blue" />);
    let spinner = document.querySelector('svg');
    expect(spinner).toHaveClass('text-blue-600');

    rerender(<LoadingSpinner color="green" />);
    spinner = document.querySelector('svg');
    expect(spinner).toHaveClass('text-green-600');

    rerender(<LoadingSpinner color="red" />);
    spinner = document.querySelector('svg');
    expect(spinner).toHaveClass('text-red-600');
  });

  it('renders as overlay when overlay prop is true', () => {
    render(<LoadingSpinner overlay />);

    const overlay = document.querySelector('.fixed.inset-0');
    expect(overlay).toBeInTheDocument();
    expect(overlay).toHaveClass('bg-black', 'bg-opacity-50');
  });

  it('applies custom className', () => {
    render(<LoadingSpinner className="custom-spinner" />);

    const container = document.querySelector('.custom-spinner');
    expect(container).toBeInTheDocument();
  });
});

describe('ButtonSpinner Component', () => {
  it('renders with default size', () => {
    render(<ButtonSpinner />);

    const spinner = document.querySelector('svg');
    expect(spinner).toBeInTheDocument();
    expect(spinner).toHaveClass('w-4', 'h-4');
  });

  it('renders with custom size', () => {
    render(<ButtonSpinner size="lg" />);

    const spinner = document.querySelector('svg');
    expect(spinner).toHaveClass('w-5', 'h-5');
  });

  it('applies custom className', () => {
    render(<ButtonSpinner className="custom-button-spinner" />);

    const spinner = document.querySelector('.custom-button-spinner');
    expect(spinner).toBeInTheDocument();
  });
});

describe('PageLoader Component', () => {
  it('renders with default text', () => {
    render(<PageLoader />);

    expect(screen.getByText('Loading...')).toBeInTheDocument();
    const container = document.querySelector('.min-h-screen');
    expect(container).toBeInTheDocument();
  });

  it('renders with custom text', () => {
    render(<PageLoader text="Loading page..." />);

    expect(screen.getByText('Loading page...')).toBeInTheDocument();
  });
});

describe('ContentLoader Component', () => {
  it('renders with default text', () => {
    render(<ContentLoader />);

    expect(screen.getByText('Loading content...')).toBeInTheDocument();
  });

  it('renders with custom text', () => {
    render(<ContentLoader text="Loading data..." />);

    expect(screen.getByText('Loading data...')).toBeInTheDocument();
  });
});

describe('TableLoader Component', () => {
  it('renders with default rows and columns', () => {
    render(<TableLoader />);

    const rows = document.querySelectorAll('.animate-pulse > div');
    expect(rows).toHaveLength(5); // default rows
  });

  it('renders with custom rows and columns', () => {
    render(<TableLoader rows={3} columns={4} />);

    const rows = document.querySelectorAll('.animate-pulse > div');
    expect(rows).toHaveLength(3);
  });
});

describe('CardLoader Component', () => {
  it('renders skeleton card', () => {
    render(<CardLoader />);

    const card = document.querySelector('.animate-pulse');
    expect(card).toBeInTheDocument();

    const skeletonElements = document.querySelectorAll('.bg-gray-200');
    expect(skeletonElements.length).toBeGreaterThan(0);
  });
});
