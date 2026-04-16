import React, { useState } from 'react';
import PropTypes from 'prop-types';
import { useIsMobile } from '../../utils/responsive';
import ResponsiveNavigation from './ResponsiveNavigation';

/**
 * Responsive Layout Component
 * Adapts layout structure based on screen size
 */
const ResponsiveLayout = ({
  children,
  navigationItems = [],
  logo = null,
  userMenu = null,
  breadcrumb = null,
  className = '',
  showNavigation = true,
}) => {
  const isMobile = useIsMobile();
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  return (
    <div className={`min-h-screen bg-gray-50 ${className}`}>
      {/* Navigation */}
      {showNavigation && (
        <>
          {isMobile ? (
            <ResponsiveNavigation
              navigationItems={navigationItems}
              logo={logo}
              userMenu={userMenu}
            />
          ) : (
            <div className="flex">
              {/* Desktop Sidebar */}
              <div className="w-64 flex-shrink-0">
                <div className="fixed inset-y-0 left-0 w-64 bg-white shadow-sm border-r border-gray-200 overflow-y-auto">
                  <ResponsiveNavigation
                    navigationItems={navigationItems}
                    logo={logo}
                    userMenu={userMenu}
                  />
                </div>
              </div>

              {/* Main Content Area */}
              <div className="flex-1 min-w-0">
                <main className="px-4 py-6 md:px-6 lg:px-8">
                  {breadcrumb && <div className="mb-6">{breadcrumb}</div>}
                  {children}
                </main>
              </div>
            </div>
          )}
        </>
      )}

      {/* Mobile-only main content */}
      {isMobile && showNavigation && (
        <main className="px-4 py-6">
          {breadcrumb && <div className="mb-6">{breadcrumb}</div>}
          {children}
        </main>
      )}

      {/* No navigation layout */}
      {!showNavigation && (
        <main className="px-4 py-6 md:px-6 lg:px-8">
          {breadcrumb && <div className="mb-6">{breadcrumb}</div>}
          {children}
        </main>
      )}
    </div>
  );
};

/**
 * Responsive Dashboard Layout
 * Specialized layout for dashboard pages
 */
export const ResponsiveDashboardLayout = ({
  children,
  navigationItems = [],
  logo = null,
  userMenu = null,
  className = '',
}) => {
  const isMobile = useIsMobile();

  return (
    <ResponsiveLayout
      navigationItems={navigationItems}
      logo={logo}
      userMenu={userMenu}
      className={`bg-gray-100 ${className}`}
    >
      <div className={`${isMobile ? 'space-y-4' : 'space-y-6'}`}>
        {children}
      </div>
    </ResponsiveLayout>
  );
};

/**
 * Responsive Auth Layout
 * Layout for authentication pages
 */
export const ResponsiveAuthLayout = ({ children, className = '' }) => {
  const isMobile = useIsMobile();

  return (
    <div
      className={`min-h-screen flex items-center justify-center bg-gray-50 ${className}`}
    >
      <div className={`w-full max-w-md ${isMobile ? 'px-4' : 'px-6'}`}>
        <div className="bg-white py-8 px-4 shadow sm:rounded-lg sm:px-10">
          {children}
        </div>
      </div>
    </div>
  );
};

/**
 * Responsive Error Layout
 * Layout for error pages
 */
export const ResponsiveErrorLayout = ({ children, className = '' }) => {
  const isMobile = useIsMobile();

  return (
    <div
      className={`min-h-screen flex items-center justify-center bg-gray-50 ${className}`}
    >
      <div className={`w-full max-w-lg ${isMobile ? 'px-4' : 'px-6'}`}>
        {children}
      </div>
    </div>
  );
};

/**
 * Responsive Modal Layout
 * Layout for modal content
 */
export const ResponsiveModalLayout = ({
  children,
  title = '',
  subtitle = '',
  className = '',
}) => {
  const isMobile = useIsMobile();

  return (
    <div className={`${isMobile ? 'p-4' : 'p-6'} ${className}`}>
      {(title || subtitle) && (
        <div className={`${isMobile ? 'mb-4' : 'mb-6'}`}>
          {title && (
            <h2
              className={`${isMobile ? 'text-lg' : 'text-xl'} font-semibold text-gray-900`}
            >
              {title}
            </h2>
          )}
          {subtitle && <p className="mt-1 text-sm text-gray-600">{subtitle}</p>}
        </div>
      )}
      {children}
    </div>
  );
};

