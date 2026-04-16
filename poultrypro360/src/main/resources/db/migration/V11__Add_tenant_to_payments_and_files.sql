-- Add tenant_id to purchase_payments, sale_payments, file_attachments
ALTER TABLE purchase_payment ADD COLUMN tenant_id BIGINT NULL;
CREATE INDEX idx_purchase_payment_tenant_id ON purchase_payment(tenant_id);
ALTER TABLE purchase_payment ADD CONSTRAINT fk_purchase_payment_tenant FOREIGN KEY (tenant_id) REFERENCES tenants(id);
ALTER TABLE sale_payments ADD COLUMN tenant_id BIGINT NULL;
CREATE INDEX idx_sale_payments_tenant_id ON sale_payments(tenant_id);
ALTER TABLE sale_payments ADD CONSTRAINT fk_sale_payments_tenant FOREIGN KEY (tenant_id) REFERENCES tenants(id);
ALTER TABLE file_attachments ADD COLUMN tenant_id BIGINT NULL;
CREATE INDEX idx_file_attachments_tenant_id ON file_attachments(tenant_id);
ALTER TABLE file_attachments ADD CONSTRAINT fk_file_attachments_tenant FOREIGN KEY (tenant_id) REFERENCES tenants(id);
