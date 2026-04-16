-- Migration script to add missing columns to companies and sales tables safely

-- 1. Add last_active_at to companies
DO $$ 
BEGIN 
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='companies' AND column_name='last_active_at') THEN
        ALTER TABLE companies ADD COLUMN last_active_at TIMESTAMP;
    END IF;
END $$;

-- 2. Add other missing columns to companies safely
DO $$ 
BEGIN 
    -- 2a. Handle owner_name
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='companies' AND column_name='owner_name') THEN
        ALTER TABLE companies ADD COLUMN owner_name VARCHAR(255);
    END IF;

    -- 2b. Handle email
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='companies' AND column_name='email') THEN
        ALTER TABLE companies ADD COLUMN email VARCHAR(255) UNIQUE;
    END IF;

    -- 2c. Handle is_active
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='companies' AND column_name='is_active') THEN
        ALTER TABLE companies ADD COLUMN is_active BOOLEAN DEFAULT TRUE;
    END IF;

    -- 2d. Handle company_name with safe 3-step migration for existing data
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='companies' AND column_name='company_name') THEN
        -- Step 1: Add column without NOT NULL
        ALTER TABLE companies ADD COLUMN company_name VARCHAR(255);
        
        -- Step 2: Fill existing data (Renaming 'name' to 'company_name' if it exists, otherwise use default)
        IF EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='companies' AND column_name='name') THEN
            UPDATE companies SET company_name = name WHERE company_name IS NULL;
            -- We keep 'name' for a moment or drop it later if confirmed safe
        END IF;
        
        UPDATE companies SET company_name = 'Default Company' WHERE company_name IS NULL;
        
        -- Step 3: Add NOT NULL constraint
        ALTER TABLE companies ALTER COLUMN company_name SET NOT NULL;
    END IF;
END $$;

-- 3. Fix sales table schema
DO $$ 
BEGIN 
    IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='sales' AND column_name='sale_date') THEN
        ALTER TABLE sales ADD COLUMN sale_date TIMESTAMP;
        -- Populate it with created_at values if they exist
        IF EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='sales' AND column_name='created_at') THEN
            UPDATE sales SET sale_date = created_at WHERE sale_date IS NULL;
        END IF;
        
        UPDATE sales SET sale_date = CURRENT_TIMESTAMP WHERE sale_date IS NULL;
        ALTER TABLE sales ALTER COLUMN sale_date SET NOT NULL;
    END IF;
END $$;
