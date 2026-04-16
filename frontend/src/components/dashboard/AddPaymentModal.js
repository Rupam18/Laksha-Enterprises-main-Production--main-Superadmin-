import React, { useState, useEffect } from 'react';
import { Button, Input, Select, Card } from '../common';
import vendorPaymentApi from '../../services/api/vendorPaymentApi';
import customerPaymentApi from '../../services/api/customerPaymentApi';
import vendorApi from '../../services/api/vendorApi';
import customerApi from '../../services/api/customerApi';

const AddPaymentModal = ({ isOpen, onClose, onSuccess }) => {
  const [loading, setLoading] = useState(false);
  const [vendors, setVendors] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [formData, setFormData] = useState({
    paymentType: 'vendor', // 'vendor' or 'customer'
    entityId: '',
    paymentAmount: '',
    paymentDate: new Date().toISOString().split('T')[0],
    paymentMode: 'Cash',
    referenceNumber: '',
    remarks: ''
  });

  // Load vendors and customers on component mount
  useEffect(() => {
    if (isOpen) {
      loadEntities();
    }
  }, [isOpen]);

  const loadEntities = async () => {
    try {
      const [vendorsResp, customersResp] = await Promise.all([
        vendorApi.getAll().catch(() => ({ data: [] })),
        customerApi.getAll().catch(() => ({ data: [] }))
      ]);

      const vendorsList = vendorsResp?.data || vendorsResp?.responseData || [];
      const customersList = customersResp?.data || customersResp?.responseData || [];

      setVendors(Array.isArray(vendorsList) ? vendorsList : []);
      setCustomers(Array.isArray(customersList) ? customersList : []);
    } catch (error) {
      console.error('Error loading entities:', error);
    }
  };

  const handleInputChange = (field, value) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!formData.entityId || !formData.paymentAmount) {
      alert('Please fill in all required fields');
      return;
    }

    setLoading(true);
    try {
      // Convert date to ISO LocalDateTime format (YYYY-MM-DDTHH:mm:ss)
      const paymentDateTime = `${formData.paymentDate}T00:00:00`;
      
      const paymentData = {
        paymentAmount: Number(formData.paymentAmount.toString()), // Ensure exact number conversion
        paymentDate: paymentDateTime, // Send as LocalDateTime format
        paymentMode: formData.paymentMode,
        referenceNumber: formData.referenceNumber || null,
        remarks: formData.remarks || null
      };

      if (formData.paymentType === 'vendor') {
        paymentData.vendorId = parseInt(formData.entityId);
        await vendorPaymentApi.createVendorPayment(paymentData);
      } else {
        paymentData.customerId = parseInt(formData.entityId);
        await customerPaymentApi.createCustomerPayment(paymentData);
      }

      alert('Payment added successfully!');
      
      // Reset form
      setFormData({
        paymentType: 'vendor',
        entityId: '',
        paymentAmount: '',
        paymentDate: new Date().toISOString().split('T')[0],
        paymentMode: 'Cash',
        referenceNumber: '',
        remarks: ''
      });

      if (onSuccess) onSuccess();
      onClose();
    } catch (error) {
      console.error('Error adding payment:', error);
      
      // Show more specific error message
      let errorMessage = 'Failed to add payment. Please try again.';
      if (error.response?.data?.message) {
        errorMessage = error.response.data.message;
      } else if (error.message) {
        errorMessage = error.message;
      }
      
      alert(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = () => {
    // Reset form
    setFormData({
      paymentType: 'vendor',
      entityId: '',
      paymentAmount: '',
      paymentDate: new Date().toISOString().split('T')[0],
      paymentMode: 'Cash',
      referenceNumber: '',
      remarks: ''
    });
    onClose();
  };

  if (!isOpen) return null;

  const entityOptions = formData.paymentType === 'vendor' 
    ? vendors.map(v => ({ 
        value: v.id, 
        label: v.name || v.vendorName || `Vendor #${v.id}` 
      }))
    : customers.map(c => ({ 
        value: c.id, 
        label: c.name || c.customerName || `Customer #${c.id}` 
      }));

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg shadow-xl max-w-md w-full mx-4 max-h-[90vh] overflow-y-auto">
        <div 
          className="px-6 py-4 border-b border-gray-200"
          style={{ backgroundColor: '#fdbd0a' }}
        >
          <h2 
            className="text-xl font-bold"
            style={{ color: '#601e00' }}
          >
            💰 Add Payment
          </h2>
          <p className="text-sm mt-1" style={{ color: '#601e00' }}>
            Add a payment for vendor or customer
          </p>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {/* Payment Type Selection */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Payment Type *
            </label>
            <Select
              options={[
                { value: 'vendor', label: '📦 Vendor Payment (Payable)' },
                { value: 'customer', label: '💰 Customer Payment (Receivable)' }
              ]}
              value={formData.paymentType}
              onChange={(value) => {
                handleInputChange('paymentType', value);
                handleInputChange('entityId', ''); // Reset entity selection
              }}
              className="w-full"
            />
          </div>

          {/* Entity Selection */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              {formData.paymentType === 'vendor' ? 'Select Vendor' : 'Select Customer'} *
            </label>
            <Select
              options={[
                { value: '', label: `Choose ${formData.paymentType === 'vendor' ? 'Vendor' : 'Customer'}...` },
                ...entityOptions
              ]}
              value={formData.entityId}
              onChange={(value) => handleInputChange('entityId', value)}
              className="w-full"
            />
          </div>

          {/* Payment Amount */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Payment Amount (₹) *
            </label>
            <Input
              type="number"
              step="0.01"
              min="0"
              value={formData.paymentAmount}
              onChange={(e) => handleInputChange('paymentAmount', e.target.value)}
              placeholder="0.00"
              className="w-full"
              required
            />
          </div>

          {/* Payment Date */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Payment Date *
            </label>
            <Input
              type="date"
              value={formData.paymentDate}
              onChange={(e) => handleInputChange('paymentDate', e.target.value)}
              className="w-full"
              required
            />
          </div>

          {/* Payment Mode */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Payment Mode *
            </label>
            <Select
              options={[
                { value: 'Cash', label: '💵 Cash' },
                { value: 'Bank Transfer', label: '🏦 Bank Transfer' },
                { value: 'Cheque', label: '📝 Cheque' },
                { value: 'UPI', label: '📱 UPI' },
                { value: 'Card', label: '💳 Card' },
                { value: 'Other', label: '🔄 Other' }
              ]}
              value={formData.paymentMode}
              onChange={(value) => handleInputChange('paymentMode', value)}
              className="w-full"
            />
          </div>

          {/* Reference Number */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Reference Number
            </label>
            <Input
              type="text"
              value={formData.referenceNumber}
              onChange={(e) => handleInputChange('referenceNumber', e.target.value)}
              placeholder="Transaction ID, Cheque No., etc."
              className="w-full"
            />
          </div>

          {/* Remarks */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Remarks
            </label>
            <textarea
              value={formData.remarks}
              onChange={(e) => handleInputChange('remarks', e.target.value)}
              placeholder="Additional notes..."
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-yellow-500 focus:border-yellow-500 resize-none"
              rows="3"
            />
          </div>

          {/* Action Buttons */}
          <div className="flex gap-3 pt-4">
            <Button
              type="button"
              variant="outline"
              onClick={handleCancel}
              className="flex-1"
              disabled={loading}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              className="flex-1"
              style={{ 
                backgroundColor: '#fdbd0a', 
                color: '#601e00',
                borderColor: '#601e00'
              }}
              disabled={loading}
            >
              {loading ? 'Adding...' : 'Add Payment'}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AddPaymentModal;