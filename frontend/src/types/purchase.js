/**
 * Purchase related type definitions and data models
 */

import { PaymentStatus } from './common';

/**
 * Purchase data model
 * @typedef {Object} Purchase
 * @property {string} id - Unique purchase ID
 * @property {string} vendorId - Vendor ID
 * @property {Date} purchaseDate - Date of purchase
 * @property {string} vehicleNumber - Vehicle registration number
 * @property {string} driverDetails - Driver information
 * @property {string} sourceFarm - Source farm location
 * @property {number} quantity - Number of birds purchased
 * @property {number} totalWeight - Total weight in kg
 * @property {number} averageWeight - Average weight per bird in kg
 * @property {number} ratePerUnit - Rate per bird
 * @property {number} mortalityCount - Number of dead birds
 * @property {number} totalAmount - Total purchase amount
 * @property {number} paidAmount - Amount already paid
 * @property {number} balanceAmount - Remaining balance to be paid
 * @property {string} paymentStatus - Payment status (PAID, PARTIAL, PENDING)
 * @property {Array<Object>} invoiceAttachments - Invoice file attachments
 * @property {Date} createdAt - Creation timestamp
 * @property {Date} updatedAt - Last update timestamp
 * @property {string} notes - Additional notes
 */
export const createPurchase = () => ({
  id: '',
  vendorId: '',
  companyName: '',
  purchaseDate: new Date(),
  vehicleNumber: '',
  sourceFarm: '',
  quantity: 0,
  totalWeight: 0,
  averageWeight: 0,
  ratePerUnit: 0,
  mortalityCount: 0,
  totalAmount: 0,
  paidAmount: 0,
  balanceAmount: 0,
  paymentStatus: PaymentStatus.PENDING,
  invoiceAttachments: [],
  createdAt: new Date(),
  updatedAt: new Date(),
  notes: '',
  // New optional fields
  shrinkage: 0,
  shrinkageAmount: 0,
  weightShrinkage: 0,
  lifting: 0,
  puneRate: 0,
  puneDistrictRate: 0,
  vehicleFillingDate: null,
});

/**
 * Create purchase request data model
 * @typedef {Object} CreatePurchaseRequest
 */
export const createPurchaseRequest = () => ({
  vendorId: '',
  companyName: '',
  purchaseDate: new Date(),
  vehicleNumber: '',
  sourceFarm: '',
  quantity: 0,
  totalWeight: 0,
  ratePerUnit: 0,
  mortalityCount: 0,
  totalAmount: 0,
  paidAmount: 0,
  paymentStatus: PaymentStatus.PENDING,
  // New optional fields
  shrinkage: 0,
  shrinkageAmount: 0,
  weightShrinkage: 0,
  lifting: 0,
  puneRate: 0,
  puneDistrictRate: 0,
  vehicleFillingDate: null,
});

/**
 * Update purchase request data model
 * @typedef {Object} UpdatePurchaseRequest
 */
export const createUpdatePurchaseRequest = () => ({
  vendorId: '',
  companyName: '',
  purchaseDate: new Date(),
  vehicleNumber: '',
  sourceFarm: '',
  quantity: 0,
  totalWeight: 0,
  ratePerUnit: 0,
  mortalityCount: 0,
  paidAmount: 0,
  paymentStatus: PaymentStatus.PENDING,
  // New optional fields
  shrinkage: 0,
  shrinkageAmount: 0,
  weightShrinkage: 0,
  lifting: 0,
  puneRate: 0,
  puneDistrictRate: 0,
  vehicleFillingDate: null,
});

/**
 * Purchase filters for search and filtering
 * @typedef {Object} PurchaseFilters
 */
export const createPurchaseFilters = () => ({
  vendorId: '',
  vendorName: '',
  startDate: null,
  endDate: null,
  paymentStatus: '',
  minAmount: 0,
  maxAmount: 0,
  vehicleNumber: '',
  sourceFarm: '',
  page: 0,
  size: 10,
  sortBy: 'purchaseDate',
  sortDirection: 'desc',
});

