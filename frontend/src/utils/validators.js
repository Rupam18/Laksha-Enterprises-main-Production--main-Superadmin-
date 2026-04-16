import * as yup from 'yup';

// Common validation rules
export const commonValidations = {
  required: fieldName => `${fieldName} is required`,
  email: 'Please enter a valid email address',
  phone: 'Please enter a valid phone number',
  gst: 'Please enter a valid GST number',
  positiveNumber: 'Must be a positive number',
  minLength: min => `Must be at least ${min} characters`,
  maxLength: max => `Must not exceed ${max} characters`,
};

// Phone number validation
export const phoneRegex = /^[6-9]\d{9}$/;

// GST number validation
export const gstRegex =
  /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/;

// Vehicle number validation
export const vehicleRegex = /^[A-Z]{2}[0-9]{1,2}[A-Z]{1,2}[0-9]{4}$/;

// Common validation schemas
export const authValidationSchema = {
  login: yup.object({
    email: yup
      .string()
      .email(commonValidations.email)
      .required(commonValidations.required('Email')),
    password: yup
      .string()
      .min(6, commonValidations.minLength(6))
      .required(commonValidations.required('Password')),
  }),

  changePassword: yup.object({
    currentPassword: yup
      .string()
      .required(commonValidations.required('Current Password')),
    newPassword: yup
      .string()
      .min(8, commonValidations.minLength(8))
      .required(commonValidations.required('New Password')),
    confirmPassword: yup
      .string()
      .oneOf([yup.ref('newPassword')], 'Passwords must match')
      .required(commonValidations.required('Confirm Password')),
  }),
};

export const vendorValidationSchema = yup.object({
  name: yup
    .string()
    .min(2, commonValidations.minLength(2))
    .max(100, commonValidations.maxLength(100))
    .required(commonValidations.required('Vendor Name')),
  contactNumber: yup
    .string()
    .matches(phoneRegex, commonValidations.phone)
    .required(commonValidations.required('Contact Number')),
  email: yup.string().email(commonValidations.email).nullable(),
  gstNumber: yup.string().matches(gstRegex, commonValidations.gst).nullable(),
  address: yup.object({
    street: yup.string().required(commonValidations.required('Street')),
    city: yup.string().required(commonValidations.required('City')),
    state: yup.string().required(commonValidations.required('State')),
    pincode: yup
      .string()
      .matches(/^[1-9][0-9]{5}$/, 'Please enter a valid pincode')
      .required(commonValidations.required('Pincode')),
  }),
  paymentTerms: yup.string().nullable(),
});

export const customerValidationSchema = yup.object({
  name: yup
    .string()
    .min(2, commonValidations.minLength(2))
    .max(100, commonValidations.maxLength(100))
    .required(commonValidations.required('Customer Name')),
  contactNumber: yup
    .string()
    .matches(phoneRegex, commonValidations.phone)
    .required(commonValidations.required('Contact Number')),
  email: yup.string().email(commonValidations.email).nullable(),
  gstNumber: yup.string().matches(gstRegex, commonValidations.gst).nullable(),
  address: yup.object({
    street: yup.string().required(commonValidations.required('Street')),
    city: yup.string().required(commonValidations.required('City')),
    state: yup.string().required(commonValidations.required('State')),
    pincode: yup
      .string()
      .matches(/^[1-9][0-9]{5}$/, 'Please enter a valid pincode')
      .required(commonValidations.required('Pincode')),
  }),
  paymentTerms: yup.string().nullable(),
});

export const purchaseValidationSchema = yup.object({
  vendorId: yup.string().required(commonValidations.required('Vendor')),
  purchaseDate: yup
    .date()
    .required(commonValidations.required('Purchase Date')),
  vehicleNumber: yup
    .string()
    .matches(vehicleRegex, 'Please enter a valid vehicle number')
    .required(commonValidations.required('Vehicle Number')),
  driverDetails: yup
    .string()
    .required(commonValidations.required('Driver Details')),
  sourceFarm: yup.string().required(commonValidations.required('Source Farm')),
  quantity: yup
    .number()
    .positive(commonValidations.positiveNumber)
    .required(commonValidations.required('Quantity')),
  totalWeight: yup
    .number()
    .positive(commonValidations.positiveNumber)
    .required(commonValidations.required('Total Weight')),
  ratePerUnit: yup
    .number()
    .positive(commonValidations.positiveNumber)
    .required(commonValidations.required('Rate Per Unit')),
  mortalityCount: yup
    .number()
    .min(0, 'Mortality count cannot be negative')
    .required(commonValidations.required('Mortality Count')),
});

