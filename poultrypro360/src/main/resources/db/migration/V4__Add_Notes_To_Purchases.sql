-- Add notes column to purchases table
-- This script adds the notes field to store additional notes about purchases

-- Add notes column to purchases table
ALTER TABLE purchases ADD COLUMN notes TEXT;

-- Add index for notes field for better search performance (optional, for full-text search)
-- CREATE INDEX idx_purchase_notes ON purchases(notes(100));
