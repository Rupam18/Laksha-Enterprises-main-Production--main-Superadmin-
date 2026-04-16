-- Add new calculated fields to retail_sales table
ALTER TABLE retail_sales 
ADD COLUMN actual_rate DOUBLE DEFAULT NULL,
ADD COLUMN amount DOUBLE DEFAULT NULL,
ADD COLUMN lif_amount DOUBLE DEFAULT NULL,
ADD COLUMN difference DOUBLE DEFAULT NULL;