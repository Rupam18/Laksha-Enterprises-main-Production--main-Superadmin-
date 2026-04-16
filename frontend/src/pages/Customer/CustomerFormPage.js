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
import useCustomer from '../../hooks/useCustomer';

const CustomerFormPage = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const isEditing = Boolean(id);

  const { loadCustomer, createCustomer, updateCustomer, currentCustomer } = useCustomer();

  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [initialValues, setInitialValues] = useState({
    name: '',
    contactPerson: '',
    phone: '',
    email: '',
    address: '',
    gstNumber: '',
    paymentTerms: 'Net 30',
    buyerType: 'RETAILER',
    isActive: true,
    outstandingOpeningBalance: 0,
  });

  // Load customer data if editing
  useEffect(() => {
    if (isEditing && id) {
      setLoading(true);
      loadCustomer(id)
        .then(resp => {
          const raw = resp?.responseData || resp?.data || resp || null;
          const customer = raw?.responseData || raw; // unwrap extra layer if needed
          if (customer) {
            setInitialValues({
              name: customer.name || '',
              contactPerson: customer.contactPerson || '',
              phone: customer.phone || '',
              email: customer.email || '',
              address: customer.address || '',
              gstNumber: customer.gstNumber || '',
              paymentTerms: customer.paymentTerms || 'Net 30',
              buyerType: customer.buyerType || 'RETAILER',
              isActive: customer.isActive !== undefined ? customer.isActive : true,
              outstandingOpeningBalance: Number(customer.outstandingOpeningBalance || 0),
            });
          }
        })
        .catch(error => {
          console.error('Error loading customer:', error);
        })
        .finally(() => {
          setLoading(false);
        });
    }
  }, [isEditing, id, loadCustomer]);

  // Status options
  const statusOptions = [
    { value: true, label: 'Active' },
    { value: false, label: 'Inactive' },
  ];

  const buyerTypeOptions = [
    { value: 'RETAILER', label: 'Retailer' },
    { value: 'WHOLESALER', label: 'Wholesaler' },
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

  // No default payment method in backend CustomerDTO; keeping only terms

  // Remove non-backend fields (credit risk, addresses, etc.)

  // Remove state/country/website/taxId, billing fields, etc.

  // Remove mock editing block with non-backend fields

  // Validation schema
  const validationSchema = {
    name: combineValidators(
      validators.required('Buyer name is required'),
      validators.minLength(2, 'Buyer name must be at least 2 characters')
    ),
    contactPerson: combineValidators(
      validators.required('Contact person is required')
    ),
    phone: combineValidators(validators.required('Phone number is required')),
    email: combineValidators(validators.email('Please enter a valid email address')),
    address: combineValidators(validators.required('Address is required')),
    gstNumber: combineValidators(),
    paymentTerms: combineValidators(validators.required('Please select payment terms')),
    buyerType: combineValidators(validators.required('Please select buyer type')),
    isActive: combineValidators(),
  };

  const handleSubmit = async formData => {
    setSubmitting(true);

    try {
      console.log('Submitting customer:', formData);

      if (isEditing) {
        await updateCustomer(id, formData);
      } else {
        await createCustomer(formData);
      }

      // Navigate back to list
      navigate('/buyers');
    } catch (error) {
      console.error('Error submitting customer:', error);
    } finally {
      setSubmitting(false);
    }
  };

  const handleCancel = () => {
    navigate('/customers');
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-96">
        <LoadingSpinner size="lg" text="Loading buyer data..." />
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      {/* Header */}
      <div className="border-b border-gray-200 pb-4">
        <h1 className="text-2xl font-bold text-gray-900">
          {isEditing ? 'Edit Buyer' : 'New Buyer'}
        </h1>
        <p className="mt-2 text-gray-600">
          {isEditing
            ? 'Update buyer information and credit details'
            : 'Add a new poultry buyer to your database'}
        </p>
      </div>

      <Form
        initialValues={initialValues}
        validationSchema={validationSchema}
        onSubmit={handleSubmit}
        className="space-y-6"
      >
        {({ values, setFieldValue }) => (
          <>
            {/* Customer Details (aligned with backend CustomerDTO) */}
            <Card>
                <FormSection
                title="Buyer Details"
                description="Enter core buyer information"
              >
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <FormGroup label="Buyer Name" required>
                    <Input name="name" placeholder="Enter buyer name" />
                  </FormGroup>

                  <FormGroup label="Contact Person" required>
                    <Input name="contactPerson" placeholder="Enter contact person" />
                  </FormGroup>

                  <FormGroup label="Phone" required>
                    <Input name="phone" type="tel" placeholder="+91 98765 43210" />
                  </FormGroup>

                  <FormGroup label="Email">
                    <Input name="email" type="email" placeholder="customer@example.com" />
                  </FormGroup>

                  <FormGroup label="Address" required>
                    <Input name="address" placeholder="Street, City, State" />
                  </FormGroup>

                  <FormGroup label="GST Number">
                    <Input name="gstNumber" placeholder="e.g., 22AAAAA0000A1Z5" />
                  </FormGroup>

                  <FormGroup label="Buyer Type" required>
                    <SearchableSelect
                      name="buyerType"
                      options={buyerTypeOptions}
                      placeholder="Select buyer type"
                    />
                  </FormGroup>

                  <FormGroup label="Payment Terms" required>
                    <SearchableSelect
                      name="paymentTerms"
                      options={paymentTermsOptions}
                      placeholder="Select payment terms"
                    />
                  </FormGroup>

                  <FormGroup label="Outstanding Balance (opening)" helpText="Carry-forward receivable to include in buyer outstanding">
                    <Input name="outstandingOpeningBalance" type="number" step="0.01" min="0" placeholder="0.00" />
                  </FormGroup>

                  <FormGroup label="Status">
                    <SearchableSelect
                      name="isActive"
                      options={statusOptions}
                      placeholder="Select status"
                    />
                  </FormGroup>
                </div>
              </FormSection>
            </Card>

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
                  {isEditing ? 'Update Buyer' : 'Create Buyer'}
                </Button>
              </div>
            </FormActions>
          </>
        )}
      </Form>
    </div>
  );
};

export default CustomerFormPage;
