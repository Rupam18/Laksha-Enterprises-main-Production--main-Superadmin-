import React from 'react';
import PropTypes from 'prop-types';
import Container from './Container';

const Layout = ({
  children,
  header,
  sidebar,
  footer,
  className = '',
  containerSize = 'default',
  sidebarWidth = 'md',
}) => {
  const sidebarWidthClasses = {
    sm: 'w-48',
    md: 'w-64',
    lg: 'w-80',
  };

  return (
    <div className={`min-h-screen bg-gray-50 ${className}`}>
      {/* Header */}
      {header && (
        <header className="bg-white shadow-sm border-b border-gray-200 sticky top-0 z-40">
          <Container size={containerSize}>{header}</Container>
        </header>
      )}

      <div className="flex">
        {/* Sidebar */}
        {sidebar && (
          <aside
            className={`${sidebarWidthClasses[sidebarWidth]} flex-shrink-0 bg-white border-r border-gray-200 sticky top-0 h-screen overflow-y-auto`}
          >
            {sidebar}
          </aside>
        )}

        {/* Main Content */}
        <main className="flex-1 min-w-0">
          <Container size={containerSize} className="py-6">
            {children}
          </Container>
        </main>
      </div>

      {/* Footer */}
      {footer && (
        <footer className="bg-white border-t border-gray-200 mt-auto">
          <Container size={containerSize}>{footer}</Container>
        </footer>
      )}
    </div>
  );
};

Layout.propTypes = {
  children: PropTypes.node.isRequired,
  header: PropTypes.node,
  sidebar: PropTypes.node,
  footer: PropTypes.node,
  className: PropTypes.string,
  containerSize: PropTypes.oneOf(['sm', 'md', 'lg', 'xl', 'default', 'full']),
  sidebarWidth: PropTypes.oneOf(['sm', 'md', 'lg']),
};

// Specialized Layout Components
export const DashboardLayout = ({ children, ...props }) => (
  <Layout containerSize="full" className="bg-gray-100" {...props}>
    {children}
  </Layout>
);

export const AuthLayout = ({ children, className = '' }) => (
  <div
    className={`min-h-screen flex items-center justify-center bg-gray-50 py-12 px-4 sm:px-6 lg:px-8 ${className}`}
  >
    <div className="max-w-md w-full space-y-8">{children}</div>
  </div>
);

export const ErrorLayout = ({ children, className = '' }) => (
  <div
    className={`min-h-screen flex items-center justify-center bg-gray-50 py-12 px-4 sm:px-6 lg:px-8 ${className}`}
  >
    <div className="max-w-lg w-full">{children}</div>
  </div>
);

DashboardLayout.propTypes = {
  children: PropTypes.node.isRequired,
};

AuthLayout.propTypes = {
  children: PropTypes.node.isRequired,
  className: PropTypes.string,
};

ErrorLayout.propTypes = {
  children: PropTypes.node.isRequired,
  className: PropTypes.string,
};

export default Layout;
