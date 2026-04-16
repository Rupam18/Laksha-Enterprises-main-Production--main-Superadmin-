/**
 * Sales Form Page
 * Form for creating/editing sales
 */

import React, { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { Card, Button, Input as CommonInput, LoadingSpinner } from '../../components/common';
import { FormGroup, SearchableSelect } from '../../components/forms';
import salesApi from '../../services/api/salesApi';
import customerApi from '../../services/api/customerApi';
import useCustomer from '../../hooks/useCustomer';

const SalesForm = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const preselectedCustomer = location.state?.preselectedCustomer;

  const [submitting, setSubmitting] = useState(false);
  const [form, setForm] = useState({
    customerId: preselectedCustomer?.id || '',
    vehicleId: '',
    saleDate: new Date().toISOString().slice(0, 10),
    quantity: '',
    weight: '',
    rate: '',
    actualRate: '',
    mortalityAtCustomer: 0,
  });

  const handleChange = (key, val) => setForm(prev => ({ ...prev, [key]: val }));

  const handleSubmit = async () => {
    if (!form.customerId || !form.quantity || !form.rate) return;
    try {
      setSubmitting(true);
      await salesApi.createSale({
        customerId: Number(form.customerId),
        vehicleId: form.vehicleId ? Number(form.vehicleId) : undefined,
        saleDate: form.saleDate, // let API helper normalize
        quantity: Number(form.quantity),
        weight: form.weight ? Number(form.weight) : 0,
        rate: Number(form.rate),
        actualRate: form.actualRate ? Number(form.actualRate) : undefined,
        mortalityAtCustomer: form.mortalityAtCustomer ? Number(form.mortalityAtCustomer) : 0,
      });
      navigate('/sales');
    } catch (e) {
      // eslint-disable-next-line no-console
      console.error('Failed to create sale', e);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold text-gray-900 mb-6">New Sale</h1>
      <Card>
        <div className="px-6 py-4 space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <FormGroup label="Customer">
              <CommonInput
                name="customerId"
                placeholder="Customer ID"
                value={form.customerId}
                onChange={e => handleChange('customerId', e.target.value)}
              />
            </FormGroup>
            <FormGroup label="Vehicle ID (optional)">
              <CommonInput
                name="vehicleId"
                placeholder="Vehicle ID"
                value={form.vehicleId}
                onChange={e => handleChange('vehicleId', e.target.value)}
              />
            </FormGroup>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            <FormGroup label="Sale Date">
              <CommonInput
                type="date"
                value={form.saleDate}
                onChange={e => handleChange('saleDate', e.target.value)}
              />
            </FormGroup>
            <FormGroup label="Quantity">
              <CommonInput
                type="number"
                value={form.quantity}
                onChange={e => handleChange('quantity', e.target.value)}
                placeholder="0"
                min="0"
              />
            </FormGroup>
            <FormGroup label="Total Weight (kg)">
              <CommonInput
                type="number"
                value={form.weight}
                onChange={e => handleChange('weight', e.target.value)}
                placeholder="0.00"
                min="0"
                step="0.01"
              />
            </FormGroup>
            <FormGroup label="Rate (₹/kg)">
              <CommonInput
                type="number"
                value={form.rate}
                onChange={e => handleChange('rate', e.target.value)}
                placeholder="0.00"
                min="0"
                step="0.01"
              />
            </FormGroup>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            <FormGroup label="Actual Rate (₹/kg)">
              <CommonInput
                type="number"
                value={form.actualRate}
                onChange={e => handleChange('actualRate', e.target.value)}
                placeholder="0.00"
                min="0"
                step="0.01"
              />
            </FormGroup>
            <FormGroup label="Mortality (units)">
              <CommonInput
                type="number"
                value={form.mortalityAtCustomer}
                onChange={e => handleChange('mortalityAtCustomer', e.target.value)}
                placeholder="0"
                min="0"
              />
            </FormGroup>
            <FormGroup label="Profit (₹)">
              <div className="mt-1 p-2 bg-gray-50 rounded-md border">
                <span className="text-lg font-semibold text-gray-900">
                  {(() => {
                    const weight = Number(form.weight) || 0;
                    const rate = Number(form.rate) || 0;
                    const actualRate = Number(form.actualRate) || 0;
                    if (weight > 0 && rate > 0 && actualRate > 0) {
                      const saleAmount = weight * rate;
                      const actualAmount = weight * actualRate;
                      const profit = saleAmount - actualAmount;
                      return `₹${profit.toFixed(2)}`;
                    }
                    return '₹0.00';
                  })()}
                </span>
              </div>
            </FormGroup>
          </div>

          <div className="flex justify-end">
            <Button variant="primary" onClick={handleSubmit} disabled={submitting}>
              {submitting ? 'Saving...' : 'Save Sale'}
            </Button>
          </div>
        </div>
      </Card>
    </div>
  );
};

export default SalesForm;
