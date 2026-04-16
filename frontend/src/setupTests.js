/**
 * Jest Setup File
 * Global test configuration and mocks
 */

import '@testing-library/jest-dom';
import {
  mockIntersectionObserver,
  mockResizeObserver,
  mockMatchMedia,
} from './utils/test-utils';

// Mock global objects and APIs
beforeAll(() => {
  // Mock IntersectionObserver
  mockIntersectionObserver();

  // Mock ResizeObserver
  mockResizeObserver();

  // Mock matchMedia
  mockMatchMedia();

  // Mock window.scrollTo
  Object.defineProperty(window, 'scrollTo', {
    value: jest.fn(),
    writable: true,
  });

  // Mock window.location
  delete window.location;
  window.location = {
    href: 'http://localhost:3000',
    origin: 'http://localhost:3000',
    pathname: '/',
    search: '',
    hash: '',
    assign: jest.fn(),
    replace: jest.fn(),
    reload: jest.fn(),
  };

  // Mock fetch
  global.fetch = jest.fn();

  // Mock URL.createObjectURL
  global.URL.createObjectURL = jest.fn(() => 'mocked-url');
  global.URL.revokeObjectURL = jest.fn();

  // Mock HTMLElement.scrollIntoView
  Element.prototype.scrollIntoView = jest.fn();

  // Mock HTMLElement.getBoundingClientRect
  Element.prototype.getBoundingClientRect = jest.fn(() => ({
    width: 100,
    height: 100,
    top: 0,
    left: 0,
    bottom: 100,
    right: 100,
    x: 0,
    y: 0,
    toJSON: jest.fn(),
  }));
});

// Clean up after each test
afterEach(() => {
  jest.clearAllMocks();

  // Clear localStorage
  if (window.localStorage) {
    window.localStorage.clear();
  }

  // Clear sessionStorage
  if (window.sessionStorage) {
    window.sessionStorage.clear();
  }
});

// Global test timeout
jest.setTimeout(10000);

// Suppress console warnings in tests
const originalError = console.error;
beforeAll(() => {
  console.error = (...args) => {
    if (
      typeof args[0] === 'string' &&
      args[0].includes('Warning: ReactDOM.render is no longer supported')
    ) {
      return;
    }
    originalError.call(console, ...args);
  };
});

afterAll(() => {
  console.error = originalError;
});
