import React, { useState, useCallback, useEffect } from 'react';
import PropTypes from 'prop-types';

const Form = ({
  children,
  onSubmit,
  validationSchema,
  initialValues = {},
  className = '',
  layout = 'vertical',
  onValuesChange,
  ...props
}) => {
  const [values, setValues] = useState(initialValues);
  // Keep internal values in sync if initialValues prop changes
  useEffect(() => {
    setValues(initialValues || {});
  }, [initialValues]);

  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Validate single field
  const validateField = useCallback(
    (name, value) => {
      if (!validationSchema || !validationSchema[name]) return null;

      const fieldSchema = validationSchema[name];
      const fieldErrors = [];

      // Required validation (short-circuit to avoid calling toString on null)
      if (fieldSchema.required && (value === undefined || value === null || String(value).trim() === '')) {
        fieldErrors.push(fieldSchema.requiredMessage || `${name} is required`);
        // If required fails, return immediately to avoid further validations on empty value
        return fieldErrors[0];
      }

      // Skip other validations if field is empty and not required
      if ((value === undefined || value === null || String(value) === '') && !fieldSchema.required) return null;

      // Min length validation
      if (fieldSchema.minLength && String(value).length < fieldSchema.minLength) {
        fieldErrors.push(
          fieldSchema.minLengthMessage ||
            `${name} must be at least ${fieldSchema.minLength} characters`
        );
      }

      // Max length validation
      if (fieldSchema.maxLength && String(value).length > fieldSchema.maxLength) {
        fieldErrors.push(
          fieldSchema.maxLengthMessage ||
            `${name} must be no more than ${fieldSchema.maxLength} characters`
        );
      }

      // Pattern validation
      if (fieldSchema.pattern && !fieldSchema.pattern.test(String(value))) {
        fieldErrors.push(
          fieldSchema.patternMessage || `${name} format is invalid`
        );
      }

      // Email validation
      if (fieldSchema.type === 'email') {
        const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailPattern.test(String(value))) {
          fieldErrors.push(
            fieldSchema.emailMessage || 'Please enter a valid email address'
          );
        }
      }

      // Number validation
      if (fieldSchema.type === 'number') {
        const numValue = parseFloat(value);
        if (isNaN(numValue)) {
          fieldErrors.push(
            fieldSchema.numberMessage || `${name} must be a valid number`
          );
        } else {
          if (fieldSchema.min !== undefined && numValue < fieldSchema.min) {
            fieldErrors.push(
              fieldSchema.minMessage ||
                `${name} must be at least ${fieldSchema.min}`
            );
          }
          if (fieldSchema.max !== undefined && numValue > fieldSchema.max) {
            fieldErrors.push(
              fieldSchema.maxMessage ||
                `${name} must be no more than ${fieldSchema.max}`
            );
          }
        }
      }

      // Custom validation
      if (fieldSchema.validate && typeof fieldSchema.validate === 'function') {
        const customError = fieldSchema.validate(value, values);
        if (customError) {
          fieldErrors.push(customError);
        }
      }

      return fieldErrors.length > 0 ? fieldErrors[0] : null;
    },
    [validationSchema, values]
  );

  // Validate all fields
  const validateForm = useCallback(() => {
    const newErrors = {};
    let isValid = true;

    Object.keys(validationSchema || {}).forEach(fieldName => {
      const error = validateField(fieldName, values[fieldName]);
      if (error) {
        newErrors[fieldName] = error;
        isValid = false;
      }
    });

    setErrors(newErrors);
    return isValid;
  }, [validationSchema, values, validateField]);

  // Handle field change
  const handleChange = useCallback(
    (name, value) => {
      setValues(prev => {
        const next = { ...prev, [name]: value };
        // Notify parent of values change
        if (typeof onValuesChange === 'function') {
          onValuesChange(next);
        }
        return next;
      });

      // Clear error when user starts typing
      if (errors[name]) {
        setErrors(prev => ({ ...prev, [name]: null }));
      }
    },
    [errors, onValuesChange]
  );

  // Handle field blur
  const handleBlur = useCallback(
    name => {
      setTouched(prev => ({ ...prev, [name]: true }));

      // Validate field on blur
      const error = validateField(name, values[name]);
      setErrors(prev => ({ ...prev, [name]: error }));
    },
    [validateField, values]
  );

  // Handle form submission
  const handleSubmit = async event => {
    event.preventDefault();

    if (isSubmitting) return;

    setIsSubmitting(true);

    // Mark all fields as touched
    const allTouched = {};
    Object.keys(validationSchema || {}).forEach(key => {
      allTouched[key] = true;
    });
    setTouched(allTouched);

    // Validate form
    const isValid = validateForm();

    if (isValid && onSubmit) {
      try {
        await onSubmit(values);
      } catch (error) {
        // Handle submission errors
        if (error.fieldErrors) {
          setErrors(error.fieldErrors);
        }
      }
    }

    setIsSubmitting(false);
  };

  // Get field props for form controls
  const getFieldProps = useCallback(
    name => ({
      name,
      value: values[name] || '',
      error: touched[name] ? errors[name] : null,
      onChange: (valueOrEvent) => {
        // Handle both direct values and event objects
        const value = typeof valueOrEvent === 'object' && valueOrEvent?.target 
          ? valueOrEvent.target.value 
          : valueOrEvent;
        handleChange(name, value);
      },
      onBlur: () => handleBlur(name),
    }),
    [values, errors, touched, handleChange, handleBlur]
  );

  // Deeply clone children and inject form props
  const enhanceTree = node => {
    if (!React.isValidElement(node)) return node;

    // Prepare props to inject if the element represents a field
    const injectedProps = node.props.name
      ? { ...getFieldProps(node.props.name) }
      : {};

    const nestedChildren = node.props.children;
    if (!nestedChildren) {
      return React.cloneElement(node, {
        ...injectedProps,
        ...node.props, // original props can override injected if necessary
      });
    }

    // If a nested child is a function (rare), evaluate it too
    let evaluatedNested = nestedChildren;
    if (typeof nestedChildren === 'function') {
      const api = {
        values,
        setFieldValue: (name, value) => handleChange(name, value),
        errors,
        touched,
      };
      evaluatedNested = nestedChildren(api);
    }

    const enhancedChildren = React.Children.map(evaluatedNested, child => enhanceTree(child));

    return React.cloneElement(node, {
      ...injectedProps,
      ...node.props,
      children: enhancedChildren,
    });
  };

  // Support render-prop children at the top level
  let renderedChildren = children;
  if (typeof children === 'function') {
    const api = {
      values,
      setFieldValue: (name, value) => handleChange(name, value),
      errors,
      touched,
    };
    renderedChildren = children(api);
  }

  const enhancedChildren = React.Children.map(renderedChildren, child => enhanceTree(child));

  const layoutClasses = {
    vertical: 'space-y-4',
    horizontal: 'space-y-6',
    inline: 'flex flex-wrap gap-4',
  };

  return (
    <form
      className={`${layoutClasses[layout]} ${className}`}
      onSubmit={handleSubmit}
      noValidate
      {...props}
    >
      {enhancedChildren}
    </form>
  );
};

