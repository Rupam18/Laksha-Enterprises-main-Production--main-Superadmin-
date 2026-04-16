/**
 * Comprehensive data models factory for the Poultry Management System
 * This file provides factory functions to create all data models with proper defaults
 */

// Import all model creators
import {
  createAddress,
  createApiResponse,
  createPaginationInfo,
  createDateRange,
  createSortConfig,
  createFilterConfig,
  createErrorDetail,
  createFileAttachment,
  PaymentStatus,
  UserRole,
  ExpenseCategory,
} from './common';

import {
  createPurchase,
  createPurchaseRequest,
  createUpdatePurchaseRequest,
  createPurchaseFilters,
  createPurchaseReport,
  createPurchaseSummary,
  createPurchasePayment,
  validatePurchase,
} from './purchase';

import {
  createSale,
  createSaleRequest,
  createUpdateSaleRequest,
  createSalesFilters,
  createSalesReport,
  createSalesSummary,
  createSalesPayment,
  createProfitAnalysis,
  validateSale,
} from './sales';

import {
  createVendor,
  createVendorRequest,
  createUpdateVendorRequest,
  createVendorFilters,
  createVendorPaymentEntry,
  createVendorSummary,
  createVendorLedgerEntry,
  createVendorPerformance,
  validateVendor,
} from './vendor';

import {
  createCustomer,
  createCustomerRequest,
  createUpdateCustomerRequest,
  createCustomerFilters,
  createCustomerPaymentEntry,
  createCustomerSummary,
  createCustomerLedgerEntry,
  createCustomerPerformance,
  createCustomerCreditLimit,
  validateCustomer,
} from './customer';

import {
  createExpense,
  createExpenseRequest,
  createUpdateExpenseRequest,
  createExpenseFilters,
  createExpenseReport,
  createExpenseCategorySummary,
  createExpenseSummary,
  createRecurringExpenseTemplate,
  createExpenseBudget,
  validateExpense,
} from './expense';

import {
  createUser,
  createLoginRequest,
  createLoginResponse,
  createChangePasswordRequest,
  createResetPasswordRequest,
  createResetPasswordConfirmRequest,
  createAuthState,
  createUserSession,
  createUpdateProfileRequest,
  createPermission,
  createRole,
  validateLoginCredentials,
  validatePasswordChange,
} from './auth';

/**
 * Model Factory - Central factory for creating all data models
 */
export class ModelFactory {
  // Common models
  static createAddress = createAddress;
  static createApiResponse = createApiResponse;
  static createPaginationInfo = createPaginationInfo;
  static createDateRange = createDateRange;
  static createSortConfig = createSortConfig;
  static createFilterConfig = createFilterConfig;
  static createErrorDetail = createErrorDetail;
  static createFileAttachment = createFileAttachment;

  // Purchase models
  static createPurchase = createPurchase;
  static createPurchaseRequest = createPurchaseRequest;
  static createUpdatePurchaseRequest = createUpdatePurchaseRequest;
  static createPurchaseFilters = createPurchaseFilters;
  static createPurchaseReport = createPurchaseReport;
  static createPurchaseSummary = createPurchaseSummary;
  static createPurchasePayment = createPurchasePayment;

  // Sales models
  static createSale = createSale;
  static createSaleRequest = createSaleRequest;
  static createUpdateSaleRequest = createUpdateSaleRequest;
  static createSalesFilters = createSalesFilters;
  static createSalesReport = createSalesReport;
  static createSalesSummary = createSalesSummary;
  static createSalesPayment = createSalesPayment;
  static createProfitAnalysis = createProfitAnalysis;

  // Vendor models
  static createVendor = createVendor;
  static createVendorRequest = createVendorRequest;
  static createUpdateVendorRequest = createUpdateVendorRequest;
  static createVendorFilters = createVendorFilters;
  static createVendorPaymentEntry = createVendorPaymentEntry;
  static createVendorSummary = createVendorSummary;
  static createVendorLedgerEntry = createVendorLedgerEntry;
  static createVendorPerformance = createVendorPerformance;

