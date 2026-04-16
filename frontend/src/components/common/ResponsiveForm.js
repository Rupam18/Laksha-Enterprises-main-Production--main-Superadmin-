import React from 'react';
import {
  useIsMobile,
  getResponsiveFormClasses,
  getTouchFriendlySize,
} from '../../utils/responsive';
import { Button, Input, Select } from './';

/**
 * Responsive Form Component
 * Automatically adapts form layout and input sizes for mobile devices
 */
const ResponsiveForm = ({
  children,
  onSubmit,
  className = '',
  layout = 'vertical', // 'vertical', 'horizontal', 'grid'
  ...props
}) => {
  const formClasses = getResponsiveFormClasses();

  const getLayoutClasses = () => {
    switch (layout) {
      case 'horizontal':
        return 'space-y-4 md:space-y-0 md:space-x-6 md:flex md:items-end';
      case 'grid':
        return formClasses.grid;
      default:
        return formClasses.container;
    }
  };

  return (
    <form
      onSubmit={onSubmit}
      className={`${getLayoutClasses()} ${className}`}
      {...props}
    >
      {children}
    </form>
  );
};

/**
 * Responsive Form Group Component
 * Handles form field layout and spacing
 */
export const ResponsiveFormGroup = ({
  label,
  children,
  error,
  required = false,
  fullWidth = false,
  className = '',
}) => {
  const formClasses = getResponsiveFormClasses();

  return (
    <div className={`${fullWidth ? formClasses.fullWidth : ''} ${className}`}>
      {label && (
        <label className="block text-sm font-medium text-gray-700 mb-1 md:mb-2">
          {label}
          {required && <span className="text-red-500 ml-1">*</span>}
        </label>
      )}
      {children}
      {error && <p className="mt-1 text-sm text-red-600">{error}</p>}
    </div>
  );
};

/**
 * Responsive Input Component
 * Touch-friendly input with mobile optimizations
 */
export const ResponsiveInput = ({
  type = 'text',
  size = 'md',
  className = '',
  ...props
}) => {
  const isMobile = useIsMobile();
  const formClasses = getResponsiveFormClasses();
  const touchFriendlySize = getTouchFriendlySize(isMobile, size);

  return (
    <Input
      type={type}
      size={touchFriendlySize}
      className={`${formClasses.input} ${className}`}
      {...props}
    />
  );
};

/**
 * Responsive Select Component
 * Touch-friendly select with mobile optimizations
 */
export const ResponsiveSelect = ({ size = 'md', className = '', ...props }) => {
  const isMobile = useIsMobile();
  const formClasses = getResponsiveFormClasses();
  const touchFriendlySize = getTouchFriendlySize(isMobile, size);

  return (
    <Select
      size={touchFriendlySize}
      className={`${formClasses.input} ${className}`}
      {...props}
    />
  );
};

/**
 * Responsive Button Group Component
 * Handles button layout for mobile and desktop
 */
export const ResponsiveButtonGroup = ({
  children,
  alignment = 'right', // 'left', 'center', 'right', 'stretch'
  className = '',
}) => {
  const isMobile = useIsMobile();

  const getAlignmentClasses = () => {
    if (isMobile) {
      return 'flex flex-col space-y-3';
    }

    switch (alignment) {
      case 'left':
        return 'flex space-x-3 justify-start';
      case 'center':
        return 'flex space-x-3 justify-center';
      case 'stretch':
        return 'flex space-x-3';
      default:
        return 'flex space-x-3 justify-end';
    }
  };

  return (
    <div className={`${getAlignmentClasses()} ${className}`}>
      {React.Children.map(children, child => {
        if (React.isValidElement(child) && child.type === Button) {
          return React.cloneElement(child, {
            className: `${child.props.className || ''} ${isMobile ? 'w-full' : ''}`,
          });
        }
        return child;
      })}
    </div>
  );
};

/**
 * Responsive Search Form Component
 * Pre-configured search form with mobile optimizations
 */
export const ResponsiveSearchForm = ({
  onSearch,
  placeholder = 'Search...',
  loading = false,
  className = '',
}) => {
  const [searchTerm, setSearchTerm] = React.useState('');
  const isMobile = useIsMobile();

  const handleSubmit = e => {
    e.preventDefault();
    onSearch(searchTerm);
  };

  return (
    <ResponsiveForm
      onSubmit={handleSubmit}
      layout="horizontal"
      className={`${className}`}
    >
      <div className="flex-1">
        <ResponsiveInput
          type="search"
          value={searchTerm}
          onChange={e => setSearchTerm(e.target.value)}
          placeholder={placeholder}
          className="w-full"
        />
      </div>
      <Button
        type="submit"
        variant="primary"
        loading={loading}
        className={isMobile ? 'w-full mt-3' : ''}
      >
        Search
      </Button>
    </ResponsiveForm>
  );
};

/**
 * Responsive Filter Form Component
 * Pre-configured filter form with collapsible mobile layout
 */
export const ResponsiveFilterForm = ({
  children,
  onApply,
  onReset,
  loading = false,
  className = '',
}) => {
  const [isExpanded, setIsExpanded] = React.useState(false);
  const isMobile = useIsMobile();

  if (isMobile) {
    return (
      <div
        className={`bg-white border border-gray-200 rounded-lg ${className}`}
      >
        <button
          type="button"
          onClick={() => setIsExpanded(!isExpanded)}
          className="w-full px-4 py-3 flex items-center justify-between text-left text-sm font-medium text-gray-700 hover:bg-gray-50"
        >
          <span>Filters</span>
          <svg
            className={`w-5 h-5 transform transition-transform ${isExpanded ? 'rotate-180' : ''}`}
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M19 9l-7 7-7-7"
            />
          </svg>
        </button>

        {isExpanded && (
          <div className="px-4 pb-4 border-t border-gray-200">
            <ResponsiveForm layout="vertical" className="mt-4">
              {children}
              <ResponsiveButtonGroup alignment="stretch" className="mt-4">
                <Button
                  variant="secondary"
                  onClick={onReset}
                  disabled={loading}
                >
                  Reset
                </Button>
                <Button variant="primary" onClick={onApply} loading={loading}>
                  Apply
                </Button>
              </ResponsiveButtonGroup>
            </ResponsiveForm>
          </div>
        )}
      </div>
    );
  }

  return (
    <div
      className={`bg-white border border-gray-200 rounded-lg p-6 ${className}`}
    >
      <ResponsiveForm layout="grid">
        {children}
        <ResponsiveButtonGroup alignment="right" className="col-span-full mt-4">
          <Button variant="secondary" onClick={onReset} disabled={loading}>
            Reset
          </Button>
          <Button variant="primary" onClick={onApply} loading={loading}>
            Apply
          </Button>
        </ResponsiveButtonGroup>
      </ResponsiveForm>
    </div>
  );
};

export default ResponsiveForm;
