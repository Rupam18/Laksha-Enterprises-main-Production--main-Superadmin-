import React, { useState, useEffect } from 'react';
import { Card, Button, Input, LoadingSpinner } from '../../common';
import { FormGroup, SearchableSelect } from '../../forms';
import purchaseApi from '../../../services/api/purchaseApi';
import vendorApi from '../../../services/api/vendorApi';
import vehicleApi from '../../../services/api/vehicleApi';

const PurchaseSelector = ({ 
  selectedPurchase, 
  onPurchaseSelect, 
  onPurchaseCreate, 
  onPurchaseUpdate,
  showCreateForm = false,
  onToggleCreateForm 
}) => {
  const [purchases, setPurchases] = useState([]);
  const [vendors, setVendors] = useState([]);
  const [vehicles, setVehicles] = useState([]);
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  
  // Purchase form state - matching exact fields from new purchase form
  const [purchaseForm, setPurchaseForm] = useState({
    vendorId: '',
    companyName: '',
    purchaseDate: new Date().toISOString().split('T')[0],
    vehicleId: '',
    sourceFarm: '',
    quantity: '',
    totalWeight: '',
    avgWeightPerChick: '', // Auto-calculated - backend field name
    ratePerUnit: '',
    mortalityCount: '',
    totalAmount: '', // Auto-calculated
    paidAmount: '',
    balanceAmount: '', // Auto-calculated
    // Additional optional fields
    shrinkage: '',
    shrinkageAmount: '',
    lifting: '',
    puneRate: '',
    puneDistrictRate: '',
    vehicleFillingDate: '',
    notes: ''
  });

  // Load data
  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    try {
      const [purchasesResp, vendorsResp, vehiclesResp] = await Promise.all([
        purchaseApi.listPaginated({ size: 100, sortBy: 'purchaseDate', sortDirection: 'desc' }),
        vendorApi.getAll(),
        vehicleApi.getAll()
      ]);
      
      setPurchases(purchasesResp.data?.content || purchasesResp.data || []);
      setVendors(vendorsResp.data || []);
      setVehicles(vehiclesResp.data || []);
    } catch (error) {
      console.error('Error loading data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleFormChange = (key, value) => {
    setPurchaseForm(prev => ({ ...prev, [key]: value }));
  };

  // Auto-calculate fields when relevant inputs change
  useEffect(() => {
    const quantity = parseFloat(purchaseForm.quantity) || 0;
    const totalWeight = parseFloat(purchaseForm.totalWeight) || 0;
    const ratePerUnit = parseFloat(purchaseForm.ratePerUnit) || 0;
    const paidAmount = parseFloat(purchaseForm.paidAmount) || 0;

    const updates = {};

    // Calculate average weight
    if (quantity > 0 && totalWeight > 0) {
      updates.avgWeightPerChick = (totalWeight / quantity).toFixed(2);
    } else {
      updates.avgWeightPerChick = '';
    }

    // Calculate total amount
    if (totalWeight > 0 && ratePerUnit > 0) {
      updates.totalAmount = (totalWeight * ratePerUnit).toFixed(2);
    } else {
      updates.totalAmount = '';
    }

    // Calculate balance amount
    const totalAmountNum = parseFloat(updates.totalAmount || purchaseForm.totalAmount) || 0;
    if (totalAmountNum > 0 || paidAmount > 0) {
      updates.balanceAmount = (totalAmountNum - paidAmount).toFixed(2);
    } else {
      updates.balanceAmount = '';
    }

    // Only update if something changed
    const hasChanges = Object.keys(updates).some(key => 
      updates[key] !== purchaseForm[key]
    );

    if (hasChanges) {
      setPurchaseForm(prev => ({ ...prev, ...updates }));
    }
  }, [purchaseForm.quantity, purchaseForm.totalWeight, purchaseForm.ratePerUnit, purchaseForm.paidAmount]);

  const calculateTotalAmount = () => {
    const quantity = parseFloat(purchaseForm.quantity) || 0;
    const rate = parseFloat(purchaseForm.ratePerUnit) || 0;
    return quantity * rate;
  };

  const handleSubmitPurchase = async () => {
    if (!purchaseForm.vendorId || !purchaseForm.quantity || !purchaseForm.ratePerUnit) {
      alert('Please fill in vendor, quantity, and rate per unit');
      return;
    }

    setSubmitting(true);
    try {
      const totalAmount = calculateTotalAmount();
      const calculatedTotalAmount = parseFloat(purchaseForm.totalAmount) || totalAmount;
      const paidAmount = parseFloat(purchaseForm.paidAmount) || 0;
      
      const payload = {
        vendorId: parseInt(purchaseForm.vendorId),
        companyName: purchaseForm.companyName || '',
        purchaseDate: `${purchaseForm.purchaseDate}T00:00:00`,
        vehicleId: purchaseForm.vehicleId ? parseInt(purchaseForm.vehicleId) : null,
        sourceFarm: purchaseForm.sourceFarm || '',
        quantity: parseInt(purchaseForm.quantity),
        totalWeight: parseFloat(purchaseForm.totalWeight) || null,
        avgWeightPerChick: parseFloat(purchaseForm.avgWeightPerChick) || null,
        ratePerUnit: parseFloat(purchaseForm.ratePerUnit),
        mortalityCount: parseInt(purchaseForm.mortalityCount) || 0,
        totalAmount: calculatedTotalAmount,
        paidAmount: paidAmount,
        balanceAmount: calculatedTotalAmount - paidAmount,
        paymentStatus: paidAmount >= calculatedTotalAmount ? 'PAID' : paidAmount > 0 ? 'PARTIAL' : 'PENDING',
        // Additional optional fields
        shrinkage: parseFloat(purchaseForm.shrinkage) || null,
        shrinkageAmount: parseFloat(purchaseForm.shrinkageAmount) || null,
        lifting: parseFloat(purchaseForm.lifting) || null,
        puneRate: parseFloat(purchaseForm.puneRate) || null,
        puneDistrictRate: parseFloat(purchaseForm.puneDistrictRate) || null,
        vehicleFillingDate: purchaseForm.vehicleFillingDate ? `${purchaseForm.vehicleFillingDate}T00:00:00` : null,
        notes: purchaseForm.notes || ''
      };

      let result;
      if (selectedPurchase && showCreateForm) {
        // Update existing purchase
        result = await purchaseApi.update(selectedPurchase.id, payload);
        alert('Purchase updated successfully and automatically selected!');
        if (onPurchaseUpdate) onPurchaseUpdate(result.data);
      } else {
        // Create new purchase
        result = await purchaseApi.create(payload);
        alert('Purchase created successfully and automatically selected!');
        if (onPurchaseCreate) onPurchaseCreate(result.data);
      }

      // Reload purchases to include the new/updated one
      await loadData();
      
      // Get the full purchase object with vendor and vehicle names
      let enrichedPurchase = result.data;
      
      // Add vendor and vehicle names to the purchase object for display
      const vendor = vendors.find(v => v.id === enrichedPurchase.vendorId);
      const vehicle = vehicles.find(v => v.id === enrichedPurchase.vehicleId);
      
      enrichedPurchase = {
        ...enrichedPurchase,
        vendorName: vendor?.name,
        vehicleName: vehicle?.vehicleNumber
      };
      
      // Ensure the purchase is properly selected with all data
      onPurchaseSelect(enrichedPurchase);
      
      console.log('Purchase created/updated and selected:', enrichedPurchase);
      
      // Reset form
      setPurchaseForm({
        vendorId: '',
        companyName: '',
        purchaseDate: new Date().toISOString().split('T')[0],
        vehicleId: '',
        sourceFarm: '',
        quantity: '',
        totalWeight: '',
        avgWeightPerChick: '',
        ratePerUnit: '',
        mortalityCount: '',
        totalAmount: '',
        paidAmount: '',
        balanceAmount: '',
        shrinkage: '',
        shrinkageAmount: '',
        lifting: '',
        puneRate: '',
        puneDistrictRate: '',
        vehicleFillingDate: '',
        notes: ''
      });
      
      // Close the form to show the display table
      if (onToggleCreateForm) onToggleCreateForm(false);
      
    } catch (error) {
      console.error('Error saving purchase:', error);
      alert('Error saving purchase. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleEditPurchase = (purchase) => {
    const formatDate = (dateValue) => {
      if (!dateValue) return new Date().toISOString().split('T')[0];
      if (Array.isArray(dateValue)) {
        const [year, month, day] = dateValue;
        return `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
      }
      return new Date(dateValue).toISOString().split('T')[0];
    };

    setPurchaseForm({
      vendorId: purchase.vendorId?.toString() || '',
      companyName: purchase.companyName || '',
      purchaseDate: formatDate(purchase.purchaseDate),
      vehicleId: purchase.vehicleId?.toString() || '',
      sourceFarm: purchase.sourceFarm || '',
      quantity: purchase.quantity?.toString() || '',
      totalWeight: purchase.totalWeight?.toString() || '',
      avgWeightPerChick: purchase.avgWeightPerChick?.toString() || '',
      ratePerUnit: purchase.ratePerUnit?.toString() || '',
      mortalityCount: purchase.mortalityCount?.toString() || '',
      totalAmount: purchase.totalAmount?.toString() || '',
      paidAmount: purchase.paidAmount?.toString() || '',
      balanceAmount: purchase.balanceAmount?.toString() || '',
      shrinkage: purchase.shrinkage?.toString() || '',
      shrinkageAmount: purchase.shrinkageAmount?.toString() || '',
      lifting: purchase.lifting?.toString() || '',
      puneRate: purchase.puneRate?.toString() || '',
      puneDistrictRate: purchase.puneDistrictRate?.toString() || '',
      vehicleFillingDate: formatDate(purchase.vehicleFillingDate),
      notes: purchase.notes || ''
    });
    if (onToggleCreateForm) onToggleCreateForm(true);
  };

  const formatPurchaseDisplay = (purchase) => {
    const vendor = vendors.find(v => v.id === purchase.vendorId);
    const vehicle = vehicles.find(v => v.id === purchase.vehicleId);
    const date = Array.isArray(purchase.purchaseDate) ? 
      `${purchase.purchaseDate[2]}/${purchase.purchaseDate[1]}/${purchase.purchaseDate[0]}` :
      new Date(purchase.purchaseDate).toLocaleDateString();
    
    return `${vendor?.name || 'Unknown Vendor'} | ${date} | Qty: ${purchase.quantity} | Rate: ₹${purchase.ratePerUnit} | ${vehicle?.vehicleNumber || 'No Vehicle'}`;
  };

  if (loading) {
    return <LoadingSpinner />;
  }

  return (
    <Card>
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-semibold">Purchase Selection</h3>
          <div className="flex gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => onToggleCreateForm && onToggleCreateForm(!showCreateForm)}
            >
              {showCreateForm ? 'Cancel' : 'Add New Purchase'}
            </Button>
            {selectedPurchase && !showCreateForm && (
              <Button
                variant="outline"
                size="sm"
                onClick={() => handleEditPurchase(selectedPurchase)}
              >
                Edit Selected
              </Button>
            )}
          </div>
        </div>

        {!showCreateForm ? (
          <div className="space-y-4">
            <FormGroup label="Select Purchase">
              <SearchableSelect
                options={purchases.map(p => ({
                  value: p.id,
                  label: formatPurchaseDisplay(p)
                }))}
                value={selectedPurchase?.id || ''}
                onChange={(value) => {
                  const purchase = purchases.find(p => p.id === parseInt(value));
                  onPurchaseSelect(purchase);
                }}
                placeholder="Select a purchase..."
              />
            </FormGroup>

            {selectedPurchase && (
              <div className="bg-blue-50 p-4 rounded-lg border border-blue-200">
                <h4 className="font-semibold text-blue-900 mb-3 text-base">Selected Purchase Details</h4>
                <div className="flex flex-wrap items-center gap-6 text-base">
                  <div className="flex items-center gap-1">
                    <span className="text-blue-700 font-medium">Vendor:</span>
                    <span className="font-bold text-gray-900">{vendors.find(v => v.id === selectedPurchase.vendorId)?.name || 'Unknown'}</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <span className="text-blue-700 font-medium">Quantity:</span>
                    <span className="font-bold text-gray-900">{selectedPurchase.quantity}</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <span className="text-blue-700 font-medium">Rate:</span>
                    <span className="font-bold text-gray-900">₹{selectedPurchase.ratePerUnit}</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <span className="text-blue-700 font-medium">Total:</span>
                    <span className="font-bold text-green-700">₹{selectedPurchase.totalAmount || (selectedPurchase.quantity * selectedPurchase.ratePerUnit)}</span>
                  </div>
                  {(selectedPurchase.vehicleNumber || vehicles.find(v => v.id === selectedPurchase.vehicleId)?.vehicleNumber) && (
                    <div className="flex items-center gap-1">
                      <span className="text-blue-700 font-medium">Vehicle:</span>
                      <span className="font-bold text-gray-900">{selectedPurchase.vehicleNumber || vehicles.find(v => v.id === selectedPurchase.vehicleId)?.vehicleNumber}</span>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        ) : (
          <div className="space-y-4 border-t pt-4">
            <h4 className="font-medium text-gray-900">
              {selectedPurchase ? 'Edit Purchase' : 'Create New Purchase'}
            </h4>
            
            {/* Compact Purchase Form */}
            <div className="space-y-4">
              {/* Row 1: Basic Information */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <FormGroup label="Vendor *">
                  <SearchableSelect
                    options={vendors.map(v => ({ value: v.id, label: v.name }))}
                    value={purchaseForm.vendorId}
                    onChange={(value) => handleFormChange('vendorId', value)}
                    placeholder="Select vendor"
                  />
                </FormGroup>

                <FormGroup label="Company Name">
                  <Input
                    value={purchaseForm.companyName}
                    onChange={(e) => handleFormChange('companyName', e.target.value)}
                    placeholder="e.g., Green Valley Poultry Farm"
                  />
                </FormGroup>

                <FormGroup label="Purchase Date *">
                  <Input
                    type="date"
                    value={purchaseForm.purchaseDate}
                    onChange={(e) => handleFormChange('purchaseDate', e.target.value)}
                  />
                </FormGroup>
              </div>

              {/* Row 2: Transport & Source */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <FormGroup label="Vehicle *">
                  <SearchableSelect
                    options={vehicles.map(v => ({ value: v.id, label: v.vehicleNumber }))}
                    value={purchaseForm.vehicleId}
                    onChange={(value) => handleFormChange('vehicleId', value)}
                    placeholder="Select vehicle"
                  />
                </FormGroup>

                <FormGroup label="Source Farm *">
                  <Input
                    value={purchaseForm.sourceFarm}
                    onChange={(e) => handleFormChange('sourceFarm', e.target.value)}
                    placeholder="e.g., Shinde Traders, Pune Farm"
                  />
                </FormGroup>
              </div>

              {/* Row 3: Quantity, Weight & Calculations */}
              <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
                <FormGroup label="Quantity *">
                  <Input
                    type="number"
                    value={purchaseForm.quantity}
                    onChange={(e) => handleFormChange('quantity', e.target.value)}
                    placeholder="Birds"
                    min="1"
                  />
                </FormGroup>

                <FormGroup label="Weight (kg) *">
                  <Input
                    type="number"
                    step="0.1"
                    value={purchaseForm.totalWeight}
                    onChange={(e) => handleFormChange('totalWeight', e.target.value)}
                    placeholder="Total kg"
                    min="0.1"
                  />
                </FormGroup>

                <FormGroup label="Avg Weight">
                  <Input
                    type="number"
                    step="0.01"
                    value={purchaseForm.avgWeightPerChick}
                    placeholder="Auto"
                    readOnly
                    className="bg-gray-50 text-sm"
                  />
                </FormGroup>

                <FormGroup label="Rate (₹) *">
                  <Input
                    type="number"
                    step="0.01"
                    value={purchaseForm.ratePerUnit}
                    onChange={(e) => handleFormChange('ratePerUnit', e.target.value)}
                    placeholder="Per unit"
                    min="0.01"
                  />
                </FormGroup>

                <FormGroup label="Mortality">
                  <Input
                    type="number"
                    value={purchaseForm.mortalityCount}
                    onChange={(e) => handleFormChange('mortalityCount', e.target.value)}
                    placeholder="Dead"
                    min="0"
                  />
                </FormGroup>
              </div>

              {/* Row 4: Amounts */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <FormGroup label="Total Amount (₹)">
                  <Input
                    type="number"
                    step="0.01"
                    value={purchaseForm.totalAmount}
                    placeholder="Auto-calculated"
                    readOnly
                    className="bg-gray-50 font-medium"
                  />
                </FormGroup>

                <FormGroup label="Paid Amount (₹)">
                  <Input
                    type="number"
                    step="0.01"
                    value={purchaseForm.paidAmount}
                    onChange={(e) => handleFormChange('paidAmount', e.target.value)}
                    placeholder="Amount paid"
                    min="0"
                  />
                </FormGroup>

                <FormGroup label="Balance (₹)">
                  <Input
                    type="number"
                    step="0.01"
                    value={purchaseForm.balanceAmount}
                    placeholder="Auto-calculated"
                    readOnly
                    className="bg-gray-50 font-medium"
                  />
                </FormGroup>
              </div>

              {/* Row 5: Additional Details */}
              <div className="space-y-4">
                <h5 className="text-sm font-medium text-gray-700 border-t pt-4">Additional Details</h5>
                  {/* Additional Row 1 */}
                  <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                    <FormGroup label="Shrinkage (%)">
                      <Input
                        type="number"
                        step="0.01"
                        value={purchaseForm.shrinkage}
                        onChange={(e) => handleFormChange('shrinkage', e.target.value)}
                        placeholder="0.00"
                        min="0"
                      />
                    </FormGroup>

                    <FormGroup label="Shrinkage Amount (₹)">
                      <Input
                        type="number"
                        step="0.01"
                        value={purchaseForm.shrinkageAmount}
                        onChange={(e) => handleFormChange('shrinkageAmount', e.target.value)}
                        placeholder="0.00"
                        min="0"
                      />
                    </FormGroup>

                    <FormGroup label="Lifting (₹)">
                      <Input
                        type="number"
                        step="0.01"
                        value={purchaseForm.lifting}
                        onChange={(e) => handleFormChange('lifting', e.target.value)}
                        placeholder="0.00"
                        min="0"
                      />
                    </FormGroup>

                    <FormGroup label="Vehicle Filling Date">
                      <Input
                        type="date"
                        value={purchaseForm.vehicleFillingDate}
                        onChange={(e) => handleFormChange('vehicleFillingDate', e.target.value)}
                      />
                    </FormGroup>
                  </div>

                  {/* Additional Row 2 */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <FormGroup label="Pune Rate (₹)">
                      <Input
                        type="number"
                        step="0.01"
                        value={purchaseForm.puneRate}
                        onChange={(e) => handleFormChange('puneRate', e.target.value)}
                        placeholder="0.00"
                        min="0"
                      />
                    </FormGroup>

                    <FormGroup label="Pune District Rate (₹)">
                      <Input
                        type="number"
                        step="0.01"
                        value={purchaseForm.puneDistrictRate}
                        onChange={(e) => handleFormChange('puneDistrictRate', e.target.value)}
                        placeholder="0.00"
                        min="0"
                      />
                    </FormGroup>
                  </div>
                </div>
            </div>

            {/* Notes Section */}
            <div className="mt-4">
              <FormGroup label="Notes">
                <textarea
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  rows="3"
                  value={purchaseForm.notes}
                  onChange={(e) => handleFormChange('notes', e.target.value)}
                  placeholder="Enter any additional notes about this purchase..."
                />
              </FormGroup>
            </div>

            {/* Live calculation preview */}
            {(purchaseForm.totalWeight && purchaseForm.ratePerUnit) && (
              <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
                  <div>
                    <span className="text-green-700 font-medium">Total Amount:</span>
                    <div className="text-lg font-bold text-green-900">₹{parseFloat(purchaseForm.totalAmount || 0).toFixed(2)}</div>
                  </div>
                  {purchaseForm.paidAmount && (
                    <div>
                      <span className="text-green-700 font-medium">Paid Amount:</span>
                      <div className="text-lg font-bold text-green-900">₹{parseFloat(purchaseForm.paidAmount).toFixed(2)}</div>
                    </div>
                  )}
                  {purchaseForm.balanceAmount && (
                    <div>
                      <span className="text-green-700 font-medium">Balance:</span>
                      <div className="text-lg font-bold text-green-900">₹{parseFloat(purchaseForm.balanceAmount).toFixed(2)}</div>
                    </div>
                  )}
                </div>
              </div>
            )}

            <div className="flex gap-2">
              <Button
                onClick={handleSubmitPurchase}
                disabled={submitting}
              >
                {submitting ? 'Saving...' : (selectedPurchase ? 'Update Purchase' : 'Create Purchase')}
              </Button>
              <Button
                variant="outline"
                onClick={() => onToggleCreateForm && onToggleCreateForm(false)}
              >
                Cancel
              </Button>
            </div>
          </div>
        )}
      </div>
    </Card>
  );
};

export default PurchaseSelector;