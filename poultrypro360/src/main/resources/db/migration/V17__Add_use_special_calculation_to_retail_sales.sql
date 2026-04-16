-- Add use_special_calculation column to retail_sales table
ALTER TABLE retail_sales ADD COLUMN IF NOT EXISTS use_special_calculation BOOLEAN DEFAULT FALSE;

-- Add comment for clarity
COMMENT ON COLUMN retail_sales.use_special_calculation IS '35% weight deduction for amount calculation';
