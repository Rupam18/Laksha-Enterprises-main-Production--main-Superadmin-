-- Add company_logo column to users table
ALTER TABLE users ADD COLUMN company_logo VARCHAR(255);

-- Add index for better performance
CREATE INDEX idx_users_company_logo ON users(company_logo);