import React, { useState, useEffect } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { useCompany } from '../../contexts/CompanyContext';
import { profileApiService } from '../../services/profileApi';
import {
  Form,
  FormGroup,
  FormSection,
  FormActions,
  validators,
  combineValidators,
} from '../../components/forms';
import { Input, Button, Card, LoadingSpinner } from '../../components/common';
import { SearchableSelect } from '../../components/forms';

const EnhancedProfilePage = () => {
  const { user, updateProfile } = useAuth();
  const { companyData, updateCompanyLogo, updateCompanyLogoUrl, updateCompanyName, loadCompanyData } = useCompany();
  const [loading, setLoading] = useState(false);
  const [initialLoading, setInitialLoading] = useState(true);

  const [message, setMessage] = useState({ type: '', text: '' });
  const [realUserData, setRealUserData] = useState(null);

  const [profileData, setProfileData] = useState({
    fullName: '',
    email: '',
    phone: '',
    role: '',
    companyLogo: '',
  });

  const [logoFile, setLogoFile] = useState(null);
  const [logoPreview, setLogoPreview] = useState(null);
  const [companyLogoUrl, setCompanyLogoUrl] = useState(null);



  // Load real user profile data from backend
  useEffect(() => {
    const loadUserProfile = async () => {
      try {
        setInitialLoading(true);
        const response = await profileApiService.getCurrentUserProfile();
        const userData = response.responseData;
        setRealUserData(userData);

        setProfileData({
          fullName: userData.fullName || '',
          email: userData.email || '',
          phone: userData.phone || '',
          role: userData.role || 'USER',
          companyLogo: userData.companyLogo || '',
        });

        // Load company logo if exists and refresh company context
        if (userData.companyLogo) {
          const logoUrl = profileApiService.getCompanyLogoImageUrl();
          setCompanyLogoUrl(logoUrl);
          
          // Ensure company context is also updated
          if (updateCompanyLogoUrl) {
            updateCompanyLogoUrl(logoUrl);
          }
        }

      } catch (error) {
        console.error('Failed to load user profile:', error);
        setMessage({
          type: 'error',
          text: 'Failed to load profile data. Please refresh the page.',
        });
      } finally {
        setInitialLoading(false);
      }
    };

    if (user) {
      loadUserProfile();
    }
  }, [user]); // Only depend on user, not on updateCompanyLogoUrl to avoid loops

  const roleOptions = [
    {
      value: 'ADMIN',
      label: 'Administrator',
      description: 'Full system access and user management',
    },
    {
      value: 'MANAGER',
      label: 'Manager',
      description: 'Manage operations and view reports',
    },
    {
      value: 'SUPERVISOR',
      label: 'Supervisor',
      description: 'Supervise daily operations',
    },
    {
      value: 'USER',
      label: 'User',
      description: 'Basic access to assigned functions',
    },
    {
      value: 'VIEWER',
      label: 'Viewer',
      description: 'Read-only access to reports',
    },
  ];

  // Profile validation schema
  const profileValidationSchema = {
    fullName: combineValidators(
      validators.required('Full name is required'),
      validators.minLength(2, 'Full name must be at least 2 characters')
    ),
    email: combineValidators(
      validators.required('Email is required'),
      validators.email('Please enter a valid email address')
    ),
    // Phone is optional - no validation needed
  };



  const handleProfileSubmit = async formData => {
    setLoading(true);
    setMessage({ type: '', text: '' });

    try {
      const updatedFormData = {
        id: realUserData.id,
        username: realUserData.username,
        email: formData.email,
        fullName: formData.fullName,
        phone: formData.phone,
        role: realUserData.role, // Keep existing role
        isActive: realUserData.isActive,
        companyLogo: realUserData.companyLogo, // Keep existing logo
      };

      // Call the real backend API to update profile
      const response = await profileApiService.updateUserProfile(updatedFormData);
      
      // Update local state with the response data
      if (response.responseData) {
        setRealUserData(response.responseData);
        setProfileData({
          fullName: response.responseData.fullName || '',
          email: response.responseData.email || '',
          phone: response.responseData.phone || '',
          role: response.responseData.role || 'USER',
          companyLogo: response.responseData.companyLogo || '',
        });
      }

      setMessage({ type: 'success', text: 'Profile updated successfully!' });
      
      // Auto-hide success message after 3 seconds
      setTimeout(() => {
        setMessage({ type: '', text: '' });
      }, 3000);
      
    } catch (error) {
      setMessage({
        type: 'error',
        text: error.message || 'Failed to update profile',
      });
    } finally {
      setLoading(false);
    }
  };



  const handleLogoUpload = async (event) => {
    const file = event.target.files[0];
    if (file) {
      // Validate file size (max 2MB)
      if (file.size > 2 * 1024 * 1024) {
        setMessage({
          type: 'error',
          text: 'Logo file size must be less than 2MB',
        });
        return;
      }

      // Validate file type
      if (!file.type.startsWith('image/')) {
        setMessage({
          type: 'error',
          text: 'Please select a valid image file',
        });
        return;
      }

      setLoading(true);
      setMessage({ type: '', text: '' });

      try {
        // Upload logo to backend using context method (handles timestamps automatically)
        const response = await updateCompanyLogo(file);
        
        // Get the updated logo URL from context
        const newLogoUrl = profileApiService.getCompanyLogoImageUrl() + '?t=' + Date.now();
        setCompanyLogoUrl(newLogoUrl);
        
        // Create preview temporarily
        const reader = new FileReader();
        reader.onload = (e) => {
          setLogoPreview(e.target.result);
        };
        reader.readAsDataURL(file);
        
        // Wait a moment for backend to process, then reload user data
        setTimeout(async () => {
          try {
            const userResponse = await profileApiService.getCurrentUserProfile();
            const userData = userResponse.responseData;
            setRealUserData(userData);
            
            // Clear preview and force refresh logo from context
            setLogoPreview(null);
            loadCompanyData(); // This will reload with fresh timestamp
            
            // Also update local state
            const serverLogoUrl = profileApiService.getCompanyLogoImageUrl() + '?t=' + Date.now();
            setCompanyLogoUrl(serverLogoUrl);
          } catch (reloadError) {
            console.warn('Failed to reload user data:', reloadError);
          }
        }, 1000); // Wait 1 second for backend processing
        
        setMessage({
          type: 'success',
          text: 'Company logo uploaded successfully!',
        });

        // Auto-hide success message after 3 seconds
        setTimeout(() => {
          setMessage({ type: '', text: '' });
        }, 3000);

      } catch (error) {
        console.error('Logo upload failed:', error);
        setMessage({
          type: 'error',
          text: error.message || 'Failed to upload logo',
        });
      } finally {
        setLoading(false);
      }
    }
  };

  const getRoleBadge = role => {
    const roleClasses = {
      ADMIN: 'bg-red-100 text-red-800',
      MANAGER: 'bg-blue-100 text-blue-800',
      SUPERVISOR: 'bg-green-100 text-green-800',
      USER: 'bg-gray-100 text-gray-800',
      VIEWER: 'bg-yellow-100 text-yellow-800',
    };

    const displayRole = role || 'USER';
    return (
      <span
        className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${roleClasses[displayRole] || roleClasses.USER}`}
      >
        {displayRole.charAt(0).toUpperCase() + displayRole.slice(1).toLowerCase()}
      </span>
    );
  };

  if (!user || initialLoading) {
    return (
      <div className="flex justify-center items-center min-h-96">
        <LoadingSpinner size="lg" text="Loading profile..." />
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Enhanced Header */}
      <div className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-lg p-6 border border-blue-200">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between space-y-4 md:space-y-0">
          {/* Profile Info */}
          <div className="flex items-center space-x-6">
            {/* Profile Picture */}
            <div className="relative">
              <div className="h-20 w-20 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-full flex items-center justify-center shadow-lg">
                <span className="text-2xl font-bold text-white">
                  {realUserData?.fullName ? realUserData.fullName.split(' ').map(name => name.charAt(0)).slice(0, 2).join('') : 'U'}
                </span>
              </div>
              <button
                className="absolute -bottom-1 -right-1 bg-white rounded-full p-1.5 shadow-md border border-gray-300 hover:bg-gray-50 transition-colors"
                title="Change Profile Picture"
              >
                <svg className="w-3 h-3 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" />
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 13a3 3 0 11-6 0 3 3 0 016 0z" />
                </svg>
              </button>
            </div>

            {/* User Details */}
            <div className="space-y-1">
              <h1 className="text-2xl font-bold text-gray-900">
                {realUserData?.fullName || 'User'}
              </h1>
              <div className="flex items-center space-x-3">
                <p className="text-gray-600 font-medium">@{realUserData?.username || 'username'}</p>
                {getRoleBadge(realUserData?.role)}
              </div>
              <div className="flex items-center space-x-4 text-sm text-gray-500">
                <div className="flex items-center space-x-1">
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                  </svg>
                  <span>{realUserData?.email || 'No Email'}</span>
                </div>
                <div className="flex items-center space-x-1">
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                  </svg>
                  <span>{realUserData?.phone || 'No Phone'}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Company Logo Section */}
          <div className="flex flex-col items-center space-y-2">
            <div className="text-center">
              <p className="text-xs font-medium text-gray-600 mb-2">Company Logo</p>
              {(logoPreview || companyLogoUrl) ? (
                <div className="w-16 h-16 border-2 border-gray-300 rounded-lg overflow-hidden bg-white shadow-sm">
                  <img
                    src={logoPreview || companyLogoUrl}
                    alt="Company Logo"
                    className="w-full h-full object-contain"
                  />
                </div>
              ) : (
                <div className="w-16 h-16 border-2 border-dashed border-gray-300 rounded-lg flex items-center justify-center bg-gray-50">
                  <svg className="w-6 h-6 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                  </svg>
                </div>
              )}
              <input
                type="file"
                id="header-logo-upload"
                accept="image/*"
                onChange={handleLogoUpload}
                className="hidden"
                disabled={loading}
              />
              <label
                htmlFor="header-logo-upload"
                className={`mt-2 cursor-pointer inline-flex items-center px-2 py-1 border border-gray-300 rounded text-xs font-medium text-gray-700 bg-white hover:bg-gray-50 transition-colors ${loading ? 'opacity-50 cursor-not-allowed' : ''}`}
              >
                {loading ? 'Uploading...' : 'Upload Logo'}
              </label>
            </div>
          </div>
        </div>


      </div>

      {/* Message - Popup Style */}
      {message.text && (
        <div
          className={`fixed top-4 right-4 z-50 p-4 rounded-lg shadow-lg border-l-4 max-w-md ${
            message.type === 'success'
              ? 'bg-white border-l-green-500 text-green-800'
              : 'bg-white border-l-red-500 text-red-800'
          } animate-slide-in`}
        >
          <div className="flex items-center">
            {message.type === 'success' ? (
              <svg className="w-5 h-5 mr-2 text-green-500" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
              </svg>
            ) : (
              <svg className="w-5 h-5 mr-2 text-red-500" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
              </svg>
            )}
            <span className="font-medium">{message.text}</span>
            <button
              onClick={() => setMessage({ type: '', text: '' })}
              className="ml-4 text-gray-400 hover:text-gray-600"
            >
              <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
              </svg>
            </button>
          </div>
        </div>
      )}

      {/* Profile Content */}
      <Form
          initialValues={profileData}
          validationSchema={profileValidationSchema}
          onSubmit={handleProfileSubmit}
          className="space-y-6"
        >
          {/* Personal Information */}
          <Card>
            <FormSection
              title="Personal Information"
              description="Update your personal details and contact information"
            >
              <div className="grid grid-cols-1 gap-6">
                <FormGroup label="Full Name" required>
                  <Input name="fullName" placeholder="Enter your full name" />
                </FormGroup>

                <FormGroup label="Email Address" required>
                  <Input
                    name="email"
                    type="email"
                    placeholder="Enter your email"
                  />
                </FormGroup>

                <FormGroup label="Phone Number">
                  <Input
                    name="phone"
                    type="tel"
                    placeholder="Enter your phone number"
                  />
                </FormGroup>
              </div>
            </FormSection>
          </Card>

          {/* Company Logo */}
          <Card>
            <FormSection
              title="Company Logo"
              description="Upload and manage your company logo"
            >
              <div className="space-y-4">
                {/* Current Logo Display */}
                {(logoPreview || companyLogoUrl) && (
                  <div className="flex items-center space-x-4">
                    <div className="w-16 h-16 border-2 border-gray-300 rounded-lg overflow-hidden bg-gray-50">
                      <img
                        src={logoPreview || companyLogoUrl}
                        alt="Company Logo"
                        className="w-full h-full object-contain"
                      />
                    </div>
                    <div>
                      <p className="text-sm font-medium text-gray-900">Current Logo</p>
                      <p className="text-xs text-gray-500">This logo will appear in the header</p>
                    </div>
                  </div>
                )}

                {/* Logo Upload */}
                <div className="flex items-center space-x-4">
                  <input
                    type="file"
                    id="logo-upload"
                    accept="image/*"
                    onChange={handleLogoUpload}
                    className="hidden"
                    disabled={loading}
                  />
                  <label
                    htmlFor="logo-upload"
                    className={`cursor-pointer inline-flex items-center px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 ${loading ? 'opacity-50 cursor-not-allowed' : ''}`}
                  >
                    <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
                    </svg>
                    {loading ? 'Uploading...' : 'Upload Logo'}
                  </label>
                </div>
                <p className="text-xs text-gray-500">
                  Recommended: PNG or JPG, max 2MB, square format (200x200px) for best results
                </p>
              </div>
            </FormSection>
          </Card>

          {/* Form Actions */}
          <FormActions align="end">
            <Button
              type="submit"
              variant="primary"
              loading={loading}
              disabled={loading}
            >
              Update Profile
            </Button>
          </FormActions>
      </Form>
    </div>
  );
};

export default EnhancedProfilePage;
