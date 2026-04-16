/**
 * Lazy Loading Utilities
 * Provides utilities for code splitting and lazy loading components
 */

import React, { Suspense } from 'react';
import { config } from '../config/environment';

/**
 * Enhanced lazy loading with error boundary and loading states
 */
export const createLazyComponent = (importFunc, fallback = null) => {
  const LazyComponent = React.lazy(importFunc);

  return React.forwardRef((props, ref) => (
    <Suspense fallback={fallback || <DefaultLoadingFallback />}>
      <LazyComponent {...props} ref={ref} />
    </Suspense>
  ));
};

/**
 * Default loading fallback component
 */
const DefaultLoadingFallback = () => (
  <div className="flex items-center justify-center min-h-screen">
    <div className="flex flex-col items-center space-y-4">
      <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      <p className="text-gray-600">Loading...</p>
    </div>
  </div>
);

/**
 * Page-specific loading fallback
 */
export const PageLoadingFallback = ({ title = 'Loading Page' }) => (
  <div className="flex items-center justify-center min-h-96">
    <div className="flex flex-col items-center space-y-4">
      <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      <p className="text-gray-600">{title}...</p>
    </div>
  </div>
);

/**
 * Component-specific loading fallback
 */
export const ComponentLoadingFallback = ({ height = 'h-32' }) => (
  <div className={`flex items-center justify-center ${height}`}>
    <div className="animate-pulse bg-gray-200 rounded-lg w-full h-full flex items-center justify-center">
      <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-gray-400"></div>
    </div>
  </div>
);

/**
 * Preload a lazy component
 */
export const preloadComponent = importFunc => {
  if (typeof importFunc === 'function') {
    importFunc();
  }
};

/**
 * Lazy load with retry mechanism
 */
export const createRetryableLazyComponent = (importFunc, maxRetries = 3) => {
  let retryCount = 0;

  const retryImport = () => {
    return importFunc().catch(error => {
      if (retryCount < maxRetries) {
        retryCount++;
        console.warn(
          `Lazy loading failed, retrying... (${retryCount}/${maxRetries})`
        );
        return new Promise(resolve => {
          setTimeout(() => resolve(retryImport()), 1000 * retryCount);
        });
      }
      throw error;
    });
  };

  return createLazyComponent(retryImport);
};

/**
 * Conditional lazy loading based on feature flags
 */
export const createConditionalLazyComponent = (
  importFunc,
  condition = true,
  fallback = null
) => {
  if (!condition) {
    return fallback || (() => <div>Feature not available</div>);
  }

  return createLazyComponent(importFunc);
};

/**
 * Lazy load with performance monitoring
 */
export const createMonitoredLazyComponent = (importFunc, componentName) => {
  const monitoredImport = () => {
    const startTime = performance.now();

    return importFunc().then(module => {
      const loadTime = performance.now() - startTime;

      if (config.features.enableAnalytics) {
        // Log performance metrics
        console.log(
          `Component ${componentName} loaded in ${loadTime.toFixed(2)}ms`
        );

        // Send to analytics if configured
        if (typeof window !== 'undefined' && window.gtag) {
          window.gtag('event', 'component_load_time', {
            component_name: componentName,
            load_time: Math.round(loadTime),
          });
        }
      }

      return module;
    });
  };

  return createLazyComponent(monitoredImport);
};

/**
 * Batch preload multiple components
 */
export const batchPreloadComponents = importFunctions => {
  return Promise.all(
    importFunctions.map(importFunc => {
      try {
        return importFunc();
      } catch (error) {
        console.warn('Failed to preload component:', error);
        return Promise.resolve();
      }
    })
  );
};

/**
 * Intersection Observer based lazy loading for components
 */
export const createIntersectionLazyComponent = (importFunc, options = {}) => {
  const {
    rootMargin = '50px',
    threshold = 0.1,
    fallback = <ComponentLoadingFallback />,
  } = options;

  return React.forwardRef((props, ref) => {
    const [shouldLoad, setShouldLoad] = React.useState(false);
    const elementRef = React.useRef();

    React.useEffect(() => {
      const observer = new IntersectionObserver(
        ([entry]) => {
          if (entry.isIntersecting) {
            setShouldLoad(true);
            observer.disconnect();
          }
        },
        { rootMargin, threshold }
      );

      if (elementRef.current) {
        observer.observe(elementRef.current);
      }

      return () => observer.disconnect();
    }, [rootMargin, threshold]);

    if (!shouldLoad) {
      return <div ref={elementRef}>{fallback}</div>;
    }

    const LazyComponent = React.lazy(importFunc);

    return (
      <Suspense fallback={fallback}>
        <LazyComponent {...props} ref={ref} />
      </Suspense>
    );
  });
};

/**
 * Route-based code splitting helper
 */
export const createLazyRoute = (
  importFunc,
  fallback = <PageLoadingFallback />
) => {
  return createLazyComponent(importFunc, fallback);
};

/**
 * Module federation lazy loading (for micro-frontends)
 */
export const createFederatedLazyComponent = (
  remoteName,
  moduleName,
  fallback = null
) => {
  const importFunc = () => {
    return import(`${remoteName}/${moduleName}`).catch(error => {
      console.error(
        `Failed to load federated module ${remoteName}/${moduleName}:`,
        error
      );
      throw error;
    });
  };

  return createLazyComponent(importFunc, fallback);
};

/**
 * Lazy loading with cache
 */
const componentCache = new Map();

export const createCachedLazyComponent = (importFunc, cacheKey) => {
  if (componentCache.has(cacheKey)) {
    return componentCache.get(cacheKey);
  }

  const LazyComponent = createLazyComponent(importFunc);
  componentCache.set(cacheKey, LazyComponent);

  return LazyComponent;
};

/**
 * Error boundary for lazy loaded components
 */
export class LazyLoadErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    console.error('Lazy load error:', error, errorInfo);

    if (
      config.features.enableAnalytics &&
      typeof window !== 'undefined' &&
      window.gtag
    ) {
      window.gtag('event', 'lazy_load_error', {
        error_message: error.message,
        component_stack: errorInfo.componentStack,
      });
    }
  }

  render() {
    if (this.state.hasError) {
      return (
        this.props.fallback || (
          <div className="flex items-center justify-center min-h-32 bg-red-50 border border-red-200 rounded-lg">
            <div className="text-center">
              <p className="text-red-600 font-medium">
                Failed to load component
              </p>
              <button
                onClick={() => this.setState({ hasError: false, error: null })}
                className="mt-2 px-4 py-2 text-sm bg-red-600 text-white rounded hover:bg-red-700"
              >
                Retry
              </button>
            </div>
          </div>
        )
      );
    }

    return this.props.children;
  }
}

/**
 * HOC for wrapping components with lazy load error boundary
 */
export const withLazyLoadErrorBoundary = (Component, fallback = null) => {
  return React.forwardRef((props, ref) => (
    <LazyLoadErrorBoundary fallback={fallback}>
      <Component {...props} ref={ref} />
    </LazyLoadErrorBoundary>
  ));
};
