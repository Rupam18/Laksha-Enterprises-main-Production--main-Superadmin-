-- Add tenant_id to vehicles
ALTER TABLE vehicles ADD COLUMN tenant_id BIGINT NULL;
CREATE INDEX idx_vehicles_tenant_id ON vehicles(tenant_id);
ALTER TABLE vehicles ADD CONSTRAINT fk_vehicles_tenant FOREIGN KEY (tenant_id) REFERENCES tenants(id);
