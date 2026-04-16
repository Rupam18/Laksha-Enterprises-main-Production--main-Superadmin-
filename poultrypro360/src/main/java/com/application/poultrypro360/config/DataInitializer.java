package com.application.poultrypro360.config;

import com.application.poultrypro360.entities.User;
import com.application.poultrypro360.entities.UserRole;
import com.application.poultrypro360.entities.Vendor;
import com.application.poultrypro360.repositories.UserRepository;
import com.application.poultrypro360.repositories.VendorRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import lombok.extern.slf4j.Slf4j;

@Component
@RequiredArgsConstructor
@Slf4j
public class DataInitializer implements CommandLineRunner {

    private final UserRepository userRepository;
    private final VendorRepository vendorRepository;
    private final PasswordEncoder passwordEncoder;
    private final org.springframework.jdbc.core.JdbcTemplate jdbcTemplate;

    @Override
    public void run(String... args) throws Exception {
        // Fix database constraint for SUPER_ADMIN role (required if Flyway is not active)
        try {
            jdbcTemplate.execute("ALTER TABLE users DROP CONSTRAINT IF EXISTS users_role_check");
            jdbcTemplate.execute("ALTER TABLE users ADD CONSTRAINT users_role_check CHECK (role IN ('SUPER_ADMIN', 'ADMIN', 'ACCOUNTANT', 'STAFF'))");
            log.info("Database constraint 'users_role_check' updated successfully.");
        } catch (Exception e) {
            log.warn("Could not update 'users_role_check' constraint (it might not exist or already be correct): {}", e.getMessage());
        }

        // Create default super admin user if not exists
        if (userRepository.findByUsername("superadmin").isEmpty()) {
            User superAdmin = User.builder()
                    .username("superadmin")
                    .password(passwordEncoder.encode("SuperAdmin@123"))
                    .email("super@poultrypro360.com")
                    .fullName("System Super Admin")
                    .role(UserRole.SUPER_ADMIN)
                    .isActive(true)
                    .isAccountNonExpired(true)
                    .isAccountNonLocked(true)
                    .isCredentialsNonExpired(true)
                    .createdBy("SYSTEM")
                    .build();
            userRepository.save(superAdmin);
            log.info("Default superadmin user created: username=superadmin, password=SuperAdmin@123");
        }

        // Create default admin user if no users exist
        if (userRepository.count() == 0) {
            User admin = User.builder()
                    .username("admin")
                    .password(passwordEncoder.encode("admin123"))
                    .email("admin@poultrypro360.com")
                    .fullName("System Administrator")
                    .role(UserRole.ADMIN)
                    .isActive(true)
                    .isAccountNonExpired(true)
                    .isAccountNonLocked(true)
                    .isCredentialsNonExpired(true)
                    .createdBy("SYSTEM")
                    .build();

            userRepository.save(admin);
            log.info("Default admin user created: username=admin, password=admin123");

            // Create default super admin user if not exists
            if (userRepository.findByUsername("superadmin").isEmpty()) {
                User superAdmin = User.builder()
                        .username("superadmin")
                        .password(passwordEncoder.encode("SuperAdmin@123"))
                        .email("super@poultrypro360.com")
                        .fullName("System Super Admin")
                        .role(UserRole.SUPER_ADMIN)
                        .isActive(true)
                        .isAccountNonExpired(true)
                        .isAccountNonLocked(true)
                        .isCredentialsNonExpired(true)
                        .createdBy("SYSTEM")
                        .build();
                userRepository.save(superAdmin);
                log.info("Default superadmin user created: username=superadmin, password=SuperAdmin@123");
            }

            // Create sample accountant user
            User accountant = User.builder()
                    .username("accountant")
                    .password(passwordEncoder.encode("acc123"))
                    .email("accountant@poultrypro360.com")
                    .fullName("Finance Manager")
                    .role(UserRole.ACCOUNTANT)
                    .isActive(true)
                    .isAccountNonExpired(true)
                    .isAccountNonLocked(true)
                    .isCredentialsNonExpired(true)
                    .createdBy("SYSTEM")
                    .build();

            userRepository.save(accountant);
            log.info("Sample accountant user created: username=accountant, password=acc123");

            // Create sample staff user
            User staff = User.builder()
                    .username("staff")
                    .password(passwordEncoder.encode("staff123"))
                    .email("staff@poultrypro360.com")
                    .fullName("Data Entry Staff")
                    .role(UserRole.STAFF)
                    .isActive(true)
                    .isAccountNonExpired(true)
                    .isAccountNonLocked(true)
                    .isCredentialsNonExpired(true)
                    .createdBy("SYSTEM")
                    .build();

            userRepository.save(staff);
            log.info("Sample staff user created: username=staff, password=staff123");
        }

        // Create sample vendors if no vendors exist
        if (vendorRepository.count() == 0) {
            // Sample vendor 1
            Vendor vendor1 = Vendor.builder()
                    .name("Green Valley Poultry Farm")
                    .contactPerson("John Smith")
                    .phone("+1-555-0101")
                    .address("123 Farm Road, Green Valley, CA 90210")
                    .gstNumber("GST123456789")
                    .paymentTerms("30 days")
                    .createdAt(java.time.LocalDateTime.now())
                    .updatedAt(java.time.LocalDateTime.now())
                    .build();

            vendorRepository.save(vendor1);
            log.info("Sample vendor created: Green Valley Poultry Farm");

            // Sample vendor 2
            Vendor vendor2 = Vendor.builder()
                    .name("Sunrise Chicken Co.")
                    .contactPerson("Sarah Johnson")
                    .phone("+1-555-0102")
                    .address("456 Poultry Lane, Sunrise City, TX 75001")
                    .gstNumber("GST987654321")
                    .paymentTerms("15 days")
                    .createdAt(java.time.LocalDateTime.now())
                    .updatedAt(java.time.LocalDateTime.now())
                    .build();

            vendorRepository.save(vendor2);
            log.info("Sample vendor created: Sunrise Chicken Co.");

            // Sample vendor 3
            Vendor vendor3 = Vendor.builder()
                    .name("Mountain View Farms")
                    .contactPerson("Mike Wilson")
                    .phone("+1-555-0103")
                    .address("789 Mountain Road, Denver, CO 80201")
                    .gstNumber("GST456789123")
                    .paymentTerms("45 days")
                    .createdAt(java.time.LocalDateTime.now())
                    .updatedAt(java.time.LocalDateTime.now())
                    .build();

            vendorRepository.save(vendor3);
            log.info("Sample vendor created: Mountain View Farms");

            // Sample vendor 4
            Vendor vendor4 = Vendor.builder()
                    .name("Coastal Poultry Supply")
                    .contactPerson("Lisa Brown")
                    .phone("+1-555-0104")
                    .address("321 Ocean Drive, Miami, FL 33101")
                    .gstNumber("GST789123456")
                    .paymentTerms("30 days")
                    .createdAt(java.time.LocalDateTime.now())
                    .updatedAt(java.time.LocalDateTime.now())
                    .build();

            vendorRepository.save(vendor4);
            log.info("Sample vendor created: Coastal Poultry Supply");
        }

        // --- SAMPLE DATA FOR ANALYTICS ---
        seedAnalyticsData();
        seedLogsData();
        seedPlatformSettings();
    }