/**
 * Purchase report data model
 * @typedef {Object} PurchaseReport
 */
export const createPurchaseReport = () => ({
  totalPurchases: 0,
  totalAmount: 0,
  totalQuantity: 0,
  totalWeight: 0,
  averageRate: 0,
  mortalityRate: 0,
  averageWeight: 0,
  paymentStatusBreakdown: {
    [PaymentStatus.PAID]: { count: 0, amount: 0 },
    [PaymentStatus.PARTIAL]: { count: 0, amount: 0 },
    [PaymentStatus.PENDING]: { count: 0, amount: 0 },
  },
  monthlyTrends: [],
  topVendors: [],
  dateRange: {
    startDate: null,
    endDate: null,
  },
});

/**
 * Purchase summary for dashboard
 * @typedef {Object} PurchaseSummary
 */
export const createPurchaseSummary = () => ({
  todayPurchases: 0,
  todayAmount: 0,
  monthlyPurchases: 0,
  monthlyAmount: 0,
  pendingPayments: 0,
  pendingAmount: 0,
  averageDailyPurchase: 0,
});

/**
 * Purchase payment record
 * @typedef {Object} PurchasePayment
 */
export const createPurchasePayment = () => ({
  id: '',
  purchaseId: '',
  amount: 0,
  paymentDate: new Date(),
  paymentMethod: '', // CASH, BANK_TRANSFER, CHEQUE, UPI
  reference: '',
  notes: '',
  createdAt: new Date(),
});

/**
 * Map frontend form data to backend PurchaseDTO shape
 * - averageWeight -> avgWeightPerChick
 * - paymentStatus to backend enum format (uppercase)
 */
export const mapFormToPurchaseRequest = form => {
  const normalizeStatus = value => {
    if (!value) return 'PENDING';
    const v = value.toString().toUpperCase();
    if (v === 'COMPLETED' || v === 'PAID') return 'PAID';
    if (v === 'PARTIAL' || v === 'PARTIALLY_PAID') return 'PARTIAL';
    // Map any unknown (e.g., OVERDUE) to PENDING so backend enum won't fail
    if (v === 'OVERDUE') return 'PENDING';
    return v;
  };

  const toIsoDateTime = d => {
    // Backend expects LocalDateTime without timezone (YYYY-MM-DDTHH:mm:ss)
    if (!d) return null;
    try {
      if (typeof d === 'string') {
        // If it's already in the correct LocalDateTime format
        if (d.match(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}$/)) {
          return d;
        }
        // If it's just a date (YYYY-MM-DD), add midnight time
        if (d.match(/^\d{4}-\d{2}-\d{2}$/)) {
          return `${d}T00:00:00`;
        }
        // If it's an ISO string with timezone, parse and convert to LocalDateTime
        const date = new Date(d);
        if (!isNaN(date.getTime())) {
          const y = date.getFullYear();
          const m = String(date.getMonth() + 1).padStart(2, '0');
          const day = String(date.getDate()).padStart(2, '0');
          return `${y}-${m}-${day}T00:00:00`;
        }
        return null;
      }
      if (d instanceof Date) {
        const y = d.getFullYear();
        const m = String(d.getMonth() + 1).padStart(2, '0');
        const day = String(d.getDate()).padStart(2, '0');
        return `${y}-${m}-${day}T00:00:00`;
      }
      return String(d);
    } catch {
      return null;
    }
  };

  const payload = {
    vendorId: form.vendorId,
    companyName: form.companyName,
    purchaseDate: toIsoDateTime(form.purchaseDate),
    vehicleId: form.vehicleId || null,
    vehicleNumber: form.vehicleNumber || null,
    sourceFarm: form.sourceFarm,
    quantity: form.quantity,
    totalWeight: form.totalWeight,
    avgWeightPerChick: form.averageWeight,
    ratePerUnit: form.ratePerUnit,
    mortalityCount: form.mortalityCount || 0,
    totalAmount: form.totalAmount,
    paidAmount: form.paidAmount || 0,
    balanceAmount: form.balanceAmount || 0,
    paymentStatus: normalizeStatus(form.paymentStatus),
    notes: form.notes || '',
    // New optional fields
    shrinkage: form.shrinkage || null,
    shrinkageAmount: form.shrinkageAmount || null,
    weightShrinkage: form.weightShrinkage || null,
    lifting: form.lifting || null,
    puneRate: form.puneRate || null,
    puneDistrictRate: form.puneDistrictRate || null,
    vehicleFillingDate: toIsoDateTime(form.vehicleFillingDate),
  };

  // Debug: Log the payload being sent to backend
  console.log('DEBUG: Payload being sent to backend:', payload);
  console.log('DEBUG: Company name in payload:', payload.companyName);
  console.log('DEBUG: Notes in payload:', payload.notes);

  return payload;
};

