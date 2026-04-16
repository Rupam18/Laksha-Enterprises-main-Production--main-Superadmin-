import React, { useState, useEffect } from 'react';
import PropTypes from 'prop-types';
import { useNavigate } from 'react-router-dom';
import {
  Form,
  FormGroup,
  FormSection,
  FormRow,
  FormActions,
  validators,
  createValidationSchema,
  combineValidators,
} from '../../forms';
import { Input, Button, Card } from '../../common';
import { DatePicker, SearchableSelect } from '../../forms';
import vendorApi from '../../../services/api/vendorApi';
import vehicleApi from '../../../services/api/vehicleApi';
import { Modal } from '../../common';
import purchasePaymentApi from '../../../services/api/purchasePaymentApi';

// Feature flag: choose between bulk replace or per-row upsert for payments
const USE_BULK_REPLACE_PAYMENTS = String(process.env.REACT_APP_PURCHASE_PAYMENTS_BULK || '').toLowerCase() === 'true';

const PurchaseForm = ({
  initialData = null,
  onSubmit,
  onCancel,
  loading = false,
  className = '',
  isDuplicate = false,
}) => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    vendorId: '',
    companyName: '',
    purchaseDate: new Date().toISOString().split('T')[0], // Format as YYYY-MM-DD for date input
    vehicleId: '',
    vehicleNumber: '',
    driverName: '',
    driverPhone: '',
    sourceFarm: '',
    quantity: '',
    totalWeight: '',
    averageWeight: '',
    ratePerUnit: '',
    mortalityCount: '',
    totalAmount: '',
    paidAmount: '',
    balanceAmount: '',
    paymentStatus: 'pending',
    notes: '',
    // New optional fields
    shrinkage: '',
    shrinkageAmount: '',
    lifting: '',
    puneRate: '',
    puneDistrictRate: '',
    vehicleFillingDate: '',
  });

  // Vendor options loaded from backend
  const [vendorOptions, setVendorOptions] = useState([]);
  const [vendorLoading, setVendorLoading] = useState(false);
  const [vehicleOptions, setVehicleOptions] = useState([]);
  const [vehicleLoading, setVehicleLoading] = useState(false);
  const [isVehicleModalOpen, setIsVehicleModalOpen] = useState(false);
  const [newVehicle, setNewVehicle] = useState({
    vehicleNumber: '',
    driverName: '',
    driverContact: '',
    vehicleType: '',
    capacity: '',
  });

  // Payments managed locally in form (for edit flows)
  const [payments, setPayments] = useState([]);
  const [useBulkReplace, setUseBulkReplace] = useState(true);
  const paymentModes = [
    { value: 'CASH', label: 'Cash' },
    { value: 'ONLINE', label: 'Online' },
    { value: 'BANK_TRANSFER', label: 'Bank Transfer' },
    { value: 'UPI', label: 'UPI' },
  ];

  // Live totals from payments
  const totalPaid = payments.reduce((sum, p) => sum + (parseFloat(p.amount) || 0), 0);
  const totalAmountNum = parseFloat(formData.totalAmount) || 0;
  const outstandingPreview = Math.max(0, totalAmountNum - totalPaid);

  const loadVendors = async (query = '') => {
    setVendorLoading(true);
    try {
      const trimmed = (query || '').trim();
      const resp = trimmed.length > 0
        ? await vendorApi.searchVendors(trimmed, { page: 0, size: 20 })
        : await vendorApi.getAllVendors({ page: 0, size: 20 });
      const items = Array.isArray(resp.data) ? resp.data : (resp.data?.content ?? []);
      const opts = items
        .filter(v => v && (v.id || v.vendorId || v.name))
        .map(v => ({
          value: String(v.id ?? v.vendorId ?? v.value ?? v.name),
          label: v.name ?? v.vendorName ?? v.label ?? String(v.id || ''),
          searchText: [v.name, v.vendorName, v.company, v.contactPerson].filter(Boolean).join(' ').toLowerCase(),
        }));
      setVendorOptions(opts);
    } finally {
      setVendorLoading(false);
    }
  };

  useEffect(() => {
    // Load initial vendor list without search filter
    loadVendors('');
    loadVehicles('');
  }, []);

  const handleVendorSearch = term => {
    loadVendors(term);
  };

  const loadVehicles = async (query = '') => {
    setVehicleLoading(true);
    try {
      const resp = await vehicleApi.getAll();
      const items = Array.isArray(resp.data) ? resp.data : (resp.data ?? []);
      const opts = items.map(v => ({
        value: v.id,
        label: v.vehicleNumber,
        description: v.driverName ? `Driver: ${v.driverName}` : '',
      }));
      setVehicleOptions(opts);
    } finally {
      setVehicleLoading(false);
    }
  };

  const handleAddVehicle = async e => {
    e?.preventDefault?.();
    if (!newVehicle.vehicleNumber || newVehicle.vehicleNumber.trim().length < 3) return;
    const payload = {
      vehicleNumber: newVehicle.vehicleNumber.trim(),
      driverName: newVehicle.driverName?.trim() || undefined,
      driverContact: newVehicle.driverContact?.trim() || undefined,
      vehicleType: newVehicle.vehicleType?.trim() || undefined,
      capacity: newVehicle.capacity ? parseFloat(newVehicle.capacity) : undefined,
      isActive: true,
    };
    const created = await vehicleApi.create(payload);
    const createdData = created.data ?? created;
    setIsVehicleModalOpen(false);
    setNewVehicle({ vehicleNumber: '', driverName: '', driverContact: '', vehicleType: '', capacity: '' });
    await loadVehicles('');
    // prefill selection
    setFormData(prev => ({ ...prev, vehicleNumber: createdData.vehicleNumber, vehicleId: createdData.id }));
  };

  const paymentStatusOptions = [
    { value: 'pending', label: 'Pending' },
    { value: 'partial', label: 'Partial' },
    { value: 'completed', label: 'Completed' },
    { value: 'overdue', label: 'Overdue' },
  ];

  // Initialize form with existing data
  useEffect(() => {
    if (initialData) {
      // Debug: Log the initial data being loaded
      console.log('DEBUG: Initial data loaded:', initialData);
      console.log('DEBUG: Notes in initial data:', initialData.notes);
      
      // Handle different date formats from backend
      let purchaseDate = new Date().toISOString().split('T')[0];
      if (initialData.purchaseDate) {
        if (typeof initialData.purchaseDate === 'string') {
          // If it's already a string, try to format it
          const date = new Date(initialData.purchaseDate);
          if (!isNaN(date.getTime())) {
            purchaseDate = date.toISOString().split('T')[0];
          }
        } else if (initialData.purchaseDate instanceof Date) {
          purchaseDate = initialData.purchaseDate.toISOString().split('T')[0];
        }
      }

      // Normalize vendor and payment status for controls
      const normalizedVendorId = initialData.vendorId != null
        ? String(initialData.vendorId)
        : (initialData.vendor && initialData.vendor.id != null
          ? String(initialData.vendor.id)
          : '');
      const normalizedPaymentStatus = typeof initialData.paymentStatus === 'string'
        ? initialData.paymentStatus.toLowerCase()
        : 'pending';

      // Ensure the vendor option exists so the label can show up
      if (normalizedVendorId) {
        const hasVendorOption = vendorOptions.some(opt => String(opt.value) === normalizedVendorId);
        if (!hasVendorOption) {
          const vendorLabel = initialData.vendorName || initialData.vendor?.name || initialData.companyName || `Vendor #${normalizedVendorId}`;
          setVendorOptions(prev => ([
            ...prev,
            { value: normalizedVendorId, label: vendorLabel, searchText: String(vendorLabel).toLowerCase() }
          ]));
        }
      }

      setFormData(prev => ({
        ...prev,
        ...initialData,
        vendorId: normalizedVendorId,
        paymentStatus: normalizedPaymentStatus,
        purchaseDate,
      }));

      // Load existing payments for edit
      if (initialData.id) {
        purchasePaymentApi.getListByPurchase(initialData.id).then(resp => {
          const rows = resp?.data?.responseData || resp?.responseData || resp?.data || [];
          const list = Array.isArray(rows) ? rows : [];
          const normalizeDate = (d) => {
            if (!d) return '';
            if (Array.isArray(d)) {
              const [y, m, day] = d;
              const date = new Date(y, (m || 1) - 1, day || 1);
              return `${date.getFullYear()}-${String(date.getMonth()+1).padStart(2,'0')}-${String(date.getDate()).padStart(2,'0')}`;
            }
            if (typeof d === 'string') {
              return d.includes('T') ? d.split('T')[0] : d;
            }
            const date = new Date(d);
            if (isNaN(date.getTime())) return '';
            return `${date.getFullYear()}-${String(date.getMonth()+1).padStart(2,'0')}-${String(date.getDate()).padStart(2,'0')}`;
          };
          const mapped = list.map(p => ({
            id: p.id,
            paymentDate: normalizeDate(p.paymentDate || p.date),
            mode: (p.mode || p.paymentMode || 'CASH').toString().toUpperCase(),
            amount: Number(p.amountPaid || p.paymentAmount || 0),
          }));
          if (mapped.length === 0 && Number(initialData.paidAmount || 0) > 0) {
            // Prefill a single row to match existing paidAmount so user sees it
            setPayments([{ paymentDate: normalizeDate(initialData.purchaseDate) || purchaseDate, mode: 'CASH', amount: Number(initialData.paidAmount) }]);
          } else {
            setPayments(mapped);
          }
        }).catch(() => {});
      }
    } else {
      // Set default date for new purchases
      setFormData(prev => ({
        ...prev,
        purchaseDate: new Date().toISOString().split('T')[0],
      }));
    }
  }, [initialData, vendorOptions]);

  // Keep computed paid/balance in sync for preview in form (non-destructive)
  useEffect(() => {
    setFormData(prev => ({
      ...prev,
      paidAmount: totalPaid ? String(totalPaid) : prev.paidAmount,
      balanceAmount: totalPaid || prev.totalAmount ? String(outstandingPreview) : prev.balanceAmount,
    }));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [totalPaid, formData.totalAmount]);

  // Auto-calculate fields
  useEffect(() => {
    const quantity = parseFloat(formData.quantity) || 0;
    const totalWeight = parseFloat(formData.totalWeight) || 0;
    const ratePerUnit = parseFloat(formData.ratePerUnit) || 0;
    const paidAmount = parseFloat(formData.paidAmount) || 0;

    const next = { ...formData };

    // Calculate average weight
    if (quantity > 0 && totalWeight > 0) {
      next.averageWeight = (totalWeight / quantity).toFixed(2);
    } else {
      next.averageWeight = '';
    }

    // Calculate total amount
    if (totalWeight > 0 && ratePerUnit > 0) {
      next.totalAmount = (totalWeight * ratePerUnit).toFixed(2);
    } else {
      next.totalAmount = '';
    }

    // Calculate balance amount
    const totalAmountNum = parseFloat(next.totalAmount) || 0;
    if (totalAmountNum > 0 || paidAmount > 0) {
      next.balanceAmount = (totalAmountNum - paidAmount).toFixed(2);
    } else {
      next.balanceAmount = '';
    }

    // Only set if something changed to avoid render loops
    if (
      next.averageWeight !== formData.averageWeight ||
      next.totalAmount !== formData.totalAmount ||
      next.balanceAmount !== formData.balanceAmount
    ) {
      setFormData(next);
    }
  }, [formData.quantity, formData.totalWeight, formData.ratePerUnit, formData.paidAmount]); // eslint-disable-line react-hooks/exhaustive-deps

  const validationSchema = createValidationSchema([
    {
      name: 'vendorId',
      ...combineValidators(validators.required('Please select a vendor')),
    },
    // companyName optional per requirement
    {
      name: 'purchaseDate',
      ...combineValidators(validators.required('Purchase date is required')),
    },
    // Vehicle selection: allow submission even if id not bound; backend will resolve by number if needed
    {
      name: 'sourceFarm',
      ...combineValidators(validators.required('Source farm is required')),
    },
    {
      name: 'quantity',
      ...combineValidators(
        validators.required('Quantity is required'),
        validators.number('Quantity must be a valid number'),
        validators.min(1, 'Quantity must be at least 1')
      ),
    },
    {
      name: 'totalWeight',
      ...combineValidators(
        validators.required('Total weight is required'),
        validators.number('Total weight must be a valid number'),
        validators.min(0.1, 'Total weight must be greater than 0')
      ),
    },
    {
      name: 'ratePerUnit',
      ...combineValidators(
        validators.required('Rate per unit is required'),
        validators.number('Rate per unit must be a valid number'),
        validators.min(0.01, 'Rate per unit must be greater than 0')
      ),
    },
    {
      name: 'mortalityCount',
      ...combineValidators(
        validators.number('Mortality count must be a valid number'),
        validators.min(0, 'Mortality count cannot be negative')
      ),
    },
  ]);

  const handleSubmit = async data => {
    try {
      // Convert date to LocalDateTime format (YYYY-MM-DDTHH:mm:ss)
      let purchaseDate = data.purchaseDate;
      if (typeof purchaseDate === 'string') {
        // If it's already in the correct format, use as is
        if (purchaseDate.match(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}$/)) {
          // Already in correct format
        } else if (purchaseDate.match(/^\d{4}-\d{2}-\d{2}$/)) {
          // Just date, add time
          purchaseDate = `${purchaseDate}T00:00:00`;
        } else {
          // Parse and format properly
          const date = new Date(purchaseDate);
          if (!isNaN(date.getTime())) {
            const y = date.getFullYear();
            const m = String(date.getMonth() + 1).padStart(2, '0');
            const d = String(date.getDate()).padStart(2, '0');
            purchaseDate = `${y}-${m}-${d}T00:00:00`;
          }
        }
      } else if (purchaseDate instanceof Date) {
        const y = purchaseDate.getFullYear();
        const m = String(purchaseDate.getMonth() + 1).padStart(2, '0');
        const d = String(purchaseDate.getDate()).padStart(2, '0');
        purchaseDate = `${y}-${m}-${d}T00:00:00`;
      }

      const submitData = {
        ...data,
        purchaseDate,
        quantity: parseFloat(data.quantity),
        totalWeight: parseFloat(data.totalWeight),
        averageWeight: parseFloat(data.averageWeight),
        ratePerUnit: parseFloat(data.ratePerUnit),
        mortalityCount: parseFloat(data.mortalityCount) || 0,
        totalAmount: parseFloat(data.totalAmount),
        paidAmount: parseFloat(data.paidAmount) || 0,
        // Map to backend field names
        vendorId: data.vendorId,
        companyName: data.companyName,
        sourceFarm: data.sourceFarm,
        vehicleId: data.vehicleId,
        paymentStatus: data.paymentStatus?.toUpperCase() || 'PENDING',
        notes: data.notes || '',
        // New optional fields
        shrinkage: data.shrinkage ? parseFloat(data.shrinkage) : null,
        shrinkageAmount: data.shrinkageAmount ? parseFloat(data.shrinkageAmount) : null,
        lifting: data.lifting ? parseFloat(data.lifting) : null,
        puneRate: data.puneRate ? parseFloat(data.puneRate) : null,
        puneDistrictRate: data.puneDistrictRate ? parseFloat(data.puneDistrictRate) : null,
        vehicleFillingDate: data.vehicleFillingDate ? `${data.vehicleFillingDate}T00:00:00` : null,
      };

      // Debug: Log the form data being submitted
      console.log('DEBUG: Form data being submitted:', submitData);
      console.log('DEBUG: Purchase date:', submitData.purchaseDate);
      console.log('DEBUG: Company name in form data:', submitData.companyName);
      console.log('DEBUG: Notes in form data:', submitData.notes);

      let saved;
      if (onSubmit) {
        saved = await onSubmit(submitData);
      } else {
        // Default behavior - navigate back
        navigate('/purchases');
      }

      // Persist payments if any (only when editing or we have an id in response)
      const purchaseId = (initialData && initialData.id) || saved?.id || saved?.data?.id || data.id;
      if (purchaseId && payments && payments.length > 0) {
        const payloads = payments.map(pay => ({
          id: pay.id,
          purchaseId: purchaseId,
          paymentDate: pay.paymentDate && pay.paymentDate.includes('T') ? pay.paymentDate : `${pay.paymentDate || ''}T00:00:00`,
          amountPaid: Number(pay.amount || 0),
          mode: (pay.mode || 'CASH').toUpperCase(),
        }));
        // If multiple rows exist, prefer bulk replace to avoid accidental merging
        if (useBulkReplace || payloads.length > 1) {
          await purchasePaymentApi.replaceForPurchase(purchaseId, payloads);
        } else {
          // Per-row upsert
          for (const pl of payloads) {
            if (pl.id) {
              await purchasePaymentApi.updatePayment(pl.id, pl);
            } else {
              await purchasePaymentApi.createPayment(pl);
            }
          }
        }
      }

      // After persisting, go to detail page to confirm
      if (purchaseId) {
        navigate(`/purchases/${purchaseId}`);
      }
    } catch (error) {
      throw error;
    }
  };

  const handleCancel = () => {
    if (onCancel) {
      onCancel();
    } else {
      navigate('/purchases');
    }
  };

  // Don't render form until vendor options are loaded
  if (vendorLoading && vendorOptions.length === 0) {
    return (
      <Card className={className}>
        <div className="flex items-center justify-center py-8">
          <div className="text-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
            <p className="mt-2 text-sm text-gray-500">Loading form data...</p>
          </div>
        </div>
      </Card>
    );
  }

  return (
    <Card className={className}>
      <div className="mb-6">
        <h2 className="text-lg font-medium text-gray-900">
          {initialData ? (isDuplicate ? 'Duplicate Purchase' : 'Edit Purchase') : 'New Purchase'}
        </h2>
        <p className="mt-1 text-sm text-gray-500">
          {initialData
            ? (isDuplicate ? 'Create a duplicate from existing purchase' : 'Update purchase information')
            : 'Record a new poultry purchase'}
        </p>
      </div>

      <Form
        key={initialData ? `edit-${initialData.id}` : 'new'}
        initialValues={formData}
        validationSchema={validationSchema}
        onSubmit={handleSubmit}
        layout="vertical"
        onValuesChange={setFormData}
      >
        {/* Vendor and Date Section */}
        <FormSection title="Purchase Information">
          <FormRow>
            <FormGroup label="Vendor" required>
              <SearchableSelect
                name="vendorId"
                placeholder={vendorLoading ? "Loading vendors..." : "Select vendor"}
                options={vendorOptions}
                searchable={true}
                loading={vendorLoading}
                onSearch={handleVendorSearch}
                disabled={vendorLoading}
                value={formData.vendorId}
                onChange={val => setFormData(prev => ({ ...prev, vendorId: val }))}
              />
            </FormGroup>

            <FormGroup label="Company Name">
              <Input 
                name="companyName" 
                placeholder="e.g., Green Valley Poultry Farm, Sunrise Chicken Co." 
              />
            </FormGroup>
          </FormRow>

          <FormRow>
            <FormGroup label="Purchase Date" required>
              <DatePicker
                name="purchaseDate"
                value={formData.purchaseDate}
                onChange={(val) => setFormData(prev => ({ ...prev, purchaseDate: val }))}
                required
              />
            </FormGroup>
          </FormRow>
        </FormSection>

        {/* Vehicle and Driver Section */}
        <FormSection title="Transport Details">
          <FormRow>
            <FormGroup label="Vehicle" required>
              <div className="flex gap-2 items-start">
                <div className="flex-1">
                  <SearchableSelect
                    name="vehicleId"
                    placeholder={vehicleLoading ? "Loading vehicles..." : "Select vehicle"}
                    options={vehicleOptions}
                    searchable={true}
                    loading={vehicleLoading}
                    onSearch={loadVehicles}
                    disabled={vehicleLoading}
                    value={formData.vehicleId}
                    onChange={val => setFormData(prev => ({ ...prev, vehicleId: val }))}
                  />
                </div>
                <Button type="button" variant="outline" onClick={() => setIsVehicleModalOpen(true)} disabled={vehicleLoading}>Add</Button>
              </div>
            </FormGroup>

            {/* Vehicle number field removed; selected via dropdown only */}
          </FormRow>
        </FormSection>

        {/* Purchase Details Section */}
        <FormSection title="Purchase Details">
          <FormGroup label="Source Farm" required>
            <Input name="sourceFarm" placeholder="e.g., Shinde Traders, Pune Farm, Mumbai Poultry" />
          </FormGroup>

          <FormRow>
            <FormGroup label="Quantity (Birds)" required>
              <Input
                name="quantity"
                type="number"
                placeholder="Number of birds"
                min="1"
              />
            </FormGroup>

            <FormGroup label="Total Weight (kg)" required>
              <Input
                name="totalWeight"
                type="number"
                step="0.1"
                placeholder="Total weight in kg"
                min="0.1"
              />
            </FormGroup>

            <FormGroup label="Average Weight (kg)">
              <Input
                name="averageWeight"
                type="number"
                step="0.01"
                placeholder="0.00"
                readOnly
              />
            </FormGroup>
          </FormRow>

          <FormRow>
            <FormGroup label="Rate per Unit (₹)" required>
              <Input
                name="ratePerUnit"
                type="number"
                step="0.01"
                placeholder="Price per bird"
                min="0.01"
              />
            </FormGroup>

            <FormGroup label="Mortality Count">
              <Input
                name="mortalityCount"
                type="number"
                placeholder="Number of dead birds"
                min="0"
              />
            </FormGroup>

            <FormGroup label="Total Amount (₹)">
              <Input
                name="totalAmount"
                type="number"
                step="0.01"
                placeholder="0.00"
                readOnly
              />
            </FormGroup>
          </FormRow>

          <FormRow>
            <FormGroup label="Paid Amount (₹)">
              <Input
                name="paidAmount"
                type="number"
                step="0.01"
                placeholder="Amount already paid"
                min="0"
              />
            </FormGroup>

            <FormGroup label="Balance Amount (₹)">
              <Input
                name="balanceAmount"
                type="number"
                step="0.01"
                placeholder="0.00"
                readOnly
              />
            </FormGroup>
          </FormRow>
        </FormSection>

        {/* Additional Purchase Fields */}
        <FormSection title="Additional Details (Optional)">
          <FormRow>
            <FormGroup label="Lifting (₹)">
              <Input
                name="lifting"
                type="number"
                step="0.01"
                placeholder="Lifting amount"
                min="0"
              />
            </FormGroup>
          </FormRow>

          <FormRow>
            <FormGroup label="Pune Rate (₹)">
              <Input
                name="puneRate"
                type="number"
                step="0.01"
                placeholder="Pune rate"
                min="0"
              />
            </FormGroup>

            <FormGroup label="Pune District Rate (₹)">
              <Input
                name="puneDistrictRate"
                type="number"
                step="0.01"
                placeholder="Pune district rate"
                min="0"
              />
            </FormGroup>

            <FormGroup label="Vehicle Filling Date">
              <DatePicker
                name="vehicleFillingDate"
                value={formData.vehicleFillingDate}
                onChange={(val) => setFormData(prev => ({ ...prev, vehicleFillingDate: val }))}
              />
            </FormGroup>
          </FormRow>
        </FormSection>

        {/* Payment and Additional Info */}
        <FormSection title="Payment & Additional Information">
          <FormRow>
            <FormGroup label="Payment Status">
              <SearchableSelect
                name="paymentStatus"
                options={paymentStatusOptions}
                searchable={false}
              />
            </FormGroup>
          </FormRow>

          {/* Payments (optional, multiple) */}
          <div className="mt-4">
            <div className="flex items-center justify-between mb-2">
              <h4 className="text-sm font-medium text-gray-700">Payments (optional)</h4>
              <label className="inline-flex items-center gap-2 text-sm text-gray-600">
                <input
                  type="checkbox"
                  className="h-4 w-4 text-[#601e00] border-gray-300 rounded"
                  checked={useBulkReplace}
                  onChange={e => setUseBulkReplace(e.target.checked)}
                />
                Sync all rows on save
              </label>
            </div>
            <div className="space-y-3">
              {payments.map((p, idx) => (
                <div key={p.id || idx} className="grid grid-cols-1 md:grid-cols-4 gap-3 items-end border border-gray-200 rounded-md p-3 bg-white">
                  <div>
                    <label className="block text-sm text-gray-600 mb-1">Date</label>
                    <input type="date" className="w-full border border-gray-300 rounded-md px-3 py-2 bg-white text-gray-900 placeholder-gray-400"
                      value={p.paymentDate || ''}
                      onChange={e => setPayments(list => list.map((x, i) => i === idx ? { ...x, paymentDate: e.target.value } : x))}
                    />
                  </div>
                  <div>
                    <label className="block text-sm text-gray-600 mb-1">Method</label>
                    <select className="w-full border border-gray-300 rounded-md px-3 py-2 bg-white text-gray-900"
                      value={(p.mode || 'CASH').toString().toUpperCase()}
                      onChange={e => setPayments(list => list.map((x, i) => i === idx ? { ...x, mode: e.target.value } : x))}
                    >
                      {paymentModes.map(m => (
                        <option key={m.value} value={m.value}>{m.label}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm text-gray-600 mb-1">Amount</label>
                    <input type="number" step="0.01" className="w-full border border-gray-300 rounded-md px-3 py-2 bg-white text-gray-900 placeholder-gray-400"
                      value={p.amount ?? ''}
                      onChange={e => setPayments(list => list.map((x, i) => i === idx ? { ...x, amount: e.target.value } : x))}
                    />
                  </div>
                  <div className="flex md:justify-end">
                    <Button
                      type="button"
                      variant="outline"
                      onClick={async () => {
                        if (p.id) {
                          try {
                            await purchasePaymentApi.deletePayment(p.id);
                          } catch (e) {}
                        }
                        setPayments(list => list.filter((_, i) => i !== idx));
                      }}
                    >
                      Remove
                    </Button>
                  </div>
                </div>
              ))}

              <div>
                <Button type="button" variant="outline" onClick={() => setPayments(prev => ([...prev, { paymentDate: new Date().toISOString().slice(0,10), mode: 'CASH', amount: '' }]))}>
                  Add Payment Row
                </Button>
              </div>

              {/* Live totals preview */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-2">
                <div className="border border-green-200 bg-green-50 rounded-md p-3">
                  <div className="text-sm text-gray-600">Total Paid (preview)</div>
                  <div className="text-xl font-semibold text-green-700">₹{Number(totalPaid).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</div>
                </div>
                <div className="border border-orange-200 bg-orange-50 rounded-md p-3">
                  <div className="text-sm text-gray-600">Outstanding (preview)</div>
                  <div className="text-xl font-semibold text-orange-700">₹{Number(outstandingPreview).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</div>
                </div>
              </div>
            </div>
          </div>

          <FormGroup label="Notes">
            <textarea
              name="notes"
              rows={3}
              className="block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 sm:text-sm text-gray-900 bg-white"
              placeholder="Additional notes about this purchase..."
            />
          </FormGroup>
        </FormSection>

        {/* Form Actions */}
        <FormActions align="right" className="pt-6 border-t border-gray-200">
          <Button
            type="button"
            variant="outline"
            onClick={handleCancel}
            disabled={loading}
          >
            Cancel
          </Button>
          <Button type="submit" variant="primary" loading={loading}>
            {initialData ? (isDuplicate ? 'Duplicate' : 'Update Purchase') : 'Create Purchase'}
          </Button>
        </FormActions>
      </Form>

      {isVehicleModalOpen && (
        <Modal isOpen={isVehicleModalOpen} title="Add Vehicle" onClose={() => setIsVehicleModalOpen(false)}>
          <form onSubmit={handleAddVehicle} className="space-y-4">
            <Input
              label="Vehicle Number"
              name="newVehicleNumber"
              placeholder="e.g., MH12AB1234"
              value={newVehicle.vehicleNumber}
              onChange={e => setNewVehicle(v => ({ ...v, vehicleNumber: e.target.value }))}
              required
            />
            <Input
              label="Driver Name (optional)"
              name="newDriverName"
              placeholder="Driver Name"
              value={newVehicle.driverName}
              onChange={e => setNewVehicle(v => ({ ...v, driverName: e.target.value }))}
            />
            <Input
              label="Driver Contact (optional)"
              name="newDriverContact"
              placeholder="Driver Contact"
              value={newVehicle.driverContact}
              onChange={e => setNewVehicle(v => ({ ...v, driverContact: e.target.value }))}
            />
            <Input
              label="Vehicle Type (optional)"
              name="newVehicleType"
              placeholder="Vehicle Type"
              value={newVehicle.vehicleType}
              onChange={e => setNewVehicle(v => ({ ...v, vehicleType: e.target.value }))}
            />
            <Input
              label="Capacity (optional)"
              name="newCapacity"
              placeholder="Capacity"
              type="number"
              value={newVehicle.capacity}
              onChange={e => setNewVehicle(v => ({ ...v, capacity: e.target.value }))}
            />
            <div className="flex justify-end gap-2 pt-2">
              <Button type="button" variant="outline" onClick={() => setIsVehicleModalOpen(false)}>Cancel</Button>
              <Button type="submit" variant="primary">Save</Button>
            </div>
          </form>
        </Modal>
      )}
    </Card>
  );
};

PurchaseForm.propTypes = {
  initialData: PropTypes.object,
  onSubmit: PropTypes.func,
  onCancel: PropTypes.func,
  loading: PropTypes.bool,
  className: PropTypes.string,
};

export default PurchaseForm;