    private void seedPlatformSettings() {
        try {
            log.info("Ensuring platform settings table exists and seeding default data...");
            
            jdbcTemplate.execute("""
                CREATE TABLE IF NOT EXISTS platform_settings (
                    id SERIAL PRIMARY KEY,
                    platform_name VARCHAR(255),
                    support_email VARCHAR(255),
                    support_phone VARCHAR(50),
                    logo_url TEXT,
                    primary_color VARCHAR(10),
                    currency VARCHAR(10),
                    tax_percentage DECIMAL,
                    password_min_length INT DEFAULT 8,
                    session_timeout INT DEFAULT 60,
                    enable_analytics BOOLEAN DEFAULT true,
                    enable_subscriptions BOOLEAN DEFAULT true,
                    enable_logs BOOLEAN DEFAULT true,
                    enable_multi_tenant BOOLEAN DEFAULT true,
                    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
                )
            """);

            Integer settingsCount = jdbcTemplate.queryForObject("SELECT COUNT(*) FROM platform_settings", Integer.class);
            if (settingsCount != null && settingsCount == 0) {
                jdbcTemplate.execute("""
                    INSERT INTO platform_settings (
                        platform_name, support_email, support_phone, 
                        currency, tax_percentage, primary_color, 
                        enable_analytics, enable_subscriptions, 
                        enable_logs, enable_multi_tenant
                    ) VALUES (
                        'PoultryPro360', 'support@poultrypro360.com', '9999999999', 
                        'INR', 18, '#F59E0B', 
                        true, true, true, true
                    )
                """);
                log.info("Default platform settings seeded.");
            }
        } catch (Exception e) {
            log.warn("Platform settings initialization failed: {}", e.getMessage());
        }
    }

