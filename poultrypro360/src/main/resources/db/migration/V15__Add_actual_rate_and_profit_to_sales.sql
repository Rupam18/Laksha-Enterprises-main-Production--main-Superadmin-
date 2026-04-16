-- Add actual_rate and profit columns to sales table
ALTER TABLE sales ADD COLUMN actual_rate DECIMAL(10,2);
ALTER TABLE sales ADD COLUMN profit DECIMAL(10,2);