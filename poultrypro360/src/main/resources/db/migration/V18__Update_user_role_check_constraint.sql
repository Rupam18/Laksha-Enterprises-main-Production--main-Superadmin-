-- Migration to update the role check constraint on the users table
-- This allows the 'SUPER_ADMIN' role to be inserted.

ALTER TABLE users 
DROP CONSTRAINT IF EXISTS users_role_check;

ALTER TABLE users 
ADD CONSTRAINT users_role_check 
CHECK (role IN ('SUPER_ADMIN', 'ADMIN', 'ACCOUNTANT', 'STAFF'));
