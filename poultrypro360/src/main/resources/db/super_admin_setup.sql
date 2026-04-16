-- SQL Script to setup SUPER_ADMIN user
-- Note: Password 'SuperAdmin@123' (BCrypt hashed)
-- Use this script to manually insert the first super admin if needed.

INSERT INTO users (username, password, full_name, role, is_active, created_at, is_account_non_expired, is_account_non_locked, is_credentials_non_expired)
SELECT 'superadmin', '$2a$10$8.UnVuG9HHgffUDAlk8qn.6nQH22LtgWlVBW6WEn9Z6YyXl07pS9.', 'System Super Admin', 'SUPER_ADMIN', true, NOW(), true, true, true
WHERE NOT EXISTS (SELECT 1 FROM users WHERE role = 'SUPER_ADMIN');