  // Customer models
  static createCustomer = createCustomer;
  static createCustomerRequest = createCustomerRequest;
  static createUpdateCustomerRequest = createUpdateCustomerRequest;
  static createCustomerFilters = createCustomerFilters;
  static createCustomerPaymentEntry = createCustomerPaymentEntry;
  static createCustomerSummary = createCustomerSummary;
  static createCustomerLedgerEntry = createCustomerLedgerEntry;
  static createCustomerPerformance = createCustomerPerformance;
  static createCustomerCreditLimit = createCustomerCreditLimit;

  // Expense models
  static createExpense = createExpense;
  static createExpenseRequest = createExpenseRequest;
  static createUpdateExpenseRequest = createUpdateExpenseRequest;
  static createExpenseFilters = createExpenseFilters;
  static createExpenseReport = createExpenseReport;
  static createExpenseCategorySummary = createExpenseCategorySummary;
  static createExpenseSummary = createExpenseSummary;
  static createRecurringExpenseTemplate = createRecurringExpenseTemplate;
  static createExpenseBudget = createExpenseBudget;

  // Auth models
  static createUser = createUser;
  static createLoginRequest = createLoginRequest;
  static createLoginResponse = createLoginResponse;
  static createChangePasswordRequest = createChangePasswordRequest;
  static createResetPasswordRequest = createResetPasswordRequest;
  static createResetPasswordConfirmRequest = createResetPasswordConfirmRequest;
  static createAuthState = createAuthState;
  static createUserSession = createUserSession;
  static createUpdateProfileRequest = createUpdateProfileRequest;
  static createPermission = createPermission;
  static createRole = createRole;

  /**
   * Create a complete dashboard summary
   * @returns {Object} Dashboard summary with all key metrics
   */
  static createDashboardSummary() {
    return {
      purchases: this.createPurchaseSummary(),
      sales: this.createSalesSummary(),
      expenses: this.createExpenseSummary(),
      vendors: this.createVendorSummary(),
      customers: this.createCustomerSummary(),
      profitAnalysis: this.createProfitAnalysis(),
      dateRange: this.createDateRange(),
      lastUpdated: new Date(),
    };
  }

  /**
   * Create a complete business report
   * @returns {Object} Comprehensive business report
   */
  static createBusinessReport() {
    return {
      purchases: this.createPurchaseReport(),
      sales: this.createSalesReport(),
      expenses: this.createExpenseReport(),
      profitAnalysis: this.createProfitAnalysis(),
      dateRange: this.createDateRange(),
      generatedAt: new Date(),
      generatedBy: '',
    };
  }
}

/**
 * Validation Factory - Central factory for all validation functions
 */
export class ValidationFactory {
  static validatePurchase = validatePurchase;
  static validateSale = validateSale;
  static validateVendor = validateVendor;
  static validateCustomer = validateCustomer;
  static validateExpense = validateExpense;
  static validateLoginCredentials = validateLoginCredentials;
  static validatePasswordChange = validatePasswordChange;

  /**
   * Validate any model based on its type
   * @param {string} modelType - Type of model to validate
   * @param {Object} data - Data to validate
   * @returns {Object} Validation result
   */
  static validateModel(modelType, data) {
    switch (modelType) {
      case 'purchase':
        return this.validatePurchase(data);
      case 'sale':
        return this.validateSale(data);
      case 'vendor':
        return this.validateVendor(data);
      case 'customer':
        return this.validateCustomer(data);
      case 'expense':
        return this.validateExpense(data);
      case 'login':
        return this.validateLoginCredentials(data);
      case 'passwordChange':
        return this.validatePasswordChange(data);
      default:
        return {
          isValid: false,
          errors: [`Unknown model type: ${modelType}`],
        };
    }
  }
}

/**
 * Constants export for easy access
 */
export const Constants = {
  PaymentStatus,
  UserRole,
  ExpenseCategory,
};

// Default export
export default {
  ModelFactory,
  ValidationFactory,
  Constants,
};
