-- Additional Performance Indexes for Complex Queries
-- This script adds specialized indexes for reporting and analytics queries

-- Indexes for date-based reporting queries
CREATE INDEX idx_purchase_year_month ON purchases(YEAR(purchase_date), MONTH(purchase_date));
CREATE INDEX idx_payment_year_month ON purchase_payments(YEAR(payment_date), MONTH(payment_date));

-- Indexes for vendor performance analytics
CREATE INDEX idx_purchase_vendor_amount_date ON purchases(vendor_id, total_amount, purchase_date);
CREATE INDEX idx_purchase_vendor_status_amount ON purchases(vendor_id, payment_status, total_amount);

-- Indexes for payment analytics
CREATE INDEX idx_payment_mode_amount_date ON purchase_payments(payment_mode, payment_amount, payment_date);
CREATE INDEX idx_payment_purchase_amount ON purchase_payments(purchase_id, payment_amount);

-- Indexes for dashboard metrics
CREATE INDEX idx_purchase_status_amount ON purchases(payment_status, total_amount);
CREATE INDEX idx_purchase_date_amount ON purchases(purchase_date, total_amount);

-- Indexes for search operations with multiple filters
CREATE INDEX idx_purchase_multi_filter ON purchases(vendor_id, payment_status, purchase_date, total_amount);
CREATE INDEX idx_payment_multi_filter ON purchase_payments(purchase_id, payment_mode, payment_date, payment_amount);

-- Indexes for outstanding balance calculations
CREATE INDEX idx_purchase_outstanding ON purchases(balance_amount, payment_status) WHERE balance_amount > 0;

-- Indexes for audit trail queries
CREATE INDEX idx_audit_entity_action_date ON audit_logs(entity_name, action, timestamp);
CREATE INDEX idx_audit_user_action_date ON audit_logs(user_id, action, timestamp);

-- Partial indexes for active records (MySQL 8.0+)
-- CREATE INDEX idx_purchase_active ON purchases(id, purchase_date) WHERE payment_status != 'CANCELLED';
-- CREATE INDEX idx_vendor_active ON vendors(id, name) WHERE active = 1;

-- Indexes for text search operations
CREATE INDEX idx_vendor_name_search ON vendors(name(20));
CREATE INDEX idx_purchase_driver_search ON purchases(driver_name(20));

-- Covering indexes for common SELECT operations
CREATE INDEX idx_purchase_list_covering ON purchases(id, vendor_id, purchase_date, total_amount, payment_status, vehicle_number, quantity, weight);
CREATE INDEX idx_payment_list_covering ON purchase_payments(id, purchase_id, payment_date, payment_amount, payment_mode, reference_number);

-- Indexes for foreign key relationships to improve JOIN performance
CREATE INDEX idx_purchase_vendor_fk ON purchases(vendor_id);
CREATE INDEX idx_payment_purchase_fk ON purchase_payments(purchase_id);

-- Indexes for sorting operations
CREATE INDEX idx_purchase_date_desc ON purchases(purchase_date DESC);
CREATE INDEX idx_payment_date_desc ON purchase_payments(payment_date DESC);
CREATE INDEX idx_audit_timestamp_desc ON audit_logs(timestamp DESC);