/**
 * Responsive Page Header
 * Reusable page header component
 */
export const ResponsivePageHeader = ({
  title,
  subtitle = '',
  actions = null,
  breadcrumb = null,
  className = '',
}) => {
  const isMobile = useIsMobile();

  return (
    <div className={`${isMobile ? 'mb-4' : 'mb-6'} ${className}`}>
      {breadcrumb && <div className="mb-4">{breadcrumb}</div>}

      <div
        className={`${isMobile ? 'space-y-4' : 'flex items-center justify-between'}`}
      >
        <div>
          <h1
            className={`${isMobile ? 'text-xl' : 'text-2xl'} font-bold text-gray-900`}
          >
            {title}
          </h1>
          {subtitle && <p className="mt-1 text-sm text-gray-600">{subtitle}</p>}
        </div>

        {actions && (
          <div
            className={`${isMobile ? 'flex flex-col space-y-2' : 'flex items-center space-x-3'}`}
          >
            {actions}
          </div>
        )}
      </div>
    </div>
  );
};

/**
 * Responsive Content Section
 * Reusable content section with responsive spacing
 */
export const ResponsiveContentSection = ({
  children,
  title = '',
  subtitle = '',
  padding = 'normal',
  className = '',
}) => {
  const isMobile = useIsMobile();

  const getPaddingClasses = () => {
    const paddingMap = {
      none: '',
      sm: isMobile ? 'p-3' : 'p-4',
      normal: isMobile ? 'p-4' : 'p-6',
      lg: isMobile ? 'p-6' : 'p-8',
    };
    return paddingMap[padding] || paddingMap.normal;
  };

  return (
    <div
      className={`bg-white rounded-lg shadow-sm border border-gray-200 ${className}`}
    >
      {(title || subtitle) && (
        <div
          className={`${isMobile ? 'px-4 py-3' : 'px-6 py-4'} border-b border-gray-200`}
        >
          {title && (
            <h3
              className={`${isMobile ? 'text-base' : 'text-lg'} font-semibold text-gray-900`}
            >
              {title}
            </h3>
          )}
          {subtitle && <p className="mt-1 text-sm text-gray-600">{subtitle}</p>}
        </div>
      )}

      <div className={getPaddingClasses()}>{children}</div>
    </div>
  );
};

ResponsiveLayout.propTypes = {
  children: PropTypes.node.isRequired,
  navigationItems: PropTypes.array,
  logo: PropTypes.node,
  userMenu: PropTypes.node,
  breadcrumb: PropTypes.node,
  className: PropTypes.string,
  showNavigation: PropTypes.bool,
};

ResponsiveDashboardLayout.propTypes = {
  children: PropTypes.node.isRequired,
  navigationItems: PropTypes.array,
  logo: PropTypes.node,
  userMenu: PropTypes.node,
  className: PropTypes.string,
};

ResponsiveAuthLayout.propTypes = {
  children: PropTypes.node.isRequired,
  className: PropTypes.string,
};

ResponsiveErrorLayout.propTypes = {
  children: PropTypes.node.isRequired,
  className: PropTypes.string,
};

ResponsiveModalLayout.propTypes = {
  children: PropTypes.node.isRequired,
  title: PropTypes.string,
  subtitle: PropTypes.string,
  className: PropTypes.string,
};

ResponsivePageHeader.propTypes = {
  title: PropTypes.string.isRequired,
  subtitle: PropTypes.string,
  actions: PropTypes.node,
  breadcrumb: PropTypes.node,
  className: PropTypes.string,
};

ResponsiveContentSection.propTypes = {
  children: PropTypes.node.isRequired,
  title: PropTypes.string,
  subtitle: PropTypes.string,
  padding: PropTypes.oneOf(['none', 'sm', 'normal', 'lg']),
  className: PropTypes.string,
};

export default ResponsiveLayout;
