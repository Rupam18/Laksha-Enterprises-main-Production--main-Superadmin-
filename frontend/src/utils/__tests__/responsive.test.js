/**
 * Responsive Utilities Tests
 */

import { renderHook, act } from '@testing-library/react';
import {
  BREAKPOINTS,
  useScreenSize,
  useIsMobile,
  useIsTouchDevice,
  useBreakpoint,
  getResponsiveClasses,
  getGridClasses,
  getTouchFriendlySize,
  getResponsiveTextClasses,
  debounce,
  throttle,
} from '../responsive';

// Mock window dimensions
const mockWindowDimensions = (width, height) => {
  Object.defineProperty(window, 'innerWidth', {
    writable: true,
    configurable: true,
    value: width,
  });
  Object.defineProperty(window, 'innerHeight', {
    writable: true,
    configurable: true,
    value: height,
  });
};

// Mock user agent
const mockUserAgent = userAgent => {
  Object.defineProperty(navigator, 'userAgent', {
    writable: true,
    configurable: true,
    value: userAgent,
  });
};

// Mock touch support
const mockTouchSupport = hasTouch => {
  if (hasTouch) {
    Object.defineProperty(window, 'ontouchstart', {
      writable: true,
      configurable: true,
      value: () => {},
    });
    Object.defineProperty(navigator, 'maxTouchPoints', {
      writable: true,
      configurable: true,
      value: 1,
    });
  } else {
    delete window.ontouchstart;
    Object.defineProperty(navigator, 'maxTouchPoints', {
      writable: true,
      configurable: true,
      value: 0,
    });
  }
};