    private void seedLogsData() {
        try {
            log.info("Ensuring log tables exist and seeding test data...");
            
            // 1. Create activity_logs table
            jdbcTemplate.execute("""
                CREATE TABLE IF NOT EXISTS activity_logs (
                    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
                    user_id BIGINT,
                    action VARCHAR(255),
                    entity VARCHAR(255),
                    status VARCHAR(50),
                    ip_address VARCHAR(50),
                    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
                )
            """);

            // 2. Create api_logs table
            jdbcTemplate.execute("""
                CREATE TABLE IF NOT EXISTS api_logs (
                    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
                    endpoint VARCHAR(255),
                    method VARCHAR(10),
                    status_code INT,
                    response_time INT,
                    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
                )
            """);

            // 3. Seed test data if empty
            Integer activityCount = jdbcTemplate.queryForObject("SELECT COUNT(*) FROM activity_logs", Integer.class);
            if (activityCount != null && activityCount == 0) {
                jdbcTemplate.execute("""
                    INSERT INTO activity_logs (user_id, action, entity, status, ip_address)
                    SELECT id, 'LOGIN', 'USER', 'SUCCESS', '127.0.0.1' FROM users LIMIT 10
                """);
            } else {
                // Ensure at least some LOGIN actions exist for the summary
                jdbcTemplate.execute("""
                    INSERT INTO activity_logs (user_id, action, entity, status, ip_address)
                    SELECT id, 'LOGIN', 'USER', 'SUCCESS', '127.0.0.1' FROM users WHERE role = 'SUPER_ADMIN' LIMIT 5
                """);
            }

            Integer apiCount = jdbcTemplate.queryForObject("SELECT COUNT(*) FROM api_logs", Integer.class);
            if (apiCount != null && apiCount == 0) {
                jdbcTemplate.execute("""
                    INSERT INTO api_logs (endpoint, method, status_code, response_time)
                    VALUES ('/api/login', 'POST', 200, 120),
                           ('/api/superadmin/companies', 'GET', 200, 450),
                           ('/api/superadmin/users', 'GET', 200, 320)
                """);
            }

            log.info("Logs infrastructure and test data initialized successfully.");
        } catch (Exception e) {
            log.warn("Logs initialization skipped or failed (common if DB user lacks permissions): {}", e.getMessage());
        }
    }

