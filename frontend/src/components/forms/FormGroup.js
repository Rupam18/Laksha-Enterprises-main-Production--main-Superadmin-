import React from 'react';
import PropTypes from 'prop-types';

const FormGroup = ({
  children,
  label,
  error,
  required = false,
  helpText,
  className = '',
  labelClassName = '',
  layout = 'vertical',
  id,
  ...props
}) => {
  const groupId = id || `form-group-${Math.random().toString(36).substr(2, 9)}`;

  const layoutClasses = {
    vertical: 'space-y-1',
    horizontal: 'sm:grid sm:grid-cols-3 sm:gap-4 sm:items-start',
    inline: 'flex items-center space-x-3',
  };

  const labelClasses = {
    vertical: 'block text-sm font-medium text-gray-700',
    horizontal: 'block text-sm font-medium text-gray-700 sm:mt-px sm:pt-2',
    inline: 'text-sm font-medium text-gray-700',
  };

  const contentClasses = {
    vertical: '',
    horizontal: 'mt-1 sm:mt-0 sm:col-span-2',
    inline: 'flex-1',
  };

  return (
    <div className={`${layoutClasses[layout]} ${className}`} {...props}>
      {label && (
        <label
          htmlFor={groupId}
          className={`${labelClasses[layout]} ${labelClassName}`}
        >
          {label}
          {required && <span className="text-red-500 ml-1">*</span>}
        </label>
      )}

      <div className={contentClasses[layout]}>
        <div className="relative">
          {(() => {
            const childEl = Array.isArray(children) ? children[0] : children;
            if (React.isValidElement(childEl)) {
              return React.cloneElement(childEl, {
                id: childEl.props.id || groupId,
                error: error,
                ...childEl.props,
              });
            }
            // Fallback: render whatever children is (could be text, null, array, etc.)
            return children || null;
          })()}
        </div>

        {error && (
          <p className="mt-1 text-sm text-red-600" id={`${groupId}-error`}>
            {error}
          </p>
        )}

        {helpText && !error && (
          <p className="mt-1 text-sm text-gray-500" id={`${groupId}-help`}>
            {helpText}
          </p>
        )}
      </div>
    </div>
  );
};

FormGroup.propTypes = {
  children: PropTypes.element.isRequired,
  label: PropTypes.string,
  error: PropTypes.string,
  required: PropTypes.bool,
  helpText: PropTypes.string,
  className: PropTypes.string,
  labelClassName: PropTypes.string,
  layout: PropTypes.oneOf(['vertical', 'horizontal', 'inline']),
  id: PropTypes.string,
};

// Specialized FormGroup variants
export const FormSection = ({
  title,
  description,
  children,
  className = '',
}) => (
  <div className={`space-y-6 ${className}`}>
    {(title || description) && (
      <div className="border-b border-gray-200 pb-4">
        {title && (
          <h3 className="text-lg font-medium leading-6 text-gray-900">
            {title}
          </h3>
        )}
        {description && (
          <p className="mt-1 text-sm text-gray-500">{description}</p>
        )}
      </div>
    )}
    <div className="space-y-4">{children}</div>
  </div>
);

FormSection.propTypes = {
  title: PropTypes.string,
  description: PropTypes.string,
  children: PropTypes.node.isRequired,
  className: PropTypes.string,
};

export const FormRow = ({ children, className = '' }) => (
  <div
    className={`grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 ${className}`}
  >
    {children}
  </div>
);

FormRow.propTypes = {
  children: PropTypes.node.isRequired,
  className: PropTypes.string,
};

export const FormActions = ({
  children,
  align = 'right',
  className = '',
  sticky = false,
}) => {
  const alignClasses = {
    left: 'justify-start',
    center: 'justify-center',
    right: 'justify-end',
    between: 'justify-between',
  };

  const baseClasses = `flex items-center space-x-3 ${alignClasses[align]}`;
  const stickyClasses = sticky
    ? 'sticky bottom-0 bg-white border-t border-gray-200 px-4 py-3 sm:px-6'
    : 'pt-4';

  return (
    <div className={`${baseClasses} ${stickyClasses} ${className}`}>
      {children}
    </div>
  );
};

FormActions.propTypes = {
  children: PropTypes.node.isRequired,
  align: PropTypes.oneOf(['left', 'center', 'right', 'between']),
  className: PropTypes.string,
  sticky: PropTypes.bool,
};

export default FormGroup;
