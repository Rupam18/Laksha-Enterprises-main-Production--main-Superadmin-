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
import {
  SearchableSelect,
  DatePicker,
  FileUpload,
} from '../../components/forms';

const ExpenseFormPage = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const isEditing = Boolean(id);

  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [initialValues, setInitialValues] = useState({
    date: new Date().toISOString().split('T')[0],
    category: '',
    description: '',
    amount: '',
    vendor: '',
    status: 'pending',
    paymentStatus: 'pending',
    paymentMethod: '',
    receiptNumber: '',
    notes: '',
    taxDeductible: true,
    receiptFiles: [],
  });

  // Mock data for dropdowns
  const categoryOptions = [
    {
      value: 'Feed & Nutrition',
      label: 'Feed & Nutrition',
      description: 'Poultry feed, supplements, and nutrition-related expenses',
    },
    {
      value: 'Veterinary & Healthcare',
      label: 'Veterinary & Healthcare',
      description: 'Veterinary services, medications, and health supplies',
    },
    {
      value: 'Equipment & Maintenance',
      label: 'Equipment & Maintenance',
      description: 'Farm equipment, repairs, and maintenance costs',
    },
    {
      value: 'Utilities',
      label: 'Utilities',
      description: 'Electricity, water, gas, and other utility bills',
    },
    {
      value: 'Labor & Wages',
      label: 'Labor & Wages',
      description: 'Employee wages, benefits, and labor-related costs',
    },
    {
      value: 'Transportation',
      label: 'Transportation',
      description: 'Fuel, vehicle maintenance, and delivery costs',
    },
    {
      value: 'Insurance',
      label: 'Insurance',
      description: 'Farm, livestock, and business insurance premiums',
    },
    {
      value: 'Marketing & Advertising',
      label: 'Marketing & Advertising',
      description: 'Promotional materials, advertising, and marketing costs',
    },
    {
      value: 'Office & Administrative',
      label: 'Office & Administrative',
      description: 'Office supplies, software, and administrative expenses',
    },
    {
      value: 'Other',
      label: 'Other',
      description: 'Miscellaneous expenses not covered by other categories',
    },
  ];

  const statusOptions = [
    { value: 'pending', label: 'Pending Approval' },
    { value: 'approved', label: 'Approved' },
    { value: 'rejected', label: 'Rejected' },
  ];

  const paymentStatusOptions = [
    { value: 'pending', label: 'Pending Payment' },
    { value: 'paid', label: 'Paid' },
    { value: 'cancelled', label: 'Cancelled' },
  ];

  const paymentMethodOptions = [
    { value: 'cash', label: 'Cash' },
    { value: 'check', label: 'Check' },
    { value: 'bank_transfer', label: 'Bank Transfer' },
    { value: 'credit_card', label: 'Credit Card' },
    { value: 'debit_card', label: 'Debit Card' },
    { value: 'online_payment', label: 'Online Payment' },
  ];

  // Load expense data if editing
  useEffect(() => {
    if (isEditing) {
      setLoading(true);
      // Simulate API call to fetch expense data
      setTimeout(() => {
        setInitialValues({
          date: '2024-01-15',
          category: 'Feed & Nutrition',
          description: 'Premium poultry feed - 50 bags',
          amount: '1250.00',
          vendor: 'Feed Supply Co.',
          status: 'approved',
          paymentStatus: 'paid',
          paymentMethod: 'bank_transfer',
          receiptNumber: 'REC-2024-001',
          notes:
            'Monthly feed supply for organic chickens. High-quality feed for better egg production.',
          taxDeductible: true,
          receiptFiles: [
            {
              id: '1',
              name: 'receipt-001.pdf',
              size: 245760,
              type: 'application/pdf',
              url: '/mock/receipt-001.pdf',
            },
          ],
        });
        setLoading(false);
      }, 1000);
    }
  }, [isEditing]);

  // Validation schema
  const validationSchema = {
    date: combineValidators(validators.required('Expense date is required')),
    category: combineValidators(
      validators.required('Please select an expense category')
    ),
    description: combineValidators(
      validators.required('Description is required'),
      validators.minLength(5, 'Description must be at least 5 characters')
    ),
    amount: combineValidators(
      validators.required('Amount is required'),
      validators.number('Amount must be a valid number'),
      validators.min(0.01, 'Amount must be greater than 0')
    ),
    vendor: combineValidators(validators.required('Vendor is required')),
    status: combineValidators(
      validators.required('Please select expense status')
    ),
    paymentStatus: combineValidators(
      validators.required('Please select payment status')
    ),
  };

  const handleSubmit = async formData => {
    setSubmitting(true);

    try {
      console.log('Submitting expense:', formData);

      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 2000));

      // Navigate back to list
      navigate('/expenses');
    } catch (error) {
      console.error('Error submitting expense:', error);
    } finally {
      setSubmitting(false);
    }
  };

  const handleCancel = () => {
    navigate('/expenses');
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-96">
        <LoadingSpinner size="lg" text="Loading expense data..." />
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Header */}
      <div className="border-b border-gray-200 pb-4">
        <h1 className="text-2xl font-bold text-gray-900">
          {isEditing ? 'Edit Expense' : 'New Expense'}
        </h1>
        <p className="mt-2 text-gray-600">
          {isEditing
            ? 'Update expense information and details'
            : 'Record a new business expense and track its impact on profitability'}
        </p>
      </div>

      <Form
        initialValues={initialValues}
        validationSchema={validationSchema}
        onSubmit={handleSubmit}
        className="space-y-6"
      >
        {({ values }) => (
          <>
            {/* Basic Information */}
            <Card>
              <FormSection
                title="Expense Information"
                description="Basic details about the expense transaction"
              >
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <FormGroup label="Expense Date" required>
                    <DatePicker
                      name="date"
                      placeholder="Select expense date"
                      maxDate={new Date().toISOString().split('T')[0]}
                    />
                  </FormGroup>

                  <FormGroup label="Category" required>
                    <SearchableSelect
                      name="category"
                      options={categoryOptions}
                      placeholder="Select expense category"
                      searchable
                      renderOption={option => (
                        <div>
                          <div className="font-medium">{option.label}</div>
                          <div className="text-sm text-gray-500">
                            {option.description}
                          </div>
                        </div>
                      )}
                    />
                  </FormGroup>

                  <FormGroup
                    label="Amount"
                    required
                    helpText="Enter the expense amount in USD"
                  >
                    <Input
                      name="amount"
                      type="number"
                      placeholder="0.00"
                      min="0.01"
                      step="0.01"
                    />
                  </FormGroup>

                  <FormGroup
                    label="Vendor"
                    required
                    helpText="Company or person paid"
                  >
                    <Input name="vendor" placeholder="Enter vendor name" />
                  </FormGroup>
                </div>

                <FormGroup
                  label="Description"
                  required
                  helpText="Detailed description of the expense"
                >
                  <textarea
                    name="description"
                    rows={3}
                    className="block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 sm:text-sm text-gray-900 bg-white"
                    placeholder="Enter a detailed description of the expense..."
                  />
                </FormGroup>
              </FormSection>
            </Card>

            {/* Status and Payment */}
            <Card>
              <FormSection
                title="Status & Payment Information"
                description="Approval status and payment details"
              >
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <FormGroup label="Expense Status" required>
                    <SearchableSelect
                      name="status"
                      options={statusOptions}
                      placeholder="Select expense status"
                    />
                  </FormGroup>

                  <FormGroup label="Payment Status" required>
                    <SearchableSelect
                      name="paymentStatus"
                      options={paymentStatusOptions}
                      placeholder="Select payment status"
                    />
                  </FormGroup>

                  <FormGroup
                    label="Payment Method"
                    helpText="How was this expense paid?"
                  >
                    <SearchableSelect
                      name="paymentMethod"
                      options={paymentMethodOptions}
                      placeholder="Select payment method"
                    />
                  </FormGroup>

                  <FormGroup
                    label="Receipt Number"
                    helpText="Receipt or invoice number"
                  >
                    <Input
                      name="receiptNumber"
                      placeholder="Enter receipt number"
                    />
                  </FormGroup>
                </div>
              </FormSection>
            </Card>

            {/* Tax Information */}
            <Card>
              <FormSection
                title="Tax Information"
                description="Tax deductibility and related details"
              >
                <FormGroup>
                  <label className="flex items-center">
                    <input
                      type="checkbox"
                      name="taxDeductible"
                      checked={values.taxDeductible}
                      className="rounded border-gray-300 text-blue-600 shadow-sm focus:border-blue-300 focus:ring focus:ring-blue-200 focus:ring-opacity-50"
                    />
                    <span className="ml-2 text-sm text-gray-700">
                      This expense is tax deductible
                    </span>
                  </label>
                  <p className="mt-1 text-xs text-gray-500">
                    Check this box if this expense can be deducted from business
                    taxes. Consult with your tax advisor if unsure.
                  </p>
                </FormGroup>

                {/* Tax Deductibility Information */}
                <div className="mt-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
                  <h4 className="text-sm font-medium text-blue-900 mb-2">
                    Tax Deductibility Guidelines
                  </h4>
                  <div className="text-sm text-blue-800 space-y-1">
                    <p>
                      <strong>Generally Deductible:</strong> Feed, veterinary
                      care, equipment, utilities, labor, insurance
                    </p>
                    <p>
                      <strong>Partially Deductible:</strong> Vehicle expenses
                      (business use only), home office expenses
                    </p>
                    <p>
                      <strong>Not Deductible:</strong> Personal expenses, fines,
                      political contributions
                    </p>
                    <p className="text-xs text-blue-600 mt-2">
                      <strong>Note:</strong> Always consult with a qualified tax
                      professional for specific guidance.
                    </p>
                  </div>
                </div>
              </FormSection>
            </Card>

            {/* Receipt Attachments */}
            <Card>
              <FormSection
                title="Receipt & Documentation"
                description="Upload receipts and supporting documents"
              >
                <FormGroup
                  label="Receipt Files"
                  helpText="Upload receipts, invoices, or supporting documents (max 5MB each)"
                >
                  <FileUpload
                    name="receiptFiles"
                    accept=".pdf,.jpg,.jpeg,.png,.doc,.docx"
                    multiple
                    maxSize={5 * 1024 * 1024}
                    maxFiles={5}
                  />
                </FormGroup>
              </FormSection>
            </Card>

            {/* Additional Notes */}
            <Card>
              <FormSection
                title="Additional Information"
                description="Notes and additional details about the expense"
              >
                <FormGroup
                  label="Notes"
                  helpText="Additional notes or comments about this expense"
                >
                  <textarea
                    name="notes"
                    rows={4}
                    className="block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 sm:text-sm text-gray-900 bg-white"
                    placeholder="Enter any additional notes..."
                  />
                </FormGroup>
              </FormSection>
            </Card>

            {/* Expense Impact Preview */}
            {values.amount && (
              <Card>
                <FormSection
                  title="Expense Impact Analysis"
                  description="How this expense affects your business profitability"
                >
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="bg-red-50 border border-red-200 rounded-lg p-4 text-center">
                      <p className="text-2xl font-bold text-red-600">
                        -${parseFloat(values.amount || 0).toFixed(2)}
                      </p>
                      <p className="text-sm text-red-700 mt-1">
                        Direct Profit Impact
                      </p>
                    </div>

                    {values.taxDeductible && (
                      <div className="bg-green-50 border border-green-200 rounded-lg p-4 text-center">
                        <p className="text-2xl font-bold text-green-600">
                          ~${(parseFloat(values.amount || 0) * 0.25).toFixed(2)}
                        </p>
                        <p className="text-sm text-green-700 mt-1">
                          Est. Tax Savings (25%)
                        </p>
                      </div>
                    )}

                    <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 text-center">
                      <p className="text-2xl font-bold text-blue-600">
                        -$
                        {(
                          parseFloat(values.amount || 0) *
                          (values.taxDeductible ? 0.75 : 1.0)
                        ).toFixed(2)}
                      </p>
                      <p className="text-sm text-blue-700 mt-1">
                        Net Impact After Tax
                      </p>
                    </div>
                  </div>

                  <div className="mt-4 p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
                    <p className="text-sm text-yellow-800">
                      <strong>Note:</strong> Tax savings are estimated based on
                      a 25% tax rate. Actual savings may vary based on your tax
                      situation. Consult your tax advisor for accurate
                      calculations.
                    </p>
                  </div>
                </FormSection>
              </Card>
            )}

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
                  {isEditing ? 'Update Expense' : 'Create Expense'}
                </Button>
              </div>
            </FormActions>
          </>
        )}
      </Form>
    </div>
  );
};

export default ExpenseFormPage;
