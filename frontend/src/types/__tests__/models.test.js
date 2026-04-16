/**
 * Test file for data models and validation
 * This ensures our data models work correctly
 */

import { ModelFactory, ValidationFactory, Constants } from '../models';

describe('Data Models', () => {
  describe('ModelFactory', () => {
    test('should create purchase model with correct defaults', () => {
      const purchase = ModelFactory.createPurchase();

      expect(purchase).toHaveProperty('id', '');
      expect(purchase).toHaveProperty('vendorId', '');
      expect(purchase).toHaveProperty('quantity', 0);
      expect(purchase).toHaveProperty(
        'paymentStatus',
        Constants.PaymentStatus.PENDING
      );
      expect(purchase.createdAt).toBeInstanceOf(Date);
    });

    test('should create sale model with correct defaults', () => {
      const sale = ModelFactory.createSale();

      expect(sale).toHaveProperty('id', '');
      expect(sale).toHaveProperty('customerId', '');
      expect(sale).toHaveProperty('quantity', 0);
      expect(sale).toHaveProperty(
        'paymentStatus',
        Constants.PaymentStatus.PENDING
      );
      expect(sale.saleDate).toBeInstanceOf(Date);
    });

    test('should create vendor model with correct defaults', () => {
      const vendor = ModelFactory.createVendor();

      expect(vendor).toHaveProperty('id', '');
      expect(vendor).toHaveProperty('name', '');
      expect(vendor).toHaveProperty('contactNumber', '');
      expect(vendor).toHaveProperty('address');
      expect(vendor.address).toHaveProperty('street', '');
      expect(vendor.address).toHaveProperty('city', '');
      expect(vendor).toHaveProperty('isActive', true);
    });

    test('should create customer model with correct defaults', () => {
      const customer = ModelFactory.createCustomer();

      expect(customer).toHaveProperty('id', '');
      expect(customer).toHaveProperty('name', '');
      expect(customer).toHaveProperty('receivableBalance', 0);
      expect(customer).toHaveProperty('isActive', true);
    });

    test('should create expense model with correct defaults', () => {
      const expense = ModelFactory.createExpense();

      expect(expense).toHaveProperty('id', '');
      expect(expense).toHaveProperty(
        'category',
        Constants.ExpenseCategory.MISCELLANEOUS
      );
      expect(expense).toHaveProperty('amount', 0);
      expect(expense.date).toBeInstanceOf(Date);
    });

    test('should create user model with correct defaults', () => {
      const user = ModelFactory.createUser();

      expect(user).toHaveProperty('id', '');
      expect(user).toHaveProperty('email', '');
      expect(user).toHaveProperty('role', Constants.UserRole.STAFF);
      expect(user).toHaveProperty('isActive', true);
      expect(user).toHaveProperty('preferences');
    });

    test('should create dashboard summary with all components', () => {
      const dashboard = ModelFactory.createDashboardSummary();

      expect(dashboard).toHaveProperty('purchases');
      expect(dashboard).toHaveProperty('sales');
      expect(dashboard).toHaveProperty('expenses');
      expect(dashboard).toHaveProperty('vendors');
      expect(dashboard).toHaveProperty('customers');
      expect(dashboard).toHaveProperty('profitAnalysis');
      expect(dashboard.lastUpdated).toBeInstanceOf(Date);
    });
  });

  describe('ValidationFactory', () => {
    test('should validate purchase correctly', () => {
      const validPurchase = {
        vendorId: 'vendor-123',
        purchaseDate: new Date(),
        vehicleNumber: 'KA01AB1234',
        quantity: 100,
        totalWeight: 150,
        ratePerUnit: 50,
        mortalityCount: 2,
      };

      const result = ValidationFactory.validatePurchase(validPurchase);
      expect(result.isValid).toBe(true);
      expect(result.errors).toHaveLength(0);
    });

    test('should invalidate purchase with missing required fields', () => {
      const invalidPurchase = {
        vendorId: '',
        quantity: 0,
        totalWeight: 0,
        ratePerUnit: 0,
      };

      const result = ValidationFactory.validatePurchase(invalidPurchase);
      expect(result.isValid).toBe(false);
      expect(result.errors.length).toBeGreaterThan(0);
    });

    test('should validate vendor correctly', () => {
      const validVendor = {
        name: 'Test Vendor',
        contactNumber: '9876543210',
        email: 'vendor@test.com',
        address: {
          street: '123 Test Street',
          city: 'Test City',
          state: 'Test State',
          pincode: '560001',
        },
      };

      const result = ValidationFactory.validateVendor(validVendor);
      expect(result.isValid).toBe(true);
      expect(result.errors).toHaveLength(0);
    });

    test('should validate login credentials correctly', () => {
      const validCredentials = {
        email: 'user@test.com',
        password: 'password123',
      };

      const result =
        ValidationFactory.validateLoginCredentials(validCredentials);
      expect(result.isValid).toBe(true);
      expect(result.errors).toHaveLength(0);
    });

    test('should validate model by type', () => {
      const purchaseData = {
        vendorId: 'vendor-123',
        purchaseDate: new Date(),
        vehicleNumber: 'KA01AB1234',
        quantity: 100,
        totalWeight: 150,
        ratePerUnit: 50,
        mortalityCount: 2,
      };

      const result = ValidationFactory.validateModel('purchase', purchaseData);
      expect(result.isValid).toBe(true);
    });

    test('should handle unknown model type', () => {
      const result = ValidationFactory.validateModel('unknown', {});
      expect(result.isValid).toBe(false);
      expect(result.errors[0]).toContain('Unknown model type');
    });
  });

  describe('Constants', () => {
    test('should have correct payment status values', () => {
      expect(Constants.PaymentStatus.PAID).toBe('PAID');
      expect(Constants.PaymentStatus.PARTIAL).toBe('PARTIAL');
      expect(Constants.PaymentStatus.PENDING).toBe('PENDING');
    });

    test('should have correct user role values', () => {
      expect(Constants.UserRole.ADMIN).toBe('ADMIN');
      expect(Constants.UserRole.ACCOUNTANT).toBe('ACCOUNTANT');
      expect(Constants.UserRole.STAFF).toBe('STAFF');
    });

    test('should have correct expense category values', () => {
      expect(Constants.ExpenseCategory.FUEL).toBe('FUEL');
      expect(Constants.ExpenseCategory.MAINTENANCE).toBe('MAINTENANCE');
      expect(Constants.ExpenseCategory.FEED).toBe('FEED');
      expect(Constants.ExpenseCategory.LABOUR).toBe('LABOUR');
      expect(Constants.ExpenseCategory.MISCELLANEOUS).toBe('MISCELLANEOUS');
    });
  });
});
