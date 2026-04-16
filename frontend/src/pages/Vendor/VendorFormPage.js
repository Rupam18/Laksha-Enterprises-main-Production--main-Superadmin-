import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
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
import vendorApi from '../../services/api/vendorApi';

const VendorFormPage = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const isEditing = Boolean(id);

  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [initialValues, setInitialValues] = useState({
    name: '',
    contactPerson: '',
    contactEmail: '',
    contactPhone: '',
    altContactPhone: '',
    phone: '',
    address: '',
    taxId: '',
    outstandingOpeningBalance: 0,
    email: '',
    vendorType: '',
  });

  // Mock data for dropdowns
  const statusOptions = [
    { value: 'active', label: 'Active' },
    { value: 'inactive', label: 'Inactive' },
    { value: 'suspended', label: 'Suspended' },
  ];

  const paymentTermsOptions = [
    { value: 'COD', label: 'Cash on Delivery (COD)' },
    { value: 'Net 15', label: 'Net 15 Days' },
    { value: 'Net 30', label: 'Net 30 Days' },
    { value: 'Net 45', label: 'Net 45 Days' },
    { value: 'Net 60', label: 'Net 60 Days' },
    { value: '2/10 Net 30', label: '2% 10 Days, Net 30' },
    { value: 'Due on Receipt', label: 'Due on Receipt' },
  ];

  const paymentMethodOptions = [
    { value: 'bank_transfer', label: 'Bank Transfer' },
    { value: 'check', label: 'Check' },
    { value: 'cash', label: 'Cash' },
    { value: 'credit_card', label: 'Credit Card' },
    { value: 'ach', label: 'ACH Transfer' },
  ];

  const stateOptions = [
    { value: 'AL', label: 'Alabama' },
    { value: 'AK', label: 'Alaska' },
    { value: 'AZ', label: 'Arizona' },
    { value: 'AR', label: 'Arkansas' },
    { value: 'CA', label: 'California' },
    { value: 'CO', label: 'Colorado' },
    { value: 'CT', label: 'Connecticut' },
    { value: 'DE', label: 'Delaware' },
    { value: 'FL', label: 'Florida' },
    { value: 'GA', label: 'Georgia' },
    // Add more states as needed
  ];

  // Load vendor data if editing
  useEffect(() => {
    const load = async () => {
      if (!isEditing) return;
      setLoading(true);
      try {
        const resp = await vendorApi.getById(id);
        const v = resp?.data || resp?.responseData || resp;
        setInitialValues({
          name: v.name || '',
          contactPerson: v.contactPerson || '',
          contactEmail: v.contactEmail || '',
          contactPhone: v.contactPhone || '',
          altContactPhone: v.altContactPhone || '',
          phone: v.phone || '',
          address: v.address || '',
          taxId: v.gstNumber || '',
          outstandingOpeningBalance: Number(v.outstandingOpeningBalance || 0),
          email: v.email || '',
          vendorType: v.vendorType || '',
        });
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [id, isEditing]);

  // Validation schema (India standards)
  const validationSchema = {
    name: combineValidators(
      validators.required('Vendor name is required'),
      validators.minLength(2, 'Vendor name must be at least 2 characters')
    ),
    phone: combineValidators(
      validators.required('Phone number is required'),
      validators.pattern(/^\+?91[- ]?\d{10}$|^\d{10}$/,
        'Phone must be 10 digits (optionally prefixed with +91)')
    ),
    address: validators.required('Address is required'),
    contactPerson: validators.required('Contact person is required'),
    taxId: validators.pattern(/^[0-9A-Z]{15}$/,
      'GSTIN must be 15 characters (A-Z and 0-9)'),
  };

  const handleSubmit = async formData => {
    setSubmitting(true);
    try {
      const payload = {
        name: formData.name?.trim() || '',
        contactPerson: formData.contactPerson?.trim() || '',
        phone: (formData.phone || '').toString().replace(/\s+/g, '').trim(),
        address: formData.address?.trim() || '',
        gstNumber: formData.taxId?.trim() || '',
        outstandingOpeningBalance: parseFloat(formData.outstandingOpeningBalance || 0) || 0,
        vendorType: (formData.vendorType || '').toString().toUpperCase() || undefined,
        email: formData.email?.trim() || undefined,
        contactEmail: formData.contactEmail?.trim() || undefined,
        contactPhone: (formData.contactPhone || '').toString().replace(/\s+/g, '').trim() || undefined,
        altContactPhone: (formData.altContactPhone || '').toString().replace(/\s+/g, '').trim() || undefined,
      };
      if (isEditing) {
        await vendorApi.update(id, payload);
      } else {
        await vendorApi.create(payload);
      }
      navigate('/vendors');
    } catch (error) {
      console.error('Error submitting vendor:', error);
    } finally {
      setSubmitting(false);
    }
  };

  const handleCancel = () => {
    navigate('/vendors');
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-96">
        <LoadingSpinner size="lg" text="Loading vendor data..." />
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Header */}
      <div className="border-b border-gray-200 pb-4">
        <h1 className="text-2xl font-bold text-gray-900">
          {isEditing ? 'Edit Vendor' : 'New Vendor'}
        </h1>
        <p className="mt-2 text-gray-600">
          {isEditing
            ? 'Update vendor information and payment details'
            : 'Add a new poultry supplier to your vendor database'}
        </p>
      </div>

      <Form
        key={isEditing ? `edit-${id}` : 'new'}
        initialValues={initialValues}
        validationSchema={validationSchema}
        onSubmit={handleSubmit}
        className="space-y-6"
      >
        {/* Basic Information */}
        <Card>
          <FormSection
            title="Basic Information"
            description="Company details and primary contact information"
          >
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <FormGroup label="Company Name" required>
                <Input name="name" placeholder="Enter vendor name" />
              </FormGroup>

              <FormGroup label="Contact Number" required>
                <Input
                  name="phone"
                  type="tel"
                placeholder="9876543210"
                />
              </FormGroup>

              <FormGroup label="GSTIN">
                <Input name="taxId" placeholder="15-char GSTIN" />
              </FormGroup>

              <FormGroup label="Outstanding Balance (opening)" helpText="Carry-forward balance to include in vendor outstanding">
                <Input name="outstandingOpeningBalance" type="number" step="0.01" min="0" placeholder="0.00" />
              </FormGroup>

              <FormGroup label="Vendor Type">
                <SearchableSelect
                  name="vendorType"
                  options={[
                    { value: 'SUPPLIER', label: 'Supplier' },
                    { value: 'SOURCE_FARM', label: 'Source Farm' },
                  ]}
                  searchable={false}
                />
              </FormGroup>

              <FormGroup label="Email Address">
                <Input name="email" type="email" placeholder="company@example.com" />
              </FormGroup>
            </div>
          </FormSection>
        </Card>

        {/* Contact Information */}
        <Card>
          <FormSection
            title="Contact Details"
            description="Primary contact at the vendor"
          >
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <FormGroup label="Contact Person" required>
                <Input
                  name="contactPerson"
                  placeholder="Enter contact person name"
                />
              </FormGroup>

              <FormGroup label="Designation / Position" helpText="Job title or position">
                <Input
                  name="contactTitle"
                  placeholder="Sales Manager, Account Rep, etc."
                />
              </FormGroup>

              <FormGroup label="Contact Email (optional)">
                <Input name="contactEmail" type="email" placeholder="person@example.com" />
              </FormGroup>

              <FormGroup label="Contact Number">
                <Input name="contactPhone" type="tel" placeholder="9876543210" />
              </FormGroup>

              <FormGroup label="Alt Contact Number">
                <Input name="altContactPhone" type="tel" placeholder="9876543210" />
              </FormGroup>
            </div>
          </FormSection>
        </Card>

        {/* Address */}
        <Card>
          <FormSection title="Address Information" description="Company address">
            <FormGroup label="Vendor Address" required>
              <Input name="address" placeholder="123, Company Street, City" />
            </FormGroup>
          </FormSection>
        </Card>

        {/* (Optional) Payment Terms – hidden to match backend minimal payload */}

        {/* Banking Information – removed per backend minimal fields */}

        {/* Notes – removed */}

        {/* Form Actions */}
        <FormActions align="between" sticky>
          <Button
            type="button"
            variant="outline"
            onClick={handleCancel}
            disabled={submitting}
          >
            Cancel
          </Button>

          <div className="flex space-x-3">
            <Button
              type="submit"
              variant="primary"
              loading={submitting}
              disabled={submitting}
            >
              {isEditing ? 'Update Vendor' : 'Create Vendor'}
            </Button>
          </div>
        </FormActions>
      </Form>
    </div>
  );
};

export default VendorFormPage;
