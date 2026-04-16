-- SaaS Migration Phase 1: Company Foundation

-- 1. Create companies table if it doesn't exist
CREATE TABLE IF NOT EXISTS companies (
    id BIGSERIAL PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 2. Add company_id column to users table if it doesn't exist
DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='users' AND column_name='company_id') THEN
        ALTER TABLE users ADD COLUMN company_id BIGINT REFERENCES companies(id);
    END IF;
END $$;

-- 3. Create a Default Company if none exists
INSERT INTO companies (name, created_at)
SELECT 'Default Company', CURRENT_TIMESTAMP
WHERE NOT EXISTS (SELECT 1 FROM companies WHERE name = 'Default Company');

-- 4. Assign all existing users to the first company (assuming ID 1)
UPDATE users 
SET company_id = (SELECT id FROM companies ORDER BY id ASC LIMIT 1)
WHERE company_id IS NULL;
