import React, { useState, useEffect, useMemo } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  Button,
  Input,
  Select,
  Card,
  LoadingSpinner,
} from '../../components/common';
import useForm from '../../hooks/useForm';
import useUser from '../../hooks/useUser';
import * as Yup from 'yup';

const UserFormPage = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const isEdit = Boolean(id);
  const { 
    createUser, 
    updateUser, 
    getUserById, 
    checkUsernameAvailability, 
    checkEmailAvailability 
  } = useUser();

  const [loading, setLoading] = useState(false);
  const [usernameAvailable, setUsernameAvailable] = useState(true);
  const [emailAvailable, setEmailAvailable] = useState(true);

  const roleOptions = [
    { value: 'ADMIN', label: 'Admin' },
    { value: 'ACCOUNTANT', label: 'Accountant' },
    { value: 'STAFF', label: 'Staff' },
  ];

  // Validation schema
  const validationSchema = useMemo(() => {
    return Yup.object({
      username: Yup.string().trim().required('Username is required'),
      fullName: Yup.string().trim().required('Full name is required'),
      email: Yup.string().email('Enter a valid email').nullable().optional(),
      phone: Yup.string().nullable().optional(),
      role: Yup.string().oneOf(['ADMIN','ACCOUNTANT','STAFF']).required('Role is required'),
      isActive: Yup.boolean().required(),
      password: isEdit
        ? Yup.string().optional()
        : Yup.string().min(6, 'Password must be at least 6 characters').required('Password is required'),
      confirmPassword: Yup.string().oneOf([Yup.ref('password'), ''], 'Passwords do not match'),
    });
  }, [isEdit]);

  const {
    values,
    errors,
    setValues,
    setErrors,
    validateForm
  } = useForm(
    {
      username: '',
      password: '',
      confirmPassword: '',
      email: '',
      fullName: '',
      phone: '',
      role: 'STAFF',
      isActive: true
    },
    validationSchema
  );

  // Load user data for editing (stable effect – only depends on id/isEdit)
  useEffect(() => {
    let isMounted = true;
    if (!isEdit || !id) return;
    setLoading(true);
    (async () => {
      try {
        const response = await getUserById(id);
        const userData = response.responseData;
        if (!userData || !isMounted) return;
        setValues(prev => ({
          ...prev,
          username: userData.username || '',
          password: '',
          confirmPassword: '',
          email: userData.email || '',
          fullName: userData.fullName || '',
          phone: userData.phone || '',
          role: userData.role || 'STAFF',
          isActive: userData.isActive !== undefined ? userData.isActive : true
        }));
      } catch (error) {
        console.error('Failed to load user:', error);
      } finally {
        if (isMounted) setLoading(false);
      }
    })();
    return () => { isMounted = false; };
  }, [isEdit, id]);

  // Check username availability
  const checkUsername = async (username) => {
    // Compare to current form value to avoid relying on user object
    if (!username || username === values.username) {
      setUsernameAvailable(true);
      return;
    }
    
    const available = await checkUsernameAvailability(username);
    setUsernameAvailable(available);
    
    if (!available) {
      setErrors(prev => ({
        ...prev,
        username: 'Username is already taken'
      }));
    } else {
      setErrors(prev => ({
        ...prev,
        username: ''
      }));
    }
  };

  // Check email availability
  const checkEmail = async (email) => {
    if (!email || email === values.email) {
      setEmailAvailable(true);
      return;
    }
    
    const available = await checkEmailAvailability(email);
    setEmailAvailable(available);
    
    if (!available) {
      setErrors(prev => ({
        ...prev,
        email: 'Email is already taken'
      }));
    } else {
      setErrors(prev => ({
        ...prev,
        email: ''
      }));
    }
  };

  const handleInputChange = (field, value) => {
    setValues(prev => ({ ...prev, [field]: value }));
    
    // Clear field error when user starts typing
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: '' }));
    }
  };

  // Validate availability on blur (debounced interaction, reduces flicker and duplicates)
  const handleBlurField = (field) => {
    if (field === 'username' && !isEdit) {
      checkUsername(values.username);
    }
    if (field === 'email') {
      checkEmail(values.email);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    const formErrors = await validateForm(values);
    if (Object.keys(formErrors).length > 0) {
      setErrors(formErrors);
      return;
    }

    // Additional validation for password
    if (!isEdit && !values.password) {
      setErrors(prev => ({ ...prev, password: 'Password is required' }));
      return;
    }

    if (values.password && values.password !== values.confirmPassword) {
      setErrors(prev => ({ ...prev, confirmPassword: 'Passwords do not match' }));
      return;
    }

    setLoading(true);
    
    try {
      let result;
      if (isEdit) {
        const updatePayload = {
          username: values.username,
          email: values.email || null,
          fullName: values.fullName,
          phone: values.phone || null,
          role: values.role,
          isActive: values.isActive
        };
        // Optional password change is handled by dedicated endpoint elsewhere; do not include here
        result = await updateUser(id, updatePayload);
      } else {
        // CreateUserRequest expects only: username, password, email, fullName, phone, role
        const createPayload = {
          username: values.username,
          password: values.password,
          email: values.email || null,
          fullName: values.fullName,
          phone: values.phone || null,
          role: values.role
        };
        result = await createUser(createPayload);
      }

      if (result.success) {
        navigate('/users');
      } else {
        setErrors({ submit: result.error });
      }
    } catch (error) {
      setErrors({ submit: error.message || 'Failed to save user' });
    } finally {
      setLoading(false);
    }
  };

  // In edit mode, wait until user is loaded to avoid undefined access in children
  if (isEdit && loading) {
    return <LoadingSpinner />;
  }

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            {isEdit ? 'Edit User' : 'Add New User'}
          </h1>
          <p className="text-gray-600">
            {isEdit ? 'Update user information' : 'Create a new system user'}
          </p>
        </div>
        <Button variant="outline" onClick={() => navigate('/users')}>
          Back to Users
        </Button>
      </div>

      {/* Form */}
      <Card>
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Username */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Username *
              </label>
              <Input
                value={values.username}
                onChange={(e) => handleInputChange('username', e.target.value)}
                onBlur={() => handleBlurField('username')}
                placeholder="Enter username"
                error={errors.username}
                disabled={isEdit} // Username cannot be changed after creation
              />
            </div>

            {/* Full Name */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Full Name *
              </label>
              <Input
                value={values.fullName}
                onChange={(e) => handleInputChange('fullName', e.target.value)}
                placeholder="Enter full name"
                error={errors.fullName}
              />
            </div>

            {/* Email */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Email
              </label>
              <Input
                type="email"
                value={values.email}
                onChange={(e) => handleInputChange('email', e.target.value)}
                onBlur={() => handleBlurField('email')}
                placeholder="Enter email address"
                error={errors.email}
              />
            </div>

            {/* Phone */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Phone
              </label>
              <Input
                value={values.phone}
                onChange={(e) => handleInputChange('phone', e.target.value)}
                placeholder="Enter phone number"
                error={errors.phone}
              />
            </div>

            {/* Role */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Role *
              </label>
              <Select
                options={roleOptions}
                value={values.role}
                onChange={(value) => handleInputChange('role', value)}
                error={errors.role}
              />
            </div>

            {/* Status */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Status
              </label>
              <Select
                options={[
                  { value: true, label: 'Active' },
                  { value: false, label: 'Inactive' }
                ]}
                value={values.isActive}
                onChange={(value) => handleInputChange('isActive', value)}
                error={errors.isActive}
              />
            </div>
          </div>

          {/* Password Fields */}
          <div className="border-t pt-6">
            <h3 className="text-lg font-medium text-gray-900 mb-4">
              {isEdit ? 'Change Password (Optional)' : 'Password'}
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  {isEdit ? 'New Password' : 'Password *'}
                </label>
                <Input
                  type="password"
                  value={values.password}
                  onChange={(e) => handleInputChange('password', e.target.value)}
                  placeholder={isEdit ? 'Enter new password' : 'Enter password'}
                  error={errors.password}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Confirm Password
                </label>
                <Input
                  type="password"
                  value={values.confirmPassword}
                  onChange={(e) => handleInputChange('confirmPassword', e.target.value)}
                  placeholder="Confirm password"
                  error={errors.confirmPassword}
                />
              </div>
            </div>
          </div>

          {/* Submit Error */}
          {errors.submit && (
            <div className="bg-red-50 border border-red-200 rounded-md p-4">
              <p className="text-red-800">{errors.submit}</p>
            </div>
          )}

          {/* Actions */}
          <div className="flex justify-end gap-4 pt-6 border-t">
            <Button
              type="button"
              variant="outline"
              onClick={() => navigate('/users')}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              loading={loading}
              disabled={!usernameAvailable || !emailAvailable}
            >
              {isEdit ? 'Update User' : 'Create User'}
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
};

export default UserFormPage;
