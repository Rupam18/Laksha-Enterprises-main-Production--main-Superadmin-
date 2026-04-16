/**
 * useForm Hook Tests
 */

import { renderHook, act } from '@testing-library/react';
import * as yup from 'yup';
import { ToastProvider } from '../../contexts/ToastContext';
import useForm from '../useForm';

// Mock the contexts
const wrapper = ({ children }) => <ToastProvider>{children}</ToastProvider>;

// Validation schema for testing
const validationSchema = yup.object({
  name: yup
    .string()
    .required('Name is required')
    .min(2, 'Name must be at least 2 characters'),
  email: yup.string().email('Invalid email').required('Email is required'),
  age: yup
    .number()
    .positive('Age must be positive')
    .integer('Age must be an integer'),
});

describe('useForm', () => {
  const initialValues = {
    name: '',
    email: '',
    age: '',
  };

  it('initializes with correct default state', () => {
    const { result } = renderHook(() => useForm({ initialValues }), {
      wrapper,
    });

    expect(result.current.values).toEqual(initialValues);
    expect(result.current.errors).toEqual({});
    expect(result.current.touched).toEqual({});
    expect(result.current.isSubmitting).toBe(false);
    expect(result.current.submitCount).toBe(0);
    expect(result.current.isValid).toBe(true);
    expect(result.current.isDirty).toBe(false);
  });

  it('sets field values correctly', async () => {
    const { result } = renderHook(() => useForm({ initialValues }), {
      wrapper,
    });

    await act(async () => {
      await result.current.setFieldValue('name', 'John Doe');
    });

    expect(result.current.values.name).toBe('John Doe');
    expect(result.current.isDirty).toBe(true);
  });

  it('handles input changes correctly', async () => {
    const { result } = renderHook(() => useForm({ initialValues }), {
      wrapper,
    });

    const mockEvent = {
      target: {
        name: 'email',
        value: 'john@example.com',
        type: 'text',
      },
    };

    act(() => {
      result.current.handleChange(mockEvent);
    });

    expect(result.current.values.email).toBe('john@example.com');
  });

  it('handles checkbox changes correctly', async () => {
    const initialValuesWithCheckbox = {
      ...initialValues,
      subscribe: false,
    };

    const { result } = renderHook(
      () => useForm({ initialValues: initialValuesWithCheckbox }),
      { wrapper }
    );

    const mockEvent = {
      target: {
        name: 'subscribe',
        checked: true,
        type: 'checkbox',
      },
    };

    act(() => {
      result.current.handleChange(mockEvent);
    });

    expect(result.current.values.subscribe).toBe(true);
  });

  it('validates fields on blur when enabled', async () => {
    const { result } = renderHook(
      () =>
        useForm({
          initialValues,
          validationSchema,
          validateOnBlur: true,
        }),
      { wrapper }
    );

    const mockEvent = {
      target: {
        name: 'name',
      },
    };

    await act(async () => {
      await result.current.handleBlur(mockEvent);
    });

    expect(result.current.touched.name).toBe(true);
    expect(result.current.errors.name).toBe('Name is required');
  });

  it('validates fields on change when enabled and touched', async () => {
    const { result } = renderHook(
      () =>
        useForm({
          initialValues,
          validationSchema,
          validateOnChange: true,
        }),
      { wrapper }
    );

    // First touch the field
    await act(async () => {
      await result.current.setFieldTouched('name', true);
    });

    // Then change the value
    await act(async () => {
      await result.current.setFieldValue('name', 'J');
    });

    expect(result.current.errors.name).toBe(
      'Name must be at least 2 characters'
    );
  });

  it('validates entire form correctly', async () => {
    const { result } = renderHook(
      () =>
        useForm({
          initialValues,
          validationSchema,
        }),
      { wrapper }
    );

    // Set invalid values
    await act(async () => {
      await result.current.setFieldValue('name', '');
      await result.current.setFieldValue('email', 'invalid-email');
      await result.current.setFieldValue('age', -5);
    });

    const mockEvent = { preventDefault: jest.fn() };

    await act(async () => {
      await result.current.handleSubmit(mockEvent);
    });

    expect(result.current.errors.name).toBe('Name is required');
    expect(result.current.errors.email).toBe('Invalid email');
    expect(result.current.errors.age).toBe('Age must be positive');
    expect(result.current.isValid).toBe(false);
  });

  it('submits form successfully with valid data', async () => {
    const onSubmit = jest.fn().mockResolvedValue();

    const { result } = renderHook(
      () =>
        useForm({
          initialValues,
          validationSchema,
          onSubmit,
        }),
      { wrapper }
    );

    // Set valid values
    await act(async () => {
      await result.current.setFieldValue('name', 'John Doe');
      await result.current.setFieldValue('email', 'john@example.com');
      await result.current.setFieldValue('age', 25);
    });

    const mockEvent = { preventDefault: jest.fn() };

    await act(async () => {
      await result.current.handleSubmit(mockEvent);
    });

    expect(onSubmit).toHaveBeenCalledWith({
      name: 'John Doe',
      email: 'john@example.com',
      age: 25,
    });
    expect(result.current.isValid).toBe(true);
  });

  it('resets form correctly', async () => {
    const { result } = renderHook(() => useForm({ initialValues }), {
      wrapper,
    });

    // Make changes
    await act(async () => {
      await result.current.setFieldValue('name', 'John Doe');
      await result.current.setFieldError('email', 'Some error');
      await result.current.setFieldTouched('name', true);
    });

    // Reset form
    act(() => {
      result.current.resetForm();
    });

    expect(result.current.values).toEqual(initialValues);
    expect(result.current.errors).toEqual({});
    expect(result.current.touched).toEqual({});
    expect(result.current.isSubmitting).toBe(false);
    expect(result.current.submitCount).toBe(0);
  });

  it('provides correct field props', () => {
    const { result } = renderHook(() => useForm({ initialValues }), {
      wrapper,
    });

    const fieldProps = result.current.getFieldProps('name');

    expect(fieldProps).toEqual({
      name: 'name',
      value: '',
      onChange: result.current.handleChange,
      onBlur: result.current.handleBlur,
      error: undefined,
    });
  });

  it('provides correct field meta', async () => {
    const { result } = renderHook(() => useForm({ initialValues }), {
      wrapper,
    });

    await act(async () => {
      await result.current.setFieldValue('name', 'John');
      await result.current.setFieldError('name', 'Some error');
      await result.current.setFieldTouched('name', true);
    });

    const fieldMeta = result.current.getFieldMeta('name');

    expect(fieldMeta).toEqual({
      value: 'John',
      error: 'Some error',
      touched: true,
      initialValue: '',
    });
  });

  it('checks field errors correctly', async () => {
    const { result } = renderHook(() => useForm({ initialValues }), {
      wrapper,
    });

    await act(async () => {
      await result.current.setFieldError('name', 'Some error');
      await result.current.setFieldTouched('name', true);
    });

    expect(result.current.getFieldError('name')).toBe('Some error');
    expect(result.current.hasFieldError('name')).toBe(true);
    expect(result.current.hasFieldError('email')).toBe(false);
  });

  it('resets form on successful submit when enabled', async () => {
    const onSubmit = jest.fn().mockResolvedValue();

    const { result } = renderHook(
      () =>
        useForm({
          initialValues,
          validationSchema,
          onSubmit,
          resetOnSubmit: true,
        }),
      { wrapper }
    );

    // Set valid values
    await act(async () => {
      await result.current.setFieldValue('name', 'John Doe');
      await result.current.setFieldValue('email', 'john@example.com');
      await result.current.setFieldValue('age', 25);
    });

    const mockEvent = { preventDefault: jest.fn() };

    await act(async () => {
      await result.current.handleSubmit(mockEvent);
    });

    expect(result.current.values).toEqual(initialValues);
  });
});