describe('Responsive Utilities', () => {
  beforeEach(() => {
    // Reset to default desktop dimensions
    mockWindowDimensions(1024, 768);
    mockUserAgent(
      'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
    );
    mockTouchSupport(false);
  });

  describe('BREAKPOINTS', () => {
    it('has correct breakpoint values', () => {
      expect(BREAKPOINTS).toEqual({
        sm: 640,
        md: 768,
        lg: 1024,
        xl: 1280,
        '2xl': 1536,
      });
    });
  });

  describe('useScreenSize', () => {
    it('returns current screen dimensions', () => {
      mockWindowDimensions(1200, 800);

      const { result } = renderHook(() => useScreenSize());

      expect(result.current).toEqual({
        width: 1200,
        height: 800,
      });
    });

    it('updates on window resize', () => {
      const { result } = renderHook(() => useScreenSize());

      expect(result.current.width).toBe(1024);

      act(() => {
        mockWindowDimensions(800, 600);
        window.dispatchEvent(new Event('resize'));
      });

      expect(result.current.width).toBe(800);
      expect(result.current.height).toBe(600);
    });
  });

  describe('useIsMobile', () => {
    it('returns false for desktop dimensions', () => {
      mockWindowDimensions(1024, 768);

      const { result } = renderHook(() => useIsMobile());

      expect(result.current).toBe(false);
    });

    it('returns true for mobile dimensions', () => {
      mockWindowDimensions(375, 667);

      const { result } = renderHook(() => useIsMobile());

      expect(result.current).toBe(true);
    });

    it('returns true for mobile user agent', () => {
      mockWindowDimensions(1024, 768);
      mockUserAgent('Mozilla/5.0 (iPhone; CPU iPhone OS 14_0 like Mac OS X)');

      const { result } = renderHook(() => useIsMobile());

      expect(result.current).toBe(true);
    });

    it('updates on window resize', () => {
      mockWindowDimensions(1024, 768);

      const { result } = renderHook(() => useIsMobile());

      expect(result.current).toBe(false);

      act(() => {
        mockWindowDimensions(375, 667);
        window.dispatchEvent(new Event('resize'));
      });

      expect(result.current).toBe(true);
    });
  });

  describe('useIsTouchDevice', () => {
    it('returns false for non-touch devices', () => {
      mockTouchSupport(false);

      const { result } = renderHook(() => useIsTouchDevice());

      expect(result.current).toBe(false);
    });

    it('returns true for touch devices', () => {
      mockTouchSupport(true);

      const { result } = renderHook(() => useIsTouchDevice());

      expect(result.current).toBe(true);
    });
  });

  describe('useBreakpoint', () => {
    it('returns correct breakpoint flags for desktop', () => {
      mockWindowDimensions(1200, 800);

      const { result } = renderHook(() => useBreakpoint());

      expect(result.current).toEqual({
        isSm: true,
        isMd: true,
        isLg: true,
        isXl: false,
        is2Xl: false,
        isSmOnly: false,
        isMdOnly: false,
        isLgOnly: true,
        isXlOnly: false,
      });
    });

    it('returns correct breakpoint flags for mobile', () => {
      mockWindowDimensions(375, 667);

      const { result } = renderHook(() => useBreakpoint());

      expect(result.current).toEqual({
        isSm: false,
        isMd: false,
        isLg: false,
        isXl: false,
        is2Xl: false,
        isSmOnly: false,
        isMdOnly: false,
        isLgOnly: false,
        isXlOnly: false,
      });
    });
  });

  describe('getResponsiveClasses', () => {
    it('generates responsive classes correctly', () => {
      const config = {
        base: 'text-sm',
        md: 'text-base',
        lg: 'text-lg',
      };

      const result = getResponsiveClasses(config);

      expect(result).toBe('text-sm md:text-base lg:text-lg');
    });

    it('handles null values', () => {
      const config = {
        base: 'text-sm',
        md: null,
        lg: 'text-lg',
      };

      const result = getResponsiveClasses(config);

      expect(result).toBe('text-sm lg:text-lg');
    });
  });

  describe('getGridClasses', () => {
    it('generates grid classes for number input', () => {
      const result = getGridClasses(3);

      expect(result).toBe('grid-cols-1 md:grid-cols-2 lg:grid-cols-3');
    });

    it('generates grid classes for object input', () => {
      const config = {
        base: 1,
        md: 2,
        lg: 3,
        xl: 4,
      };

      const result = getGridClasses(config);

      expect(result).toBe(
        'grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4'
      );
    });
  });

  describe('getTouchFriendlySize', () => {
    it('returns same size for non-touch devices', () => {
      const result = getTouchFriendlySize(false, 'md');

      expect(result).toBe('md');
    });

    it('returns larger size for touch devices', () => {
      const result = getTouchFriendlySize(true, 'md');

      expect(result).toBe('lg');
    });

    it('handles edge cases', () => {
      expect(getTouchFriendlySize(true, 'xl')).toBe('2xl');
      expect(getTouchFriendlySize(true, 'unknown')).toBe('unknown');
    });
  });

  describe('getResponsiveTextClasses', () => {
    it('generates responsive text classes', () => {
      const config = {
        base: 'sm',
        md: 'base',
        lg: 'lg',
      };

      const result = getResponsiveTextClasses(config);

      expect(result).toBe('text-sm md:text-base lg:text-lg');
    });
  });

  describe('debounce', () => {
    beforeEach(() => {
      jest.useFakeTimers();
    });

    afterEach(() => {
      jest.useRealTimers();
    });

    it('delays function execution', () => {
      const mockFn = jest.fn();
      const debouncedFn = debounce(mockFn, 100);

      debouncedFn();
      expect(mockFn).not.toHaveBeenCalled();

      jest.advanceTimersByTime(100);
      expect(mockFn).toHaveBeenCalledTimes(1);
    });

    it('cancels previous calls', () => {
      const mockFn = jest.fn();
      const debouncedFn = debounce(mockFn, 100);

      debouncedFn();
      debouncedFn();
      debouncedFn();

      jest.advanceTimersByTime(100);
      expect(mockFn).toHaveBeenCalledTimes(1);
    });
  });

  describe('throttle', () => {
    beforeEach(() => {
      jest.useFakeTimers();
    });

    afterEach(() => {
      jest.useRealTimers();
    });

    it('limits function execution frequency', () => {
      const mockFn = jest.fn();
      const throttledFn = throttle(mockFn, 100);

      throttledFn();
      throttledFn();
      throttledFn();

      expect(mockFn).toHaveBeenCalledTimes(1);

      jest.advanceTimersByTime(100);

      throttledFn();
      expect(mockFn).toHaveBeenCalledTimes(2);
    });
  });
});
