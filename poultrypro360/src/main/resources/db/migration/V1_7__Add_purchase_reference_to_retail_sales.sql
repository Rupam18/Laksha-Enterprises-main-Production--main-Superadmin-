-- Add purchase reference to retail_sales table
ALTER TABLE retail_sales 
ADD COLUMN purchase_id BIGINT,
ADD CONSTRAINT fk_retail_sales_purchase 
    FOREIGN KEY (purchase_id) REFERENCES purchases(id);

-- Create index for better query performance
CREATE INDEX idx_retail_sales_purchase_id ON retail_sales(purchase_id);