/**
 * Map backend PurchaseDTO to frontend model
 * - avgWeightPerChick -> averageWeight
 */
const normalizeDateYmd = value => {
  if (!value) return null;
  try {
    if (Array.isArray(value)) {
      const [y, m, d] = value;
      const mm = String(m).padStart(2, '0');
      const dd = String(d).padStart(2, '0');
      return `${y}-${mm}-${dd}`;
    }
    if (typeof value === 'string') {
      return value.split('T')[0];
    }
    const dt = new Date(value);
    return dt.toISOString().split('T')[0];
  } catch {
    return null;
  }
};

export const mapPurchaseDtoToModel = dto => {
  if (!dto) return null;
  return {
    id: dto.id,
    vendorId: dto.vendorId,
    vendorName: dto.vendorName,
    companyName: dto.companyName,
    purchaseDate: normalizeDateYmd(dto.purchaseDate),
    vehicleId: dto.vehicleId,
    vehicleNumber: dto.vehicleNumber,
    sourceFarm: dto.sourceFarm,
    quantity: dto.quantity,
    totalWeight: dto.totalWeight,
    averageWeight: dto.avgWeightPerChick,
    ratePerUnit: dto.ratePerUnit,
    mortalityCount: dto.mortalityCount,
    totalAmount: dto.totalAmount,
    paidAmount: dto.paidAmount,
    balanceAmount: dto.balanceAmount,
    paymentStatus: dto.paymentStatus,
    createdAt: normalizeDateYmd(dto.createdAt),
    updatedAt: normalizeDateYmd(dto.updatedAt),
    notes: dto.notes || '',
    // New optional fields
    shrinkage: dto.shrinkage || null,
    shrinkageAmount: dto.shrinkageAmount || null,
    weightShrinkage: dto.weightShrinkage || null,
    lifting: dto.lifting || null,
    puneRate: dto.puneRate || null,
    puneDistrictRate: dto.puneDistrictRate || null,
    vehicleFillingDate: normalizeDateYmd(dto.vehicleFillingDate),
  };
};

/**
 * Validate purchase data
 * @param {Object} purchase - Purchase object to validate
 * @returns {Object} Validation result with isValid and errors
 */
export const validatePurchase = purchase => {
  const errors = [];

  if (!purchase.vendorId) errors.push('Vendor is required');
  if (!purchase.purchaseDate) errors.push('Purchase date is required');
  if (!purchase.vehicleNumber) errors.push('Vehicle number is required');
  if (!purchase.quantity || purchase.quantity <= 0)
    errors.push('Quantity must be greater than 0');
  if (!purchase.totalWeight || purchase.totalWeight <= 0)
    errors.push('Total weight must be greater than 0');
  if (!purchase.ratePerUnit || purchase.ratePerUnit <= 0)
    errors.push('Rate per unit must be greater than 0');
  if (purchase.mortalityCount < 0)
    errors.push('Mortality count cannot be negative');

  return {
    isValid: errors.length === 0,
    errors,
  };
};
