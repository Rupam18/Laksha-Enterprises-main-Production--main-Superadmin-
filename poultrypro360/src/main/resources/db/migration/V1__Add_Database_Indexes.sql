-- Database Indexes for Poultry Management System
-- This script adds indexes to optimize query performance for search operations

-- Purchase table indexes
CREATE INDEX idx_purchase_date ON purchases(purchase_date);
CREATE INDEX idx_purchase_vendor_id ON purchases(vendor_id);
CREATE INDEX idx_purchase_vehicle_number ON purchases(vehicle_number);
CREATE INDEX idx_purchase_payment_status ON purchases(payment_status);
CREATE INDEX idx_purchase_total_amount ON purchases(total_amount);
CREATE INDEX idx_purchase_balance_amount ON purchases(balance_amount);
CREATE INDEX idx_purchase_created_at ON purchases(created_at);
CREATE INDEX idx_purchase_vendor_date ON purchases(vendor_id, purchase_date);
CREATE INDEX idx_purchase_status_date ON purchases(payment_status, purchase_date);

-- Purchase Payments table indexes
CREATE INDEX idx_purchase_payment_purchase_id ON purchase_payments(purchase_id);
CREATE INDEX idx_purchase_payment_date ON purchase_payments(payment_date);
CREATE INDEX idx_purchase_payment_mode ON purchase_payments(payment_mode);
CREATE INDEX idx_purchase_payment_amount ON purchase_payments(payment_amount);
CREATE INDEX idx_purchase_payment_created_at ON purchase_payments(created_at);
CREATE INDEX idx_purchase_payment_purchase_date ON purchase_payments(purchase_id, payment_date);

-- Vendor table indexes
CREATE INDEX idx_vendor_name ON vendors(name);
CREATE INDEX idx_vendor_contact_person ON vendors(contact_person);
CREATE INDEX idx_vendor_phone ON vendors(phone);
CREATE INDEX idx_vendor_email ON vendors(email);
CREATE INDEX idx_vendor_created_at ON vendors(created_at);

-- Customer table indexes (if exists)
CREATE INDEX idx_customer_name ON customers(name);
CREATE INDEX idx_customer_phone ON customers(phone);
CREATE INDEX idx_customer_email ON customers(email);
CREATE INDEX idx_customer_created_at ON customers(created_at);

-- Sales table indexes (if exists)
CREATE INDEX idx_sale_date ON sales(sale_date);
CREATE INDEX idx_sale_customer_id ON sales(customer_id);
CREATE INDEX idx_sale_total_amount ON sales(total_amount);
CREATE INDEX idx_sale_payment_status ON sales(payment_status);
CREATE INDEX idx_sale_created_at ON sales(created_at);
CREATE INDEX idx_sale_customer_date ON sales(customer_id, sale_date);

-- Expenses table indexes (if exists)
CREATE INDEX idx_expense_date ON expenses(expense_date);
CREATE INDEX idx_expense_category ON expenses(category);
CREATE INDEX idx_expense_amount ON expenses(amount);
CREATE INDEX idx_expense_created_at ON expenses(created_at);
CREATE INDEX idx_expense_category_date ON expenses(category, expense_date);

-- Audit Logs table indexes
CREATE INDEX idx_audit_log_entity ON audit_logs(entity_name, entity_id);
CREATE INDEX idx_audit_log_action ON audit_logs(action);
CREATE INDEX idx_audit_log_user_id ON audit_logs(user_id);
CREATE INDEX idx_audit_log_timestamp ON audit_logs(timestamp);
CREATE INDEX idx_audit_log_entity_timestamp ON audit_logs(entity_name, timestamp);
CREATE INDEX idx_audit_log_user_timestamp ON audit_logs(user_id, timestamp);

-- Composite indexes for common query patterns
CREATE INDEX idx_purchase_vendor_status_date ON purchases(vendor_id, payment_status, purchase_date);
CREATE INDEX idx_purchase_amount_date ON purchases(total_amount, purchase_date);
CREATE INDEX idx_purchase_balance_status ON purchases(balance_amount, payment_status);

-- Covering indexes for frequently accessed columns
CREATE INDEX idx_purchase_summary ON purchases(id, vendor_id, purchase_date, total_amount, payment_status, balance_amount);
CREATE INDEX idx_payment_summary ON purchase_payments(id, purchase_id, payment_date, payment_amount, payment_mode);
