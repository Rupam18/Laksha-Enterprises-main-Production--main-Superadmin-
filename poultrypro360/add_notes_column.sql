-- Add notes column to purchases table
-- Run this script in your MySQL database

USE poultrypro360_db;

-- Check if the column already exists
SELECT COLUMN_NAME 
FROM INFORMATION_SCHEMA.COLUMNS 
WHERE TABLE_SCHEMA = 'poultrypro360_db' 
  AND TABLE_NAME = 'purchases' 
  AND COLUMN_NAME = 'notes';

-- Add the notes column if it doesn't exist
ALTER TABLE purchases ADD COLUMN notes TEXT;

-- Verify the column was added
DESCRIBE purchases;
