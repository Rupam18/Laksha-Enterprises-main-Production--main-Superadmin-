import React, { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useIsMobile, getMobileNavClasses } from '../../utils/responsive';
import { Button } from '../common';

/**
 * Responsive Navigation Component
 * Adapts between desktop sidebar and mobile hamburger menu
 */
const ResponsiveNavigation = ({
  navigationItems = [],
  logo = null,
  userMenu = null,
  className = '',
}) => {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const isMobile = useIsMobile();
  const location = useLocation();

  // Close mobile menu when route changes
  useEffect(() => {
    setIsMobileMenuOpen(false);
  }, [location.pathname]);

  // Close mobile menu when screen size changes to desktop
  useEffect(() => {
    if (!isMobile) {
      setIsMobileMenuOpen(false);
    }
  }, [isMobile]);

  const isActiveRoute = path => {
    return (
      location.pathname === path || location.pathname.startsWith(path + '/')
    );
  };

  const NavItem = ({ item, mobile = false }) => {
    const isActive = isActiveRoute(item.path);

    return (
      <Link
        to={item.path}
        className={`
          flex items-center px-3 py-2 rounded-md text-sm font-medium transition-colors
          ${mobile ? 'w-full justify-start' : ''}
          ${
            isActive
              ? 'bg-blue-100 text-blue-700 border-r-2 border-blue-700'
              : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'
          }
        `}
      >
        {item.icon && (
          <span className={`${mobile ? 'mr-3' : 'mr-2'} flex-shrink-0`}>
            {item.icon}
          </span>
        )}
        <span className={mobile ? '' : 'hidden lg:block'}>{item.label}</span>
      </Link>
    );
  };

  // Mobile Navigation
  if (isMobile) {
    return (
      <>
        {/* Mobile Header */}
        <div className="bg-white shadow-sm border-b border-gray-200 px-4 py-3 flex items-center justify-between md:hidden">
          <div className="flex items-center">{logo}</div>

          <button
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            className="p-2 rounded-md text-gray-600 hover:text-gray-900 hover:bg-gray-100 focus:outline-none focus:ring-2 focus:ring-blue-500"
            aria-label="Toggle navigation menu"
          >
            {isMobileMenuOpen ? (
              <svg
                className="w-6 h-6"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M6 18L18 6M6 6l12 12"
                />
              </svg>
            ) : (
              <svg
                className="w-6 h-6"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M4 6h16M4 12h16M4 18h16"
                />
              </svg>
            )}
          </button>
        </div>

        {/* Mobile Menu Overlay */}
        {isMobileMenuOpen && (
          <div className="fixed inset-0 z-50 bg-black bg-opacity-50 md:hidden">
            <div className="fixed inset-y-0 left-0 w-64 bg-white shadow-xl">
              {/* Mobile Menu Header */}
              <div className="flex items-center justify-between p-4 border-b border-gray-200">
                {logo}
                <button
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="p-2 rounded-md text-gray-600 hover:text-gray-900 hover:bg-gray-100"
                >
                  <svg
                    className="w-5 h-5"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M6 18L18 6M6 6l12 12"
                    />
                  </svg>
                </button>
              </div>

              {/* Mobile Menu Items */}
              <nav className="flex-1 px-4 py-6 space-y-2 overflow-y-auto">
                {navigationItems.map((item, index) => (
                  <NavItem key={index} item={item} mobile={true} />
                ))}
              </nav>

              {/* Mobile User Menu */}
              {userMenu && (
                <div className="border-t border-gray-200 p-4">{userMenu}</div>
              )}
            </div>
          </div>
        )}
      </>
    );
  }

  // Desktop Navigation
  return (
    <div className={`bg-white shadow-sm border-r border-gray-200 ${className}`}>
      {/* Desktop Header */}
      <div className="p-6 border-b border-gray-200">{logo}</div>

      {/* Desktop Navigation Items */}
      <nav className="flex-1 px-4 py-6 space-y-2">
        {navigationItems.map((item, index) => (
          <NavItem key={index} item={item} />
        ))}
      </nav>

      {/* Desktop User Menu */}
      {userMenu && (
        <div className="border-t border-gray-200 p-4">{userMenu}</div>
      )}
    </div>
  );
};

/**
 * Responsive Breadcrumb Component
 * Adapts breadcrumb display for mobile devices
 */
export const ResponsiveBreadcrumb = ({ items = [], className = '' }) => {
  const isMobile = useIsMobile();

  if (!items || items.length === 0) return null;

  // On mobile, show only the last item with a back button
  if (isMobile && items.length > 1) {
    const currentItem = items[items.length - 1];
    const parentItem = items[items.length - 2];

    return (
      <div className={`flex items-center space-x-2 ${className}`}>
        <Link
          to={parentItem.path}
          className="flex items-center text-blue-600 hover:text-blue-800"
        >
          <svg
            className="w-5 h-5 mr-1"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M15 19l-7-7 7-7"
            />
          </svg>
          Back
        </Link>
        <span className="text-gray-500">/</span>
        <span className="text-gray-900 font-medium">{currentItem.label}</span>
      </div>
    );
  }

  // Desktop breadcrumb
  return (
    <nav className={`flex items-center space-x-2 text-sm ${className}`}>
      {items.map((item, index) => (
        <React.Fragment key={index}>
          {index > 0 && (
            <svg
              className="w-4 h-4 text-gray-400"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M9 5l7 7-7 7"
              />
            </svg>
          )}
          {index === items.length - 1 ? (
            <span className="text-gray-900 font-medium">{item.label}</span>
          ) : (
            <Link
              to={item.path}
              className="text-blue-600 hover:text-blue-800 hover:underline"
            >
              {item.label}
            </Link>
          )}
        </React.Fragment>
      ))}
    </nav>
  );
};

/**
 * Responsive Tab Navigation Component
 * Adapts tab display for mobile devices
 */
export const ResponsiveTabNavigation = ({
  tabs = [],
  activeTab,
  onTabChange,
  className = '',
}) => {
  const isMobile = useIsMobile();

  // Mobile dropdown style
  if (isMobile) {
    const activeTabItem = tabs.find(tab => tab.id === activeTab);

    return (
      <div className={`relative ${className}`}>
        <select
          value={activeTab}
          onChange={e => onTabChange(e.target.value)}
          className="w-full px-3 py-2 bg-white border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
        >
          {tabs.map(tab => (
            <option key={tab.id} value={tab.id}>
              {tab.label}
            </option>
          ))}
        </select>
      </div>
    );
  }

  // Desktop tab style
  return (
    <div className={`border-b border-gray-200 ${className}`}>
      <nav className="-mb-px flex space-x-8">
        {tabs.map(tab => (
          <button
            key={tab.id}
            onClick={() => onTabChange(tab.id)}
            className={`
              py-2 px-1 border-b-2 font-medium text-sm whitespace-nowrap
              ${
                activeTab === tab.id
                  ? 'border-blue-500 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }
            `}
          >
            {tab.label}
          </button>
        ))}
      </nav>
    </div>
  );
};

export default ResponsiveNavigation;
