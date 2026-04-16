import React from 'react';
import { useIsMobile, getResponsiveCardClasses } from '../../utils/responsive';

/**
 * Responsive Card Component
 * Adapts padding and layout based on screen size
 */
const ResponsiveCard = ({
  children,
  header = null,
  footer = null,
  title = '',
  subtitle = '',
  actions = null,
  padding = 'normal', // 'none', 'sm', 'normal', 'lg'
  className = '',
  onClick = null,
  ...props
}) => {
  const cardClasses = getResponsiveCardClasses();

  const isClickable = onClick !== null;

  return (
    <div
      className={`
        ${cardClasses.container}
        ${isClickable ? 'cursor-pointer hover:shadow-md transition-shadow' : ''}
        ${className}
      `}
      onClick={onClick}
      {...props}
    >
      {/* Header */}
      {(header || title || actions) && (
        <div className={cardClasses.header}>
          {header || (
            <div className="flex items-center justify-between">
              <div>
                {title && (
                  <h3 className="text-lg md:text-xl font-semibold text-gray-900">
                    {title}
                  </h3>
                )}
                {subtitle && (
                  <p className="text-sm text-gray-600 mt-1">{subtitle}</p>
                )}
              </div>
              {actions && (
                <div className="flex items-center space-x-2">{actions}</div>
              )}
            </div>
          )}
        </div>
      )}

      {/* Content */}
      <div className={padding === 'none' ? '' : cardClasses.content}>
        {children}
      </div>

      {/* Footer */}
      {footer && <div className={cardClasses.footer}>{footer}</div>}
    </div>
  );
};

/**
 * Responsive Stats Card Component
 * Displays statistics with mobile-optimized layout
 */
export const ResponsiveStatsCard = ({
  title,
  value,
  change = null,
  changeType = 'neutral', // 'positive', 'negative', 'neutral'
  icon = null,
  className = '',
}) => {
  const isMobile = useIsMobile();

  const getChangeColor = () => {
    switch (changeType) {
      case 'positive':
        return 'text-green-600';
      case 'negative':
        return 'text-red-600';
      default:
        return 'text-gray-600';
    }
  };

  const getChangeIcon = () => {
    if (changeType === 'positive') {
      return (
        <svg
          className="w-4 h-4"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M7 17l10-10M17 7v10"
          />
        </svg>
      );
    }
    if (changeType === 'negative') {
      return (
        <svg
          className="w-4 h-4"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M17 17l-10-10M7 7v10"
          />
        </svg>
      );
    }
    return null;
  };

  return (
    <ResponsiveCard className={className}>
      <div
        className={`flex ${isMobile ? 'flex-col space-y-3' : 'items-center justify-between'}`}
      >
        <div
          className={`flex ${isMobile ? 'items-center space-x-3' : 'flex-col'}`}
        >
          {icon && (
            <div className={`${isMobile ? 'flex-shrink-0' : 'mb-2'}`}>
              {icon}
            </div>
          )}
          <div>
            <p className="text-sm font-medium text-gray-600">{title}</p>
            <p
              className={`${isMobile ? 'text-xl' : 'text-2xl'} font-bold text-gray-900`}
            >
              {value}
            </p>
          </div>
        </div>

        {change && (
          <div className={`flex items-center space-x-1 ${getChangeColor()}`}>
            {getChangeIcon()}
            <span className="text-sm font-medium">{change}</span>
          </div>
        )}
      </div>
    </ResponsiveCard>
  );
};

/**
 * Responsive Action Card Component
 * Card with prominent action button
 */
export const ResponsiveActionCard = ({
  title,
  description,
  actionText,
  onAction,
  icon = null,
  variant = 'primary',
  loading = false,
  className = '',
}) => {
  const isMobile = useIsMobile();

  return (
    <ResponsiveCard className={className}>
      <div
        className={`${isMobile ? 'text-center' : 'flex items-center justify-between'}`}
      >
        <div className={`${isMobile ? 'mb-4' : 'flex-1'}`}>
          {icon && (
            <div
              className={`${isMobile ? 'mx-auto mb-3' : 'mb-2'} w-12 h-12 flex items-center justify-center`}
            >
              {icon}
            </div>
          )}
          <h3 className="text-lg font-semibold text-gray-900 mb-2">{title}</h3>
          <p className="text-gray-600">{description}</p>
        </div>

        <div className={`${isMobile ? '' : 'ml-6'}`}>
          <button
            onClick={onAction}
            disabled={loading}
            className={`
              ${isMobile ? 'w-full' : 'px-6 py-2'}
              bg-brand-yellow hover:bg-orange-500 text-white font-medium rounded-md
              focus:outline-none focus:ring-2 focus:ring-brand-yellow focus:ring-offset-2
              disabled:opacity-50 disabled:cursor-not-allowed
              transition-colors
            `}
          >
            {loading ? (
              <div className="flex items-center justify-center">
                <svg
                  className="animate-spin -ml-1 mr-2 h-4 w-4 text-white"
                  fill="none"
                  viewBox="0 0 24 24"
                >
                  <circle
                    className="opacity-25"
                    cx="12"
                    cy="12"
                    r="10"
                    stroke="currentColor"
                    strokeWidth="4"
                  />
                  <path
                    className="opacity-75"
                    fill="currentColor"
                    d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                  />
                </svg>
                Loading...
              </div>
            ) : (
              actionText
            )}
          </button>
        </div>
      </div>
    </ResponsiveCard>
  );
};

/**
 * Responsive Grid Container
 * Responsive grid layout for cards
 */
export const ResponsiveGrid = ({
  children,
  columns = { base: 1, md: 2, lg: 3 },
  gap = 'normal', // 'sm', 'normal', 'lg'
  className = '',
}) => {
  const getGapClasses = () => {
    const gapMap = {
      sm: 'gap-3 md:gap-4',
      normal: 'gap-4 md:gap-6',
      lg: 'gap-6 md:gap-8',
    };
    return gapMap[gap] || gapMap.normal;
  };

  const getColumnClasses = () => {
    if (typeof columns === 'number') {
      return `grid-cols-1 md:grid-cols-${Math.min(columns, 2)} lg:grid-cols-${columns}`;
    }

    const classes = [];
    if (columns.base) classes.push(`grid-cols-${columns.base}`);
    if (columns.sm) classes.push(`sm:grid-cols-${columns.sm}`);
    if (columns.md) classes.push(`md:grid-cols-${columns.md}`);
    if (columns.lg) classes.push(`lg:grid-cols-${columns.lg}`);
    if (columns.xl) classes.push(`xl:grid-cols-${columns.xl}`);

    return classes.join(' ');
  };

  return (
    <div
      className={`grid ${getColumnClasses()} ${getGapClasses()} ${className}`}
    >
      {children}
    </div>
  );
};

export default ResponsiveCard;
