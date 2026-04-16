/**
 * Custom Hooks Index
 * Centralized export for all custom hooks
 */

// Data management hooks
export { default as usePurchase } from './usePurchase';
export { default as useSales } from './useSales';
export { default as useVendor } from './useVendor';
export { default as useCustomer } from './useCustomer';
export { default as useExpense } from './useExpense';

// Unified data manager hook
export { default as useDataManager } from './useDataManager';

// Re-export context hooks for convenience
export { useAuth } from '../contexts/AuthContext';
export { useToast } from '../contexts/ToastContext';
export { useLoading } from '../contexts/LoadingContext';
