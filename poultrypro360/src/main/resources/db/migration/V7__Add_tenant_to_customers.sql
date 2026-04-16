-- Add tenant_id to customers
ALTER TABLE customers ADD COLUMN tenant_id BIGINT NULL;
CREATE INDEX idx_customers_tenant_id ON customers(tenant_id);
ALTER TABLE customers ADD CONSTRAINT fk_customers_tenant FOREIGN KEY (tenant_id) REFERENCES tenants(id);