Form.propTypes = {
  children: PropTypes.node.isRequired,
  onSubmit: PropTypes.func.isRequired,
  validationSchema: PropTypes.object,
  initialValues: PropTypes.object,
  className: PropTypes.string,
  layout: PropTypes.oneOf(['vertical', 'horizontal', 'inline']),
};

// Form validation helpers
export const createValidationSchema = fields => {
  return fields.reduce((schema, field) => {
    schema[field.name] = field;
    return schema;
  }, {});
};

export const validators = {
  required: (message = 'This field is required') => ({
    required: true,
    requiredMessage: message,
  }),

  email: (message = 'Please enter a valid email address') => ({
    type: 'email',
    emailMessage: message,
  }),

  minLength: (length, message) => ({
    minLength: length,
    minLengthMessage: message || `Must be at least ${length} characters`,
  }),

  maxLength: (length, message) => ({
    maxLength: length,
    maxLengthMessage: message || `Must be no more than ${length} characters`,
  }),

  pattern: (regex, message) => ({
    pattern: regex,
    patternMessage: message || 'Invalid format',
  }),

  number: (message = 'Must be a valid number') => ({
    type: 'number',
    numberMessage: message,
  }),

  min: (value, message) => ({
    min: value,
    minMessage: message || `Must be at least ${value}`,
  }),

  max: (value, message) => ({
    max: value,
    maxMessage: message || `Must be no more than ${value}`,
  }),

  custom: validateFn => ({
    validate: validateFn,
  }),
};

// Combine multiple validators
export const combineValidators = (...validatorObjects) => {
  return validatorObjects.reduce(
    (combined, validator) => ({
      ...combined,
      ...validator,
    }),
    {}
  );
};

export default Form;
