-- Add weight_shrinkage column to purchase table
ALTER TABLE purchase ADD COLUMN IF NOT EXISTS weight_shrinkage DECIMAL(10,2);

-- Add comment for clarity
COMMENT ON COLUMN purchase.weight_shrinkage IS 'Weight difference between purchase and total sales (in kg)';
