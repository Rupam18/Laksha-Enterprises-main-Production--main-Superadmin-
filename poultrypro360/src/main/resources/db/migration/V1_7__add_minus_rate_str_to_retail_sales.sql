-- Add minus_rate_str column to retail_sales table for + functionality support
ALTER TABLE retail_sales ADD COLUMN minus_rate_str VARCHAR(20);

-- Update existing records to populate minus_rate_str from minus_rate
UPDATE retail_sales SET minus_rate_str = CAST(minus_rate AS VARCHAR) WHERE minus_rate IS NOT NULL;