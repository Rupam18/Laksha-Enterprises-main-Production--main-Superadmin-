import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Card, Button, Input as CommonInput, LoadingSpinner } from '../../components/common';
import { FormGroup, SearchableSelect } from '../../components/forms';
import retailSalesApi from '../../services/api/retailSalesApi';
import purchaseApi from '../../services/api/purchaseApi';
import vendorApi from '../../services/api/vendorApi';
import vehicleApi from '../../services/api/vehicleApi';
import useCustomer from '../../hooks/useCustomer';
import PurchaseSelector from '../../components/features/sales/PurchaseSelector';
import PurchaseDisplayTable from '../../components/features/sales/PurchaseDisplayTable';

const RetailSalesFormPage = () => {
  const navigate = useNavigate();
  const { customers, loadCustomers } = useCustomer();
  const { id } = useParams();
  const [submitting, setSubmitting] = useState(false);
  
  // Purchase management state
  const [selectedPurchase, setSelectedPurchase] = useState(null);
  const [showPurchaseForm, setShowPurchaseForm] = useState(false);
  const [vendors, setVendors] = useState([]);
  const [vehicles, setVehicles] = useState([]);
  
  const [form, setForm] = useState({
    customerId: '',
    purchaseId: '',
    saleDate: (() => {
      const today = new Date();
      const year = today.getFullYear();
      const month = String(today.getMonth() + 1).padStart(2, '0');
      const day = String(today.getDate()).padStart(2, '0');
      return `${year}-${month}-${day}`;
    })(),
    quantity: '',
    totalWeight: '',
    paperRate: '',
    minusRate: '',
    lifRate: '',
    paidAmount: '',
    useSpecialCalculation: false,
  });
  // Helper function to parse minus rate with + functionality
  const parseMinusRate = (minusRateStr) => {
    if (!minusRateStr) return { value: 0, isAddition: false };
    
    const str = String(minusRateStr).trim();
    if (str.endsWith('+')) {
      // Remove the + and parse the number
      const value = parseFloat(str.slice(0, -1)) || 0;
      return { value, isAddition: true };
    } else {
      // Normal minus rate (subtract from paper rate)
      const value = parseFloat(str) || 0;
      return { value, isAddition: false };
    }
  };

  // New calculations as requested
  const paperRateNum = Number(form.paperRate || 0);
  const lifRateNum = Number(form.lifRate || 0);
  const weightNum = Number(form.totalWeight || 0);
  
  // Parse minus rate with + functionality
  const minusRateParsed = parseMinusRate(form.minusRate);
  
  // Auto-calculated fields with + functionality
  const actualRate = minusRateParsed.isAddition 
    ? paperRateNum + minusRateParsed.value  // Add if ends with +
    : paperRateNum - minusRateParsed.value; // Subtract normally
  
  // Calculate amount based on special calculation checkbox
  let amount, lifAmount;
  if (form.useSpecialCalculation) {
    // Special calculation: 35% deduction from weight
    const newWeight = weightNum - (weightNum * 0.35);
    amount = newWeight * actualRate;
    lifAmount = weightNum * lifRateNum; // Original weight for LIF
  } else {
    // Normal calculation
    amount = actualRate * weightNum;
    lifAmount = lifRateNum * weightNum;
  }
  
  const difference = amount - lifAmount;
  
  // Keep existing calculations for backward compatibility
  const effectiveRate = Math.max(Number(form.minusRate || 0), 0);
  const baseQty = Number(form.totalWeight || 0);
  const liveTotal = baseQty * effectiveRate;
  const liveProfit = liveTotal - (lifRateNum * baseQty);

  const handleChange = (key, val) => setForm(prev => ({ ...prev, [key]: val }));

  useEffect(() => {
    // Ensure only RETAILER buyers are loaded/displayed
    loadCustomers();
    loadVendorsAndVehicles();
  }, [loadCustomers]);

  const loadVendorsAndVehicles = async () => {
    try {
      const [vendorsResp, vehiclesResp] = await Promise.all([
        vendorApi.getAll(),
        vehicleApi.getAll()
      ]);
      setVendors(vendorsResp.data || []);
      setVehicles(vehiclesResp.data || []);
    } catch (error) {
      console.error('Error loading vendors and vehicles:', error);
    }
  };

  useEffect(() => {
    const load = async () => {
      if (!id) return;
      const resp = await retailSalesApi.getById(id);
      const s = resp?.data || resp;
      const toInputDate = (v) => {
        if (!v) return '';
        try {
          if (Array.isArray(v)) {
            const [y, m, d] = v;
            if (y && m && d) {
              const pad = (n) => String(n).padStart(2, '0');
              return `${y}-${pad(m)}-${pad(d)}`;
            }
          }
          // Strip timezone or millis if present then format
          const str = String(v).replace(/Z$/, '').replace(/\..*$/, '');
          if (/^\d{4}-\d{2}-\d{2}$/.test(str)) return str;
          const d = new Date(str);
          if (!isNaN(d)) return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0,10);
        } catch (_) {}
        return '';
      };
      setForm({
        customerId: s.customerId || '',
        purchaseId: s.purchaseId || '',
        saleDate: toInputDate(s.saleDate),
        quantity: s.quantity || '',
        totalWeight: s.totalWeight || '',
        paperRate: s.paperRate || '',
        minusRate: s.minusRateStr || s.minusRate || '', // Use minusRateStr to preserve + functionality
        lifRate: s.lifRate || '',
        paidAmount: s.paidAmount || '',
        useSpecialCalculation: s.useSpecialCalculation || false,
      });

      // Load purchase if available
      if (s.purchaseId) {
        try {
          const purchaseResp = await purchaseApi.getById(s.purchaseId);
          setSelectedPurchase(purchaseResp.data);
        } catch (error) {
          console.error('Error loading purchase:', error);
        }
      }
    };
    load();
  }, [id]);

  const handleSubmit = async () => {
    // TEST: This alert should show if the new code is loaded
    alert(`TEST: minusRate value is "${form.minusRate}" (type: ${typeof form.minusRate})`);
    
    // Validation
    if (!form.customerId) {
      alert('Please select a customer');
      return;
    }
    
    if (!form.totalWeight || Number(form.totalWeight) <= 0) {
      alert('Please enter a valid total weight');
      return;
    }
    
    if (!form.saleDate) {
      alert('Please select a sale date');
      return;
    }
    
    try {
      setSubmitting(true);
      // Ensure date is in correct format
      let saleDate = form.saleDate;
      if (saleDate && !saleDate.includes('T')) {
        saleDate = `${saleDate}T00:00:00`;
      }
      
      console.log('DEBUG: form.minusRate value =', form.minusRate);
      console.log('DEBUG: typeof form.minusRate =', typeof form.minusRate);
      console.log('DEBUG: minusRateParsed =', minusRateParsed);
      
      const payload = {
        customerId: Number(form.customerId),
        purchaseId: selectedPurchase?.id || null,
        saleDate: saleDate,
        quantity: Number(form.quantity) || 0,
        totalWeight: Number(form.totalWeight),
        paperRate: Number(form.paperRate) || 0,
        minusRate: form.minusRate || '', // Send string to preserve + sign (same as DailySalesPage)
        minusRateStr: form.minusRate || '', // Send string with + if present
        lifRate: Number(form.lifRate) || 0,
        paidAmount: Number(form.paidAmount) || 0,
        useSpecialCalculation: form.useSpecialCalculation || false,
        // New auto-calculated fields
        actualRate: Number.isFinite(actualRate) ? Number(actualRate.toFixed(2)) : 0,
        amount: Number.isFinite(amount) ? Number(amount.toFixed(2)) : 0,
        lifAmount: Number.isFinite(lifAmount) ? Number(lifAmount.toFixed(2)) : 0,
        difference: Number.isFinite(difference) ? Number(difference.toFixed(2)) : 0,
        // Keep existing fields for backward compatibility
        saleAmount: Number.isFinite(liveTotal) ? Number(liveTotal.toFixed(2)) : 0,
        profit: Number.isFinite(liveProfit) ? Number(liveProfit.toFixed(2)) : 0,
        // Add notes with purchase reference
        notes: selectedPurchase ? `Linked to Purchase #${selectedPurchase.id}` : ''
      };
      
      console.log('Submitting retail sales payload:', payload);
      console.log('Form data before submission:', form);
      console.log('Calculated values:', { actualRate, amount, lifAmount, difference });
      
      if (id) {
        await retailSalesApi.update(id, payload);
        alert('Retail sale updated successfully!');
      } else {
        await retailSalesApi.create(payload);
        alert('Retail sale created successfully!');
      }
      navigate('/sales');
    } catch (error) {
      console.error('Error saving retail sale:', error);
      
      // Better error handling
      let errorMessage = 'Failed to save retail sale. ';
      
      if (error.response) {
        // Server responded with error status
        const errorData = error.response.data;
        if (typeof errorData === 'string') {
          errorMessage += errorData;
        } else if (errorData.message) {
          errorMessage += errorData.message;
        } else if (errorData.error) {
          errorMessage += errorData.error;
        } else {
          errorMessage += `Server error: ${error.response.status}`;
        }
      } else if (error.message) {
        errorMessage += error.message;
      } else {
        errorMessage += 'Unknown error occurred.';
      }
      
      alert(errorMessage);
    } finally {
      setSubmitting(false);
    }
  };

  const handlePurchaseSelect = (purchase) => {
    setSelectedPurchase(purchase);
    setForm(prev => ({ ...prev, purchaseId: purchase?.id || '' }));
  };

  const handlePurchaseCreate = (newPurchase) => {
    setSelectedPurchase(newPurchase);
    setForm(prev => ({ ...prev, purchaseId: newPurchase.id }));
  };

  const handlePurchaseUpdate = (updatedPurchase) => {
    setSelectedPurchase(updatedPurchase);
  };

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">
              {id ? 'Edit Retail Sale' : 'New Retail Sale'}
            </h1>
            <p className="mt-1 text-sm text-gray-500">
              {id ? 'Update retail sale details' : 'Create a new retail sale entry'}
            </p>
          </div>
        </div>

        {/* Purchase Selection/Management */}
        <PurchaseSelector
          selectedPurchase={selectedPurchase}
          onPurchaseSelect={handlePurchaseSelect}
          onPurchaseCreate={handlePurchaseCreate}
          onPurchaseUpdate={handlePurchaseUpdate}
          showCreateForm={showPurchaseForm}
          onToggleCreateForm={setShowPurchaseForm}
        />

        {/* Purchase Display Table */}
        {selectedPurchase && !showPurchaseForm && (
          <PurchaseDisplayTable
            selectedPurchase={selectedPurchase}
            vendors={vendors}
            vehicles={vehicles}
            onEdit={() => setShowPurchaseForm(true)}
          />
        )}

        {/* Retail Sale Form */}
        <Card>
          <div className="space-y-4">
            <h3 className="text-lg font-semibold">Retail Sale Details</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <FormGroup label="Buyer (Shop)">
            <SearchableSelect
              options={customers
                .filter(c => String(c?.buyerType) === 'RETAILER')
                .map(c => ({ value: c.id, label: c.name }))}
              value={form.customerId}
              onChange={v => handleChange('customerId', v)}
              placeholder="Select customer"
            />
          </FormGroup>
          <FormGroup label="Date">
            <CommonInput type="date" value={form.saleDate} onChange={e => handleChange('saleDate', e.target.value)} />
          </FormGroup>
          <FormGroup label="Quantity">
            <CommonInput type="number" value={form.quantity} onChange={e => handleChange('quantity', e.target.value)} />
          </FormGroup>
          <FormGroup label="Total Weight (optional)">
            <CommonInput type="number" value={form.totalWeight} onChange={e => handleChange('totalWeight', e.target.value)} />
          </FormGroup>
          <FormGroup label="Paper Rate">
            <div className="space-y-2">
              <CommonInput type="number" value={form.paperRate} onChange={e => handleChange('paperRate', e.target.value)} />
              {/* Quick select buttons for Paper Rate */}
              {selectedPurchase && (selectedPurchase.puneRate || selectedPurchase.lifting) && (
                <div className="flex gap-2">
                  {selectedPurchase.puneRate && (
                    <button
                      type="button"
                      onClick={() => handleChange('paperRate', selectedPurchase.puneRate.toString())}
                      className="px-3 py-1 text-xs bg-blue-100 hover:bg-blue-200 text-blue-700 rounded border border-blue-300 transition-colors"
                      title="Use Pune Rate from purchase"
                    >
                      Use Pune Rate: ₹{selectedPurchase.puneRate}
                    </button>
                  )}
                  {selectedPurchase.lifting && (
                    <button
                      type="button"
                      onClick={() => handleChange('paperRate', selectedPurchase.lifting.toString())}
                      className="px-3 py-1 text-xs bg-green-100 hover:bg-green-200 text-green-700 rounded border border-green-300 transition-colors"
                      title="Use Lifting from purchase"
                    >
                      Use Lifting: ₹{selectedPurchase.lifting}
                    </button>
                  )}
                </div>
              )}
            </div>
          </FormGroup>
          <FormGroup label="Minus Rate">
            <div className="space-y-1">
              <CommonInput 
                type="text" 
                value={form.minusRate} 
                onChange={e => {
                  console.log('Minus Rate onChange:', e.target.value);
                  handleChange('minusRate', e.target.value);
                }}
                placeholder="e.g., 5 or 10+"
              />
              <p className="text-xs text-gray-500">
                Tip: Enter "5" to subtract or "5+" to add to paper rate
              </p>
            </div>
          </FormGroup>
          <FormGroup label="LIF Rate">
            <CommonInput type="number" value={form.lifRate} onChange={e => handleChange('lifRate', e.target.value)} />
          </FormGroup>
          
          {/* 35% Deduction Checkbox */}
          <div className="md:col-span-2">
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={form.useSpecialCalculation}
                onChange={(e) => handleChange('useSpecialCalculation', e.target.checked)}
                className="w-4 h-4 text-blue-600 bg-gray-100 border-gray-300 rounded focus:ring-blue-500"
              />
              <span className="text-sm font-medium text-gray-700">
                35% Deduction
              </span>
              <span className="text-xs text-gray-500" title="Deduct 35% from weight for amount calculation">
                (Deduct 35% from weight for amount calculation)
              </span>
            </label>
          </div>
          
          {/* New Auto-calculated Fields */}
          <FormGroup label="Actual Rate (Auto)">
            <CommonInput type="number" value={actualRate.toFixed(2)} readOnly className="bg-gray-50" />
          </FormGroup>
          <FormGroup label="Amount (Auto)">
            <CommonInput type="number" value={amount.toFixed(2)} readOnly className="bg-gray-50" />
          </FormGroup>
          <FormGroup label="LIF Amount (Auto)">
            <CommonInput type="number" value={lifAmount.toFixed(2)} readOnly className="bg-gray-50" />
          </FormGroup>
          <FormGroup label="Difference (Auto)">
            <CommonInput type="number" value={difference.toFixed(2)} readOnly className="bg-gray-50" />
          </FormGroup>
          
              <FormGroup label="Initial Paid (optional)">
                <CommonInput type="number" value={form.paidAmount} onChange={e => handleChange('paidAmount', e.target.value)} />
              </FormGroup>
            </div>

            {/* Auto-calculated summary */}
            <div className="mt-4 grid grid-cols-1 md:grid-cols-3 gap-4">
          <Card>
            <div className="p-4">
              <div className="text-sm font-medium text-blue-700">Effective Rate</div>
              <div className="text-2xl font-bold text-blue-900">₹{effectiveRate.toFixed(2)}</div>
              <div className="text-xs text-blue-600">Paper - Minus</div>
            </div>
          </Card>
          <Card>
            <div className="p-4">
              <div className="text-sm font-medium text-green-700">Estimated Total</div>
              <div className="text-2xl font-bold text-green-900">₹{amount.toFixed(2)}</div>
              <div className="text-xs text-green-600">Actual Rate × Weight</div>
            </div>
          </Card>
          <Card>
            <div className="p-4">
              <div className="text-sm font-medium text-orange-700">Balance After Paid</div>
              <div className="text-2xl font-bold text-orange-900">₹{Math.max(amount - Number(form.paidAmount||0), 0).toFixed(2)}</div>
              <div className="text-xs text-orange-600">Total - Paid</div>
            </div>
          </Card>
          <Card>
            <div className="p-4">
              <div className="text-sm font-medium text-purple-700">Estimated Profit</div>
              <div className="text-2xl font-bold text-purple-900">₹{difference.toFixed(2)}</div>
              <div className="text-xs text-purple-600">Amount - LIF Amount</div>
            </div>
          </Card>
        </div>

        <div className="mt-6 flex gap-3">
          <Button onClick={handleSubmit} disabled={submitting}>
            {submitting ? 'Saving...' : (id ? 'Update' : 'Save')}
          </Button>
          <Button variant="secondary" onClick={() => navigate('/sales')}>
            Cancel
          </Button>
        </div>
      </div>
    </Card>
  </div>
</div>
  );
};

export default RetailSalesFormPage;