export const salesValidationSchema = yup.object({
  customerId: yup.string().required(commonValidations.required('Customer')),
  saleDate: yup.date().required(commonValidations.required('Sale Date')),
  vehicleNumber: yup
    .string()
    .matches(vehicleRegex, 'Please enter a valid vehicle number')
    .required(commonValidations.required('Vehicle Number')),
  quantity: yup
    .number()
    .positive(commonValidations.positiveNumber)
    .required(commonValidations.required('Quantity')),
  weight: yup
    .number()
    .positive(commonValidations.positiveNumber)
    .required(commonValidations.required('Weight')),
  rate: yup
    .number()
    .positive(commonValidations.positiveNumber)
    .required(commonValidations.required('Rate')),
  mortalityAtCustomer: yup
    .number()
    .min(0, 'Mortality count cannot be negative')
    .nullable(),
});

export const expenseValidationSchema = yup.object({
  category: yup.string().required(commonValidations.required('Category')),
  date: yup
    .date()
    .max(new Date(), 'Date cannot be in the future')
    .required(commonValidations.required('Date')),
  description: yup
    .string()
    .min(5, commonValidations.minLength(5))
    .max(500, commonValidations.maxLength(500))
    .required(commonValidations.required('Description')),
  amount: yup
    .number()
    .positive(commonValidations.positiveNumber)
    .max(1000000, 'Amount cannot exceed 10,00,000')
    .required(commonValidations.required('Amount')),
  paymentMethod: yup.string().nullable(),
  vendor: yup.string().max(100, commonValidations.maxLength(100)).nullable(),
  tags: yup.array().of(yup.string()).nullable(),
  isRecurring: yup.boolean(),
  recurringFrequency: yup.string().when('isRecurring', {
    is: true,
    then: yup
      .string()
      .required('Recurring frequency is required when expense is recurring'),
    otherwise: yup.string().nullable(),
  }),
});

// Additional validation schemas for comprehensive coverage
export const userValidationSchema = yup.object({
  firstName: yup
    .string()
    .min(2, commonValidations.minLength(2))
    .max(50, commonValidations.maxLength(50))
    .required(commonValidations.required('First Name')),
  lastName: yup
    .string()
    .min(2, commonValidations.minLength(2))
    .max(50, commonValidations.maxLength(50))
    .required(commonValidations.required('Last Name')),
  email: yup
    .string()
    .email(commonValidations.email)
    .required(commonValidations.required('Email')),
  role: yup
    .string()
    .oneOf(['ADMIN', 'ACCOUNTANT', 'STAFF'], 'Invalid role selected')
    .required(commonValidations.required('Role')),
});

export const paymentValidationSchema = yup.object({
  amount: yup
    .number()
    .positive(commonValidations.positiveNumber)
    .required(commonValidations.required('Amount')),
  paymentDate: yup
    .date()
    .max(new Date(), 'Payment date cannot be in the future')
    .required(commonValidations.required('Payment Date')),
  paymentMethod: yup
    .string()
    .oneOf(['CASH', 'BANK_TRANSFER', 'CHEQUE', 'UPI'], 'Invalid payment method')
    .required(commonValidations.required('Payment Method')),
  reference: yup.string().max(100, commonValidations.maxLength(100)).nullable(),
  notes: yup.string().max(500, commonValidations.maxLength(500)).nullable(),
});

export const dateRangeValidationSchema = yup.object({
  startDate: yup.date().required(commonValidations.required('Start Date')),
  endDate: yup
    .date()
    .min(yup.ref('startDate'), 'End date must be after start date')
    .required(commonValidations.required('End Date')),
});

// Validation helper functions
export const validateRequired = (value, fieldName) => {
  if (!value || (typeof value === 'string' && value.trim() === '')) {
    return `${fieldName} is required`;
  }
  return null;
};

export const validateEmail = email => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email)) {
    return commonValidations.email;
  }
  return null;
};

export const validatePhone = phone => {
  if (!phoneRegex.test(phone)) {
    return commonValidations.phone;
  }
  return null;
};

export const validateGST = gstNumber => {
  if (gstNumber && !gstRegex.test(gstNumber)) {
    return commonValidations.gst;
  }
  return null;
};

export const validateVehicleNumber = vehicleNumber => {
  if (!vehicleRegex.test(vehicleNumber)) {
    return 'Please enter a valid vehicle number (e.g., KA01AB1234)';
  }
  return null;
};

export const validatePositiveNumber = (value, fieldName) => {
  if (value <= 0) {
    return `${fieldName} must be greater than 0`;
  }
  return null;
};

export const validateDateRange = (startDate, endDate) => {
  if (new Date(startDate) > new Date(endDate)) {
    return 'Start date must be before end date';
  }
  return null;
};
