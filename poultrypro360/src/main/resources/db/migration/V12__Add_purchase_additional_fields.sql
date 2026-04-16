-- Add new optional fields to purchase table
ALTER TABLE purchase 
ADD COLUMN shrinkage DOUBLE DEFAULT NULL,
ADD COLUMN shrinkage_amount DOUBLE DEFAULT NULL,
ADD COLUMN lifting DOUBLE DEFAULT NULL,
ADD COLUMN pune_rate DOUBLE DEFAULT NULL,
ADD COLUMN pune_district_rate DOUBLE DEFAULT NULL,
ADD COLUMN vehicle_filling_date DATETIME(6) DEFAULT NULL;