    private void seedAnalyticsData() {
        try {
            Integer companyCount = jdbcTemplate.queryForObject("SELECT COUNT(*) FROM companies", Integer.class);
            if (companyCount != null && companyCount <= 1) { // Only seed if empty or just systemic entries
                log.info("Seeding sample analytics data...");

                // 1. Insert Sample Companies with spread-out dates
                jdbcTemplate.execute("INSERT INTO companies (name, owner_name, email, is_active, created_at) VALUES " +
                        "('Skyline Broilers', 'Alice Smith', 'alice@skyline.com', true, NOW() - INTERVAL '25 days'), " +
                        "('Golden Hatchery', 'Bob Jones', 'bob@golden.com', true, NOW() - INTERVAL '18 days'), " +
                        "('Apex Poultry', 'Charlie Brown', 'charlie@apex.com', false, NOW() - INTERVAL '12 days'), " +
                        "('Metro Coop', 'Diana Prince', 'diana@metro.com', true, NOW() - INTERVAL '5 days')");

                // Get a valid company ID for linking
                Long companyId = jdbcTemplate.queryForObject("SELECT id FROM companies LIMIT 1", Long.class);
                Long userId = jdbcTemplate.queryForObject("SELECT id FROM users LIMIT 1", Long.class);

                // 2. Insert at least one Customer (Sales require a customer)
                jdbcTemplate.execute("INSERT INTO customers (name, company_id, created_by, buyer_type, is_active, created_at) VALUES " +
                        "('Global Retailers', " + companyId + ", " + userId + ", 'RETAILER', true, NOW() - INTERVAL '30 days')");
                
                Long customerId = jdbcTemplate.queryForObject("SELECT id FROM customers LIMIT 1", Long.class);

                // 3. Insert Sample Sales for Revenue chart (last 6 months)
                // Use the valid company and customer IDs
                jdbcTemplate.execute("INSERT INTO sales (company_id, customer_id, sale_amount, sale_date, quantity, rate_per_unit, created_at) VALUES " +
                        "(" + companyId + ", " + customerId + ", 45000, NOW() - INTERVAL '5 months', 100, 450, NOW() - INTERVAL '5 months'), " +
                        "(" + companyId + ", " + customerId + ", 52000, NOW() - INTERVAL '4 months', 120, 433, NOW() - INTERVAL '4 months'), " +
                        "(" + companyId + ", " + customerId + ", 61000, NOW() - INTERVAL '3 months', 150, 406, NOW() - INTERVAL '3 months'), " +
                        "(" + companyId + ", " + customerId + ", 38000, NOW() - INTERVAL '2 months', 80, 475, NOW() - INTERVAL '2 months'), " +
                        "(" + companyId + ", " + customerId + ", 72000, NOW() - INTERVAL '1 month', 200, 360, NOW() - INTERVAL '1 month'), " +
                        "(" + companyId + ", " + customerId + ", 85000, NOW() - INTERVAL '10 days', 210, 404, NOW() - INTERVAL '10 days')");

                // 4. Insert Sample Audit Logs for DAU and Feature Usage
                // Daily Logins (DAU)
                for (int i = 0; i < 30; i++) {
                    int loginsToday = 5 + (int)(Math.random() * 15); // Random users between 5 and 20
                    for (int u = 1; u <= loginsToday; u++) {
                        jdbcTemplate.execute("INSERT INTO audit_logs (username, user_id, action, entity_name, entity_id, timestamp) VALUES " +
                                "('user" + u + "', " + u + ", 'LOGIN', 'AUTHENTICATION', " + u + ", NOW() - INTERVAL '" + i + " days')");
                    }
                }

                // Feature Usage actions
                jdbcTemplate.execute("INSERT INTO audit_logs (username, user_id, action, entity_name, entity_id, timestamp) VALUES " +
                        "('admin', 1, 'CREATE', 'Sale', 101, NOW() - INTERVAL '20 minutes'), " +
                        "('admin', 1, 'CREATE', 'Expense', 201, NOW() - INTERVAL '30 minutes'), " +
                        "('admin', 1, 'CREATE', 'Purchase', 301, NOW() - INTERVAL '10 minutes'), " +
                        "('staff', 3, 'UPDATE', 'Inventory', 401, NOW() - INTERVAL '40 minutes'), " +
                        "('accountant', 2, 'EXPORT', 'Report', 501, NOW() - INTERVAL '50 minutes')");

                // 5. Insert Sample Subscriptions
                // Active Subscriptions
                jdbcTemplate.execute("INSERT INTO subscriptions (company_id, plan_name, price, billing_cycle, status, payment_status, start_date, end_date) VALUES " +
                        "(1, 'PRO', 999, 'MONTHLY', 'ACTIVE', 'PAID', NOW() - INTERVAL '15 days', NOW() + INTERVAL '15 days'), " +
                        "(2, 'ENTERPRISE', 4999, 'MONTHLY', 'ACTIVE', 'PAID', NOW() - INTERVAL '5 days', NOW() + INTERVAL '25 days'), " +
                        "(4, 'FREE', 0, 'MONTHLY', 'ACTIVE', 'PAID', NOW() - INTERVAL '20 days', NOW() + INTERVAL '10 days')");

                // Expired Subscriptions
                jdbcTemplate.execute("INSERT INTO subscriptions (company_id, plan_name, price, billing_cycle, status, payment_status, start_date, end_date) VALUES " +
                        "(3, 'PRO', 999, 'MONTHLY', 'EXPIRED', 'PAID', NOW() - INTERVAL '45 days', NOW() - INTERVAL '15 days'), " +
                        "(1, 'FREE', 0, 'MONTHLY', 'EXPIRED', 'PAID', NOW() - INTERVAL '75 days', NOW() - INTERVAL '45 days')");

                log.info("Sample analytics and subscription data seeded successfully.");
            }
        } catch (Exception e) {
            log.warn("Analytics seeding skipped or failed: {}", e.getMessage());
            e.printStackTrace(); // Log full stack trace for debugging
        }
    }
}
