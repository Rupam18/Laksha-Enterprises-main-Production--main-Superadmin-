import React from 'react';
import PropTypes from 'prop-types';

const Container = ({
  children,
  size = 'default',
  className = '',
  padding = true,
  center = false,
  ...props
}) => {
  const sizeClasses = {
    sm: 'max-w-2xl',
    md: 'max-w-4xl',
    lg: 'max-w-6xl',
    xl: 'max-w-7xl',
    default: 'max-w-7xl',
    full: 'max-w-full',
  };

  const paddingClasses = padding ? 'px-4 sm:px-6 lg:px-8' : '';
  const centerClasses = center ? 'mx-auto' : '';

  const classes = `${sizeClasses[size]} ${paddingClasses} ${centerClasses} ${className}`;

  return (
    <div className={classes} {...props}>
      {children}
    </div>
  );
};

Container.propTypes = {
  children: PropTypes.node.isRequired,
  size: PropTypes.oneOf(['sm', 'md', 'lg', 'xl', 'default', 'full']),
  className: PropTypes.string,
  padding: PropTypes.bool,
  center: PropTypes.bool,
};

export default Container;
