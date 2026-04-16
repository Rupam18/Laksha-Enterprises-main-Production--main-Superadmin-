import React from 'react';
import PropTypes from 'prop-types';
import { Card } from '../common';

const SummaryCard = ({
  title,
  value,
  change,
  changeType = 'neutral',
  cardColor,
  icon,
  loading = false,
  onClick,
  className = '',
}) => {
  const changeColorClasses = {
    positive: 'text-green-700 bg-green-100',
    negative: 'text-red-700 bg-red-100',
    neutral: 'text-[#601e00] bg-[#fff7e0]',
  };

  const changeIconClasses = {
    positive: 'text-green-500',
    negative: 'text-red-500',
    neutral: 'text-gray-500',
  };

  const cardColorClasses = {
    profit: {
      background: 'bg-green-50 border-green-200',
      text: 'text-green-800',
      icon: 'bg-green-100 text-green-600',
      title: 'text-green-700',
    },
    loss: {
      background: 'bg-red-50 border-red-200',
      text: 'text-red-800',
      icon: 'bg-red-100 text-red-600',
      title: 'text-red-700',
    },
    default: {
      background: 'bg-white border-gray-200',
      text: 'text-[#601e00]',
      icon: 'bg-[#fdbd0a] text-[#601e00]',
      title: 'text-[#601e00]',
    },
  };

  const currentCardColors = cardColorClasses[cardColor] || cardColorClasses.default;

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
            d="M7 17l9.2-9.2M17 17V7H7"
          />
        </svg>
      );
    } else if (changeType === 'negative') {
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
            d="M17 7l-9.2 9.2M7 7v10h10"
          />
        </svg>
      );
    }
    return null;
  };

  if (loading) {
    return (
      <Card className={`${className}`} padding="md">
        <div className="animate-pulse">
          <div className="flex items-center justify-between">
            <div className="flex-1">
              <div className="h-4 bg-gray-200 rounded w-3/4 mb-2"></div>
              <div className="h-8 bg-gray-200 rounded w-1/2 mb-2"></div>
              <div className="h-3 bg-gray-200 rounded w-1/3"></div>
            </div>
            <div className="w-12 h-12 bg-gray-200 rounded-lg"></div>
          </div>
        </div>
      </Card>
    );
  }

  return (
    <Card
      className={`${className} ${currentCardColors.background} border ${onClick ? 'cursor-pointer hover:shadow-lg transition-shadow duration-200' : ''}`}
      padding="md"
      onClick={onClick}
      role={onClick ? 'button' : undefined}
      tabIndex={onClick ? 0 : undefined}
      onKeyDown={onClick ? (e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onClick(); } }) : undefined}
    >
      <div className="flex items-center justify-between">
        <div className="flex-1">
          <p className={`text-sm font-medium ${currentCardColors.title} mb-1`}>{title}</p>
          <p className={`text-3xl font-bold ${currentCardColors.text} mb-2`}>{value}</p>

          {change && (
            <div className="flex items-center">
              <span
                className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${changeColorClasses[changeType]}`}
              >
                <span className={`mr-1 ${changeIconClasses[changeType]}`}>
                  {getChangeIcon()}
                </span>
                {change}
              </span>
            </div>
          )}
        </div>

        {icon && (
          <div className="flex-shrink-0">
            <div className={`w-12 h-12 ${currentCardColors.icon} rounded-lg flex items-center justify-center`}>
              {icon}
            </div>
          </div>
        )}
      </div>
    </Card>
  );
};

SummaryCard.propTypes = {
  title: PropTypes.string.isRequired,
  value: PropTypes.oneOfType([PropTypes.string, PropTypes.number]).isRequired,
  change: PropTypes.string,
  changeType: PropTypes.oneOf(['positive', 'negative', 'neutral']),
  cardColor: PropTypes.oneOf(['profit', 'loss']),
  icon: PropTypes.node,
  loading: PropTypes.bool,
  onClick: PropTypes.func,
  className: PropTypes.string,
};

export default SummaryCard;
