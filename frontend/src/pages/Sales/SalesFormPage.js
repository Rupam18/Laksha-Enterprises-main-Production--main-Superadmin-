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
import { SearchableSelect, DatePicker } from '../../components/forms';
import useSales from '../../hooks/useSales';
import useCustomer from '../../hooks/useCustomer';
import vehicleApi from '../../services/api/vehicleApi';
import salePaymentApi from '../../services/api/salePaymentApi';

const SalesFormPage = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const isEditing = Boolean(id);

  const { loadSale, createSale, updateSale, currentSale } = useSales();
  const { customers, loadCustomers } = useCustomer();
  const [vehicles, setVehicles] = useState([]);

  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [initialValues, setInitialValues] = useState({
    customerId: '',
    saleDate: (() => {
      const today = new Date();
      const year = today.getFullYear();
      const month = String(today.getMonth() + 1).padStart(2, '0');
      const day = String(today.getDate()).padStart(2, '0');
      return `${year}-${month}-${day}`;
    })(),
    quantity: '',
    ratePerUnit: '',
    actualRate: '',
    totalWeight: '',
    avgWeightPerItem: '',
    mortalityCount: '',
    paymentMethod: '',
    paymentStatus: 'PENDING',
    notes: '',
  });

  // Load customers from API
  useEffect(() => {
    loadCustomers();
  }, [loadCustomers]);

  // Load vehicles from API
  useEffect(() => {
    const fetchVehicles = async () => {
      try {
        const res = await vehicleApi.getAll();
        const list = res?.data ?? [];
        setVehicles(list);
      } catch (e) {
        console.error('Error loading vehicles', e);
        setVehicles([]);
      }
    };
    fetchVehicles();
  }, []);

  // Transform customers data for dropdown
  // Wholesale form should show WHOLESALER buyers only
  const customerOptions = customers
    .filter(customer => String(customer?.buyerType) === 'WHOLESALER')
    .map(customer => ({
    value: customer.id,
    label: customer.name,
    description: customer.contactPerson ? `Contact: ${customer.contactPerson}` : '',
    creditLimit: customer.creditLimit || 0,
    outstandingBalance: customer.outstandingBalance || 0,
  }));

  const vehicleOptions = vehicles.map(v => ({
    value: v.id,
    label: `${v.vehicleNumber}`,
    description: v.driverName ? `Driver: ${v.driverName}` : '',
  }));

  // Align to backend PaymentMode enum: CASH, ONLINE, BANK_TRANSFER, UPI
  const paymentMethodOptions = [
    { value: 'CASH', label: 'Cash' },
    { value: 'ONLINE', label: 'Online' },
    { value: 'BANK_TRANSFER', label: 'Bank Transfer' },
    { value: 'UPI', label: 'UPI' },
  ];

  const paymentStatusOptions = [
    { value: 'PENDING', label: 'Pending' },
    { value: 'PAID', label: 'Paid' },
    { value: 'PARTIAL', label: 'Partially Paid' },
  ];

  const statusOptions = [
    { value: 'pending', label: 'Pending' },
    { value: 'confirmed', label: 'Confirmed' },
    { value: 'delivered', label: 'Delivered' },
    { value: 'completed', label: 'Completed' },
    { value: 'cancelled', label: 'Cancelled' },
  ];

  // Load sale data if editing
  useEffect(() => {
    if (isEditing && id) {
      setLoading(true);
      loadSale(id)
        .then(sale => {
          if (sale) {
            setInitialValues({
              customerId: sale.customerId || '',
              saleDate: sale.saleDate ? (() => {
                // Handle different date formats from backend
                if (typeof sale.saleDate === 'string') {
                  if (sale.saleDate.match(/^\d{4}-\d{2}-\d{2}$/)) {
                    return sale.saleDate;
                  } else {
                    const date = new Date(sale.saleDate);
                    if (!isNaN(date.getTime())) {
                      const year = date.getFullYear();
                      const month = String(date.getMonth() + 1).padStart(2, '0');
                      const day = String(date.getDate()).padStart(2, '0');
                      return `${year}-${month}-${day}`;
                    }
                  }
                }
                return '';
              })() : '',
              quantity: sale.quantity ?? '',
              ratePerUnit: sale.ratePerUnit ?? '',
              actualRate: sale.actualRate ?? '',
              totalWeight: sale.totalWeight ?? '',
              avgWeightPerItem: sale.avgWeightPerItem ?? '',
              mortalityCount: sale.mortalityCount ?? '',
              paymentMethod: sale.paymentMethod ?? '',
              paymentStatus: sale.paymentStatus || 'PENDING',
              notes: sale.notes ?? '',
              vehicleId: sale.vehicleId ?? '',
            });
          }
        })
        .catch(error => {
          console.error('Error loading sale:', error);
        })
        .finally(() => {
          setLoading(false);
        });
    }
  }, [isEditing, id, loadSale]);

  // Validation schema
  const validationSchema = {
    customerId: combineValidators(
      validators.required('Please select a customer')
    ),
    saleDate: combineValidators(validators.required('Sale date is required')),
    quantity: combineValidators(
      validators.required('Quantity is required'),
      validators.number('Quantity must be a valid number'),
      validators.min(1, 'Quantity must be at least 1')
    ),
    ratePerUnit: combineValidators(
      validators.required('Rate per unit is required'),
      validators.number('Rate per unit must be a valid number'),
      validators.min(0.01, 'Rate per unit must be greater than 0')
    ),
    actualRate: combineValidators(
      validators.number('Actual rate must be a valid number'),
      validators.min(0, 'Actual rate must be positive')
    ),
    totalWeight: combineValidators(
      validators.number('Total weight must be a valid number'),
      validators.min(0, 'Total weight must be positive')
    ),
    mortalityCount: combineValidators(
      validators.number('Mortality count must be a valid number'),
      validators.min(0, 'Mortality count must be positive')
    ),
    vehicleId: combineValidators(),
    paymentMethod: combineValidators(
      validators.required('Please select a payment method')
    ),
    paymentStatus: combineValidators(
      validators.required('Please select payment status')
    ),
    status: combineValidators(validators.required('Please select sale status')),
    initialPaymentAmount: combineValidators(
      validators.number('Amount must be a valid number'),
      validators.min(0, 'Amount must be positive')
    ),
  };

  // Calculate total amount (weight-based revenue)
  const calculateTotalAmount = formValues => {
    const totalWeight = parseFloat(formValues.totalWeight) || 0;
    const unitPrice = parseFloat(formValues.ratePerUnit) || 0; // rate per kg

    const totalAmount = totalWeight * unitPrice; // revenue based on weight

    return {
      totalAmount: totalAmount.toFixed(2),
    };
  };

  const handleSubmit = async formData => {
    setSubmitting(true);

    try {
      // Calculate total amount using live values
      const wNum = parseFloat(formData.totalWeight) || 0;
      const rateNum = parseFloat(formData.ratePerUnit) || 0;
      
      const totalAmount = wNum * rateNum;

      const submitData = { 
        ...formData, 
        totalAmount: totalAmount.toFixed(2)
      };

      console.log('Submitting sale:', submitData);

      let createdSale = null;
      if (isEditing) {
        createdSale = await updateSale(id, submitData);
      } else {
        createdSale = await createSale(submitData);
      }

      // If initial payment provided, create sale payment
      const saleId = createdSale?.data?.id || createdSale?.id || id;
      const amount = Number(formData.initialPaymentAmount || 0);
      if (saleId && amount > 0) {
        await salePaymentApi.createPayment({
          saleId,
          paymentDate: `${formData.saleDate}T00:00:00`,
          paymentAmount: amount,
          paymentMode: formData.initialPaymentMode || 'CASH',
          referenceNumber: formData.initialPaymentRef || '',
          remarks: formData.initialPaymentRemarks || 'Initial payment at sale creation',
        });
      }

      // Navigate back to list
      navigate('/sales');
    } catch (error) {
      console.error('Error submitting sale:', error);
    } finally {
      setSubmitting(false);
    }
  };

  const handleCancel = () => {
    navigate('/sales');
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-96">
        <LoadingSpinner size="lg" text="Loading sale data..." />
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Header */}
      <div className="border-b border-gray-200 pb-4">
        <h1 className="text-2xl font-bold text-gray-900">
          {isEditing ? 'Edit Sale' : 'New Sale'}
        </h1>
        <p className="mt-2 text-gray-600">
          {isEditing
            ? 'Update sale information and profit calculations'
            : 'Record a new poultry sale transaction with automatic profit calculation'}
        </p>
      </div>

      <Form
        initialValues={initialValues}
        validationSchema={validationSchema}
        onSubmit={handleSubmit}
        className="space-y-6"
      >
        {({ values, setFieldValue }) => {
          // Auto-calculate total amount when relevant fields change
          const handleFieldChange = (fieldName, value) => {
            const newValues = { ...values, [fieldName]: value };
            // Persist the changed field value
            setFieldValue(fieldName, value);
            // Recalculate total amount whenever relevant fields change
            const metrics = calculateTotalAmount(newValues);
            setFieldValue('totalAmount', metrics.totalAmount);
          };

          const selectedCustomer = customerOptions.find(
            c => c.value === values.customerId
          );

          // Live computed displays (weight-based)
          const qNum = parseFloat(values.quantity) || 0;
          const wNum = parseFloat(values.totalWeight) || 0;
          const rateNum = parseFloat(values.ratePerUnit) || 0;
          const actualRateNum = parseFloat(values.actualRate) || 0;
          const avgWeight = qNum > 0 && wNum > 0 ? (wNum / qNum) : 0;
          const saleAmount = wNum * rateNum;
          const actualAmount = wNum * actualRateNum;
          const profit = actualRateNum > 0 ? (saleAmount - actualAmount) : 0;
          const initialPaid = parseFloat(values.initialPaymentAmount) || 0;
          const balanceAmount = Math.max(saleAmount - initialPaid, 0);

          return (
            <>
              {/* Customer Information */}
              <Card>
                <FormSection
                  title="Customer Information"
                  description="Select customer and view their account details"
                >
                  <div className="space-y-6">
                    <FormGroup label="Customer" required>
                      <SearchableSelect
                        name="customerId"
                        options={customerOptions}
                        placeholder="Select a customer"
                        searchable
                      />
                    </FormGroup>

                    {/* Customer details panel removed */}

                    <FormGroup label="Sale Date" required>
                      <DatePicker
                        name="saleDate"
                        value={values.saleDate}
                        onChange={v => {
                          if (v) {
                            // Handle different date formats properly
                            let dateStr = '';
                            if (typeof v === 'string') {
                              if (v.match(/^\d{4}-\d{2}-\d{2}$/)) {
                                dateStr = v;
                              } else {
                                const date = new Date(v);
                                if (!isNaN(date.getTime())) {
                                  const year = date.getFullYear();
                                  const month = String(date.getMonth() + 1).padStart(2, '0');
                                  const day = String(date.getDate()).padStart(2, '0');
                                  dateStr = `${year}-${month}-${day}`;
                                }
                              }
                            } else if (v instanceof Date) {
                              const year = v.getFullYear();
                              const month = String(v.getMonth() + 1).padStart(2, '0');
                              const day = String(v.getDate()).padStart(2, '0');
                              dateStr = `${year}-${month}-${day}`;
                            }
                            setFieldValue('saleDate', dateStr);
                          }
                        }}
                        placeholder="Select sale date"
                        maxDate={(() => {
                          const today = new Date();
                          const year = today.getFullYear();
                          const month = String(today.getMonth() + 1).padStart(2, '0');
                          const day = String(today.getDate()).padStart(2, '0');
                          return `${year}-${month}-${day}`;
                        })()}
                      />
                    </FormGroup>
                  </div>

                  {/* Moved calculations below Vehicle/Quantity section */}
                </FormSection>
              </Card>

              {/* Vehicle, Quantity and Pricing */}
              <Card>
                <FormSection
                  title="Vehicle, Quantity & Pricing"
                  description="Select vehicle and enter quantity and pricing details for automatic profit calculation"
                >
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <FormGroup label="Vehicle">
                      <SearchableSelect
                        name="vehicleId"
                        options={vehicleOptions}
                        placeholder="Select a vehicle"
                        searchable
                      />
                    </FormGroup>
                    <FormGroup
                      label="Quantity"
                      required
                      helpText="Number of units sold"
                    >
                      <Input
                        name="quantity"
                        value={values.quantity}
                        type="number"
                        placeholder="Enter quantity"
                        min="1"
                        step="1"
                        onChange={e => handleFieldChange('quantity', e.target.value)}
                      />
                    </FormGroup>

                    <FormGroup
                      label="Total Weight (kg)"
                      helpText="Total weight sold (amount is weight × rate)"
                    >
                      <Input
                        name="totalWeight"
                        value={values.totalWeight}
                        type="number"
                        placeholder="0.00"
                        min="0"
                        step="0.01"
                        onChange={e => handleFieldChange('totalWeight', e.target.value)}
                      />
                    </FormGroup>

                    <FormGroup
                      label="Mortality Count"
                      helpText="Number of dead birds"
                    >
                      <Input
                        name="mortalityCount"
                        value={values.mortalityCount}
                        type="number"
                        placeholder="0"
                        min="0"
                        step="1"
                        onChange={e => handleFieldChange('mortalityCount', e.target.value)}
                      />
                    </FormGroup>

                    <FormGroup
                      label="Rate Per Kg"
                      required
                      helpText="Selling price per kg"
                    >
                      <Input
                        name="ratePerUnit"
                        value={values.ratePerUnit}
                        type="number"
                        placeholder="0.00"
                        min="0.01"
                        step="0.01"
                        onChange={e => handleFieldChange('ratePerUnit', e.target.value)}
                      />
                    </FormGroup>

                    <FormGroup
                      label="Actual Rate Per Kg"
                      helpText="Actual cost price per kg (for profit calculation)"
                    >
                      <Input
                        name="actualRate"
                        value={values.actualRate}
                        type="number"
                        placeholder="0.00"
                        min="0"
                        step="0.01"
                        onChange={e => handleFieldChange('actualRate', e.target.value)}
                      />
                    </FormGroup>

                  </div>
                </FormSection>
              </Card>

              {/* Live weight-based computations (below Vehicle, Quantity & Pricing) */}
              <div className="mt-4 grid grid-cols-1 md:grid-cols-4 gap-4">
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                  <div className="text-blue-700 text-sm font-medium">Avg Weight per Item</div>
                  <div className="text-2xl font-bold text-blue-900">{avgWeight > 0 ? avgWeight.toFixed(3) : '0.000'} kg</div>
                  <div className="text-xs text-blue-600 mt-1">Total Weight ÷ Quantity</div>
                </div>
                <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                  <div className="text-green-700 text-sm font-medium">Sale Amount</div>
                  <div className="text-2xl font-bold text-green-900">₹{Number.isFinite(saleAmount) ? Number(saleAmount).toFixed(2) : '0.00'}</div>
                  <div className="text-xs text-green-600 mt-1">Weight × Rate per kg</div>
                </div>
                <div className={`${profit >= 0 ? 'bg-emerald-50 border-emerald-200' : 'bg-red-50 border-red-200'} border rounded-lg p-4`}>
                  <div className={`${profit >= 0 ? 'text-emerald-700' : 'text-red-700'} text-sm font-medium`}>Profit</div>
                  <div className={`text-2xl font-bold ${profit >= 0 ? 'text-emerald-900' : 'text-red-900'}`}>
                    ₹{Number.isFinite(profit) ? Number(profit).toFixed(2) : '0.00'}
                  </div>
                  <div className={`text-xs ${profit >= 0 ? 'text-emerald-600' : 'text-red-600'} mt-1`}>
                    {actualRateNum > 0 ? 'Sale Amount - Actual Cost' : 'Enter Actual Rate'}
                  </div>
                </div>
                <div className="bg-orange-50 border border-orange-200 rounded-lg p-4">
                  <div className="text-orange-700 text-sm font-medium">Balance Amount</div>
                  <div className="text-2xl font-bold text-orange-900">₹{Number.isFinite(balanceAmount) ? Number(balanceAmount).toFixed(2) : '0.00'}</div>
                  <div className="text-xs text-orange-600 mt-1">Sale Amount - Initial Payment</div>
                </div>
              </div>

              {/* Sale Amount Calculation */}
              <Card>
                <FormSection
                  title="Sale Amount Calculation"
                  description="Automatically calculated total amount"
                >
                  <div className="grid grid-cols-1 md:grid-cols-1 gap-6">
                    <FormGroup
                      label="Total Amount"
                      helpText="Automatically calculated based on weight and rate"
                    >
                      <Input
                        name="totalAmount"
                        type="number"
                        value={saleAmount.toFixed(2)}
                        disabled
                        className="bg-gray-50"
                      />
                    </FormGroup>
                  </div>
                </FormSection>
              </Card>

              {/* Payment Information */}
              <Card>
                <FormSection
                  title="Payment Information"
                  description="Payment method and status details"
                >
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <FormGroup label="Payment Method" required>
                      <SearchableSelect
                        name="paymentMethod"
                        options={paymentMethodOptions}
                        placeholder="Select payment method"
                      />
                    </FormGroup>

                    <FormGroup label="Payment Status" required>
                      <SearchableSelect
                        name="paymentStatus"
                        options={paymentStatusOptions}
                        placeholder="Select payment status"
                      />
                    </FormGroup>

                    <FormGroup label="Initial Payment Amount (₹)">
                      <Input
                        name="initialPaymentAmount"
                        type="number"
                        placeholder="0.00"
                        min="0"
                        step="0.01"
                      />
                    </FormGroup>

                    <FormGroup label="Initial Payment Mode">
                      <SearchableSelect
                        name="initialPaymentMode"
                        options={paymentMethodOptions}
                        placeholder="Select initial payment mode"
                      />
                    </FormGroup>

                    <FormGroup label="Initial Payment Reference">
                      <Input
                        name="initialPaymentRef"
                        placeholder="Ref no / UPI txn id / cheque no"
                      />
                    </FormGroup>

                    <FormGroup label="Initial Payment Remarks">
                      <Input
                        name="initialPaymentRemarks"
                        placeholder="Any remarks for this payment"
                      />
                    </FormGroup>
                  </div>
                </FormSection>
              </Card>

              {/* Status and Notes */}
              <Card>
                <FormSection
                  title="Additional Details"
                  description="Sale status and additional notes"
                >
                  <div className="space-y-6">
                    <FormGroup label="Sale Status" required>
                      <SearchableSelect
                        name="status"
                        options={statusOptions}
                        placeholder="Select sale status"
                      />
                    </FormGroup>

                    <FormGroup
                      label="Notes"
                      helpText="Additional notes or comments about this sale"
                    >
                      <textarea
                        name="notes"
                        rows={4}
                        className="block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 sm:text-sm text-gray-900 bg-white"
                        placeholder="Enter any additional notes..."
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
                    {isEditing ? 'Update Sale' : 'Create Sale'}
                  </Button>
                </div>
              </FormActions>
            </>
          );
        }}
      </Form>
    </div>
  );
};

export default SalesFormPage;
