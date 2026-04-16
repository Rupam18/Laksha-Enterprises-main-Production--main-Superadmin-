/**
 * Form Management Hook
 * Provides form state management, validation, and submission handling
 */

import { useState, useCallback, useRef } from 'react';
import useErrorHandler from './useErrorHandler';

/**
 * Custom hook for form management with validation and submission
 */
const useForm = (initialValues = {}, validationSchema = null, options = {}) => {
  const {
    onSubmit = null,
    validateOnChange = true,
    validateOnBlur = true,
    resetOnSubmit = false,
  } = options;

  const [values, setValues] = useState(initialValues);
  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitCount, setSubmitCount] = useState(0);

  const { handleAsyncError } = useErrorHandler();
  const formRef = useRef(null);

  // Validate single field
  const validateField = useCallback(
    async (name, value) => {
      if (!validationSchema) return null;

      try {
        await validationSchema.validateAt(name, { [name]: value });
        return null;
      } catch (error) {
        return error.message;
      }
    },
    [validationSchema]
  );

  // Validate all fields
  const validateForm = useCallback(
    async (formValues = values) => {
      if (!validationSchema) return {};

      try {
        await validationSchema.validate(formValues, { abortEarly: false });
        return {};
      } catch (error) {
        const validationErrors = {};
        error.inner.forEach(err => {
          validationErrors[err.path] = err.message;
        });
        return validationErrors;
      }
    },
    [validationSchema, values]
  );

  // Set field value
  const setFieldValue = useCallback(
    async (name, value) => {
      setValues(prev => ({ ...prev, [name]: value }));

      // Validate on change if enabled
      if (validateOnChange && touched[name]) {
        const fieldError = await validateField(name, value);
        setErrors(prev => ({
          ...prev,
          [name]: fieldError,
        }));
      }
    },
    [validateField, validateOnChange, touched]
  );

  // Set field error
  const setFieldError = useCallback((name, error) => {
    setErrors(prev => ({ ...prev, [name]: error }));
  }, []);

  // Set field touched
  const setFieldTouched = useCallback(
    async (name, isTouched = true) => {
      setTouched(prev => ({ ...prev, [name]: isTouched }));

      // Validate on blur if enabled
      if (validateOnBlur && isTouched) {
        const fieldError = await validateField(name, values[name]);
        setErrors(prev => ({
          ...prev,
          [name]: fieldError,
        }));
      }
    },
    [validateField, validateOnBlur, values]
  );

  // Handle input change
  const handleChange = useCallback(
    event => {
      const { name, value, type, checked } = event.target;
      const fieldValue = type === 'checkbox' ? checked : value;
      setFieldValue(name, fieldValue);
    },
    [setFieldValue]
  );

  // Handle input blur
  const handleBlur = useCallback(
    event => {
      const { name } = event.target;
      setFieldTouched(name, true);
    },
    [setFieldTouched]
  );

  // Reset form
  const resetForm = useCallback(
    (newValues = initialValues) => {
      setValues(newValues);
      setErrors({});
      setTouched({});
      setIsSubmitting(false);
      setSubmitCount(0);
    },
    [initialValues]
  );

  // Submit form
  const handleSubmit = useCallback(
    async event => {
      if (event) {
        event.preventDefault();
      }

      setIsSubmitting(true);
      setSubmitCount(prev => prev + 1);

      try {
        // Validate form
        const formErrors = await validateForm();

        if (Object.keys(formErrors).length > 0) {
          setErrors(formErrors);
          setTouched(
            Object.keys(values).reduce((acc, key) => {
              acc[key] = true;
              return acc;
            }, {})
          );
          return;
        }

        // Clear errors
        setErrors({});

        // Submit form
        if (onSubmit) {
          await handleAsyncError(() => onSubmit(values), 'Form Submission', {
            onSuccess: () => {
              if (resetOnSubmit) {
                resetForm();
              }
            },
          });
        }
      } catch (error) {
        // Error is handled by handleAsyncError
      } finally {
        setIsSubmitting(false);
      }
    },
    [values, validateForm, onSubmit, resetOnSubmit, resetForm, handleAsyncError]
  );

  // Get field props for input components
  const getFieldProps = useCallback(
    name => {
      return {
        name,
        value: values[name] || '',
        onChange: handleChange,
        onBlur: handleBlur,
        error: touched[name] && errors[name],
      };
    },
    [values, handleChange, handleBlur, touched, errors]
  );

  // Get field meta information
  const getFieldMeta = useCallback(
    name => {
      return {
        value: values[name],
        error: errors[name],
        touched: touched[name],
        initialValue: initialValues[name],
      };
    },
    [values, errors, touched, initialValues]
  );

  // Check if form is valid
  const isValid = Object.keys(errors).length === 0;

  // Check if form is dirty (has changes)
  const isDirty = JSON.stringify(values) !== JSON.stringify(initialValues);

  // Set multiple values at once
  const setMultipleValues = useCallback(newValues => {
    if (typeof newValues === 'function') {
      setValues(prev => newValues(prev));
    } else {
      setValues(newValues);
    }
  }, []);

  // Set multiple errors at once
  const setMultipleErrors = useCallback(newErrors => {
    if (typeof newErrors === 'function') {
      setErrors(prev => newErrors(prev));
    } else {
      setErrors(newErrors);
    }
  }, []);

  // Validate and get field error
  const getFieldError = useCallback(
    name => {
      return touched[name] ? errors[name] : undefined;
    },
    [touched, errors]
  );

  // Check if field has error
  const hasFieldError = useCallback(
    name => {
      return Boolean(touched[name] && errors[name]);
    },
    [touched, errors]
  );

  // Submit form programmatically
  const submitForm = useCallback(() => {
    if (formRef.current) {
      formRef.current.dispatchEvent(
        new Event('submit', { cancelable: true, bubbles: true })
      );
    } else {
      handleSubmit();
    }
  }, [handleSubmit]);

  return {
    // Form state
    values,
    errors,
    touched,
    isSubmitting,
    submitCount,
    isValid,
    isDirty,

    // Form actions
    setFieldValue,
    setFieldError,
    setFieldTouched,
    setValues: setMultipleValues,
    setErrors: setMultipleErrors,
    resetForm,
    handleSubmit,
    submitForm,

    // Field helpers
    getFieldProps,
    getFieldMeta,
    getFieldError,
    hasFieldError,

    // Expose validators
    validateForm,

    // Event handlers
    handleChange,
    handleBlur,

    // Form ref
    formRef,
  };
};

export default useForm;
