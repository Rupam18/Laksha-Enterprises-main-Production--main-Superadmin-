-- Add company_name column to purchases table
-- This script adds the company_name field to store company names like SUGUNA, PREMIUM, VENKEYS

-- Add company_name column to purchases table
ALTER TABLE purchases ADD COLUMN company_name VARCHAR(255);

-- Add index for company_name for better search performance
CREATE INDEX idx_purchase_company_name ON purchases(company_name);

-- Add composite index for vendor and company name searches
CREATE INDEX idx_purchase_vendor_company ON purchases(vendor_id, company_name);
