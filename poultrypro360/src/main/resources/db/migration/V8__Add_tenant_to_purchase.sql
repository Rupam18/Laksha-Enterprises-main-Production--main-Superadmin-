-- Add tenant_id to purchases
ALTER TABLE purchase ADD COLUMN tenant_id BIGINT NULL;
CREATE INDEX idx_purchase_tenant_id ON purchase(tenant_id);
ALTER TABLE purchase ADD CONSTRAINT fk_purchase_tenant FOREIGN KEY (tenant_id) REFERENCES tenants(id);
