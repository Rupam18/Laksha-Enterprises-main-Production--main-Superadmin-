import React from 'react';
import PropTypes from 'prop-types';

/**
 * Logo Component
 * Displays the application logo image with different sizes
 * No text - the logo image contains all necessary branding
 */
const Logo = ({ 
  src,
  alt = 'PoultryPro360 Logo',
  size = 'md', 
  className = '',
  imgClassName = ''
}) => {
  const sizeClasses = {
    xs: 'w-6 h-6',
    sm: 'w-8 h-8', 
    md: 'w-16 h-16',
    lg: 'w-20 h-20',
    xl: 'w-56 h-28',
    '2xl': 'w-20 h-20',
    '3xl': 'w-24 h-24',
  };

  const currentSize = sizeClasses[size] || sizeClasses.md;

  // Always show the fallback placeholder
  const fallbackElement = (
    <div className="w-full h-full bg-[#601e00] rounded-lg flex items-center justify-center text-white font-bold text-xs">
      PM
    </div>
  );

  if (!src) {
    // Show a fallback placeholder when no src is provided
    return (
      <div className={`flex items-center justify-center ${currentSize} ${className}`}>
        {fallbackElement}
      </div>
    );
  }

  return (
    <div className={`flex items-center justify-center ${currentSize} ${className}`}>
      <img 
        src={src} 
        alt={alt} 
        className={`w-full h-full object-contain ${imgClassName}`}
        key={src} // Force re-render when src changes (helps with cache issues)
        onError={(e) => {
          // Fallback to a placeholder when image fails to load
          e.target.style.display = 'none';
          e.target.nextSibling.style.display = 'flex';
        }}
      />
      {/* Fallback placeholder when image fails to load */}
      <div 
        className="w-full h-full bg-[#601e00] rounded-lg flex items-center justify-center text-white font-bold text-xs"
        style={{ display: 'none' }}
      >
        PM
      </div>
    </div>
  );
};

Logo.propTypes = {
  src: PropTypes.string,
  alt: PropTypes.string,
  size: PropTypes.oneOf(['xs', 'sm', 'md', 'lg', 'xl', '2xl', '3xl']),
  className: PropTypes.string,
  imgClassName: PropTypes.string,
};

export default Logo;
