import React, { useState } from 'react';
import PropTypes from 'prop-types';
import { Button, Input, Select, Card } from '../common';
import vendorPaymentApi from '../../services/api/vendorPaymentApi';

const VendorPaymentForm = ({ vendorId, onSuccess, onCancel, className = '' }) => {
  const [formData, setFormData] = useState({
    vendorId: vendorId ? Number(vendorId) : '',
    paymentDate: new Date().toISOString().split('T')[0],
    paymentAmount: '',
    paymentMode: '',
    referenceNumber: '',
    remarks: ''
  });
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});

  const paymentModeOptions = [
    { value: 'CASH', label: 'Cash' },
    { value: 'BANK_TRANSFER', label: 'Bank Transfer' },
    { value: 'CHEQUE', label: 'Cheque' },
    { value: 'UPI', label: 'UPI' },
    { value: 'CARD', label: 'Card' },
    { value: 'OTHER', label: 'Other' }
  ];

  const handleInputChange = (field, value) => {
    if (field === 'vendorId') {
      value = value === '' ? '' : Number(value);
    }
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
    
    // Clear error when user starts typing
    if (errors[field]) {
      setErrors(prev => ({
        ...prev,
        [field]: ''
      }));
    }
  };

  const validateForm = () => {
    const newErrors = {};

    if (!formData.paymentAmount || formData.paymentAmount <= 0) {
      newErrors.paymentAmount = 'Payment amount is required and must be greater than 0';
    }

    if (!formData.paymentMode) {
      newErrors.paymentMode = 'Payment mode is required';
    }

    if (!formData.paymentDate) {
      newErrors.paymentDate = 'Payment date is required';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }

    setLoading(true);
    try {
      const vendorIdNum = Number(vendorId ?? formData.vendorId);
      const paymentData = {
        vendorId: vendorIdNum,
        paymentAmount: parseFloat(formData.paymentAmount),
        paymentMode: formData.paymentMode,
        referenceNumber: formData.referenceNumber,
        remarks: formData.remarks,
        // Send LocalDateTime without timezone to match backend expectations
        paymentDate: `${formData.paymentDate}T00:00:00`
      };

      await vendorPaymentApi.createVendorPayment(paymentData);
      
      if (onSuccess) {
        onSuccess();
      }
      
      // Reset form
      setFormData({
        vendorId: vendorId ? Number(vendorId) : '',
        paymentDate: new Date().toISOString().split('T')[0],
        paymentAmount: '',
        paymentMode: '',
        referenceNumber: '',
        remarks: ''
      });
    } catch (error) {
      console.error('Error creating vendor payment:', error);
      setErrors({ submit: 'Failed to record payment. Please try again.' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card className={`p-6 ${className}`}>
      <div className="mb-6">
        <h3 className="text-lg font-medium text-gray-900">Record Payment</h3>
        <p className="text-sm text-gray-600">Record a payment for this vendor</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <Input
              label="Payment Amount"
              type="number"
              step="0.01"
              min="0"
              value={formData.paymentAmount}
              onChange={(value) => handleInputChange('paymentAmount', value)}
              error={errors.paymentAmount}
              placeholder="Enter payment amount"
              required
            />
          </div>

          <div>
            <Input
              label="Payment Date"
              type="date"
              value={formData.paymentDate}
              onChange={(value) => handleInputChange('paymentDate', value)}
              error={errors.paymentDate}
              required
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <Select
              label="Payment Mode"
              options={paymentModeOptions}
              value={formData.paymentMode}
              onChange={(value) => handleInputChange('paymentMode', value)}
              error={errors.paymentMode}
              placeholder="Select payment mode"
              required
            />
          </div>

          <div>
            <Input
              label="Reference Number"
              value={formData.referenceNumber}
              onChange={(value) => handleInputChange('referenceNumber', value)}
              placeholder="Enter reference number (optional)"
            />
          </div>
        </div>

        <div>
          <Input
            label="Remarks"
            value={formData.remarks}
            onChange={(value) => handleInputChange('remarks', value)}
            placeholder="Enter any remarks (optional)"
            multiline
            rows={3}
          />
        </div>

        {errors.submit && (
          <div className="text-red-600 text-sm">{errors.submit}</div>
        )}

        <div className="flex justify-end space-x-3 pt-4">
          <Button
            type="button"
            variant="outline"
            onClick={onCancel}
            disabled={loading}
          >
            Cancel
          </Button>
          <Button
            type="submit"
            variant="primary"
            loading={loading}
            disabled={loading}
          >
            {loading ? 'Recording...' : 'Record Payment'}
          </Button>
        </div>
      </form>
    </Card>
  );
};

VendorPaymentForm.propTypes = {
  vendorId: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
  onSuccess: PropTypes.func,
  onCancel: PropTypes.func,
  className: PropTypes.string
};

export default VendorPaymentForm;
