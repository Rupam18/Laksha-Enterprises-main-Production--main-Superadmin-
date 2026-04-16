-- Add tenant_id to sales and expenses
ALTER TABLE sales ADD COLUMN tenant_id BIGINT NULL;
CREATE INDEX idx_sales_tenant_id ON sales(tenant_id);
ALTER TABLE sales ADD CONSTRAINT fk_sales_tenant FOREIGN KEY (tenant_id) REFERENCES tenants(id);
ALTER TABLE expenses ADD COLUMN tenant_id BIGINT NULL;
CREATE INDEX idx_expenses_tenant_id ON expenses(tenant_id);
ALTER TABLE expenses ADD CONSTRAINT fk_expenses_tenant FOREIGN KEY (tenant_id) REFERENCES tenants(id);
