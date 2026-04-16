-- Add tenant_id to vendors
ALTER TABLE vendor ADD COLUMN tenant_id BIGINT NULL;
CREATE INDEX idx_vendor_tenant_id ON vendor(tenant_id);
ALTER TABLE vendor ADD CONSTRAINT fk_vendor_tenant FOREIGN KEY (tenant_id) REFERENCES tenants(id);
