/**
 * Responsive Design Utilities
 * Provides utilities for responsive design and mobile optimization
 */

import { useState, useEffect } from 'react';

// Tailwind CSS breakpoints
export const BREAKPOINTS = {
  sm: 640,
  md: 768,
  lg: 1024,
  xl: 1280,
  '2xl': 1536,
};

// Custom hook for detecting screen size
export const useScreenSize = () => {
  const [screenSize, setScreenSize] = useState({
    width: window.innerWidth,
    height: window.innerHeight,
  });

  useEffect(() => {
    const handleResize = () => {
      setScreenSize({
        width: window.innerWidth,
        height: window.innerHeight,
      });
    };

    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  return screenSize;
};

// Custom hook for detecting mobile devices
export const useIsMobile = () => {
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const checkIsMobile = () => {
      const userAgent = navigator.userAgent || navigator.vendor || window.opera;
      const mobileRegex =
        /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i;
      setIsMobile(
        mobileRegex.test(userAgent) || window.innerWidth < BREAKPOINTS.md
      );
    };

    checkIsMobile();
    window.addEventListener('resize', checkIsMobile);
    return () => window.removeEventListener('resize', checkIsMobile);
  }, []);

  return isMobile;
};

// Custom hook for detecting touch devices
export const useIsTouchDevice = () => {
  const [isTouchDevice, setIsTouchDevice] = useState(false);

  useEffect(() => {
    setIsTouchDevice('ontouchstart' in window || navigator.maxTouchPoints > 0);
  }, []);

  return isTouchDevice;
};

// Responsive breakpoint utilities
export const useBreakpoint = () => {
  const { width } = useScreenSize();

  return {
    isSm: width >= BREAKPOINTS.sm,
    isMd: width >= BREAKPOINTS.md,
    isLg: width >= BREAKPOINTS.lg,
    isXl: width >= BREAKPOINTS.xl,
    is2Xl: width >= BREAKPOINTS['2xl'],
    isSmOnly: width >= BREAKPOINTS.sm && width < BREAKPOINTS.md,
    isMdOnly: width >= BREAKPOINTS.md && width < BREAKPOINTS.lg,
    isLgOnly: width >= BREAKPOINTS.lg && width < BREAKPOINTS.xl,
    isXlOnly: width >= BREAKPOINTS.xl && width < BREAKPOINTS['2xl'],
  };
};

// Responsive class utilities
export const getResponsiveClasses = config => {
  const classes = [];

  Object.entries(config).forEach(([breakpoint, className]) => {
    if (breakpoint === 'base') {
      classes.push(className);
    } else {
      classes.push(`${breakpoint}:${className}`);
    }
  });

  return classes.join(' ');
};

// Mobile-first responsive grid utilities
export const getGridClasses = cols => {
  if (typeof cols === 'number') {
    return `grid-cols-1 md:grid-cols-${Math.min(cols, 2)} lg:grid-cols-${cols}`;
  }

  return getResponsiveClasses({
    base: `grid-cols-${cols.base || 1}`,
    sm: cols.sm ? `grid-cols-${cols.sm}` : null,
    md: cols.md ? `grid-cols-${cols.md}` : null,
    lg: cols.lg ? `grid-cols-${cols.lg}` : null,
    xl: cols.xl ? `grid-cols-${cols.xl}` : null,
  }).replace(/null\s*/g, '');
};

// Touch-friendly sizing utilities
export const getTouchFriendlySize = (isTouchDevice, baseSize = 'md') => {
  if (!isTouchDevice) return baseSize;

  const sizeMap = {
    xs: 'sm',
    sm: 'md',
    md: 'lg',
    lg: 'xl',
    xl: '2xl',
  };

  return sizeMap[baseSize] || baseSize;
};

// Responsive text utilities
export const getResponsiveTextClasses = config => {
  return getResponsiveClasses({
    base: `text-${config.base || 'base'}`,
    sm: config.sm ? `text-${config.sm}` : null,
    md: config.md ? `text-${config.md}` : null,
    lg: config.lg ? `text-${config.lg}` : null,
    xl: config.xl ? `text-${config.xl}` : null,
  }).replace(/null\s*/g, '');
};

// Responsive spacing utilities
export const getResponsiveSpacing = config => {
  return getResponsiveClasses({
    base: config.base || 'p-4',
    sm: config.sm || null,
    md: config.md || null,
    lg: config.lg || null,
    xl: config.xl || null,
  }).replace(/null\s*/g, '');
};

// Mobile navigation utilities
export const getMobileNavClasses = isOpen => {
  return `
    fixed inset-0 z-50 bg-white transform transition-transform duration-300 ease-in-out
    ${isOpen ? 'translate-x-0' : '-translate-x-full'}
    md:relative md:translate-x-0 md:bg-transparent md:z-auto
  `;
};

// Responsive table utilities
export const getResponsiveTableClasses = () => {
  return {
    container: 'overflow-x-auto -mx-4 sm:mx-0',
    table: 'min-w-full divide-y divide-gray-200',
    header: 'bg-gray-50 hidden md:table-header-group',
    body: 'bg-white divide-y divide-gray-200',
    row: 'block md:table-row border-b md:border-b-0 mb-4 md:mb-0 bg-white md:bg-transparent shadow md:shadow-none rounded-lg md:rounded-none p-4 md:p-0',
    cell: 'block md:table-cell px-0 md:px-6 py-2 md:py-4 text-sm',
    mobileLabel: 'inline-block md:hidden font-medium text-gray-900 w-24 mr-2',
  };
};

// Responsive modal utilities
export const getResponsiveModalClasses = () => {
  return {
    overlay:
      'fixed inset-0 bg-black bg-opacity-50 z-50 flex items-end md:items-center justify-center p-0 md:p-4',
    container:
      'w-full md:max-w-lg bg-white rounded-t-lg md:rounded-lg shadow-xl transform transition-all',
    content: 'p-4 md:p-6 max-h-screen md:max-h-96 overflow-y-auto',
  };
};

// Responsive form utilities
export const getResponsiveFormClasses = () => {
  return {
    container: 'space-y-4 md:space-y-6',
    grid: 'grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-6',
    fullWidth: 'col-span-1 md:col-span-2',
    input: 'w-full px-3 py-2 md:py-3 text-base md:text-sm',
    button: 'w-full md:w-auto px-4 py-3 md:py-2 text-base md:text-sm',
  };
};

// Responsive card utilities
export const getResponsiveCardClasses = () => {
  return {
    container:
      'bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden',
    header: 'px-4 py-3 md:px-6 md:py-4 border-b border-gray-200',
    content: 'p-4 md:p-6',
    footer: 'px-4 py-3 md:px-6 md:py-4 bg-gray-50 border-t border-gray-200',
  };
};

// Performance optimization utilities
export const debounce = (func, wait) => {
  let timeout;
  return function executedFunction(...args) {
    const later = () => {
      clearTimeout(timeout);
      func(...args);
    };
    clearTimeout(timeout);
    timeout = setTimeout(later, wait);
  };
};

export const throttle = (func, limit) => {
  let inThrottle;
  return function executedFunction(...args) {
    if (!inThrottle) {
      func.apply(this, args);
      inThrottle = true;
      setTimeout(() => (inThrottle = false), limit);
    }
  };
};
