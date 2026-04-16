package com.application.poultrypro360.services.impl;

import com.application.poultrypro360.dto.CompanyDTO;
import com.application.poultrypro360.dto.UserDTO;
import com.application.poultrypro360.entities.Company;
import com.application.poultrypro360.entities.User;
import com.application.poultrypro360.entities.Subscription;
import com.application.poultrypro360.entities.UserRole;
import com.application.poultrypro360.mappers.CompanyMapper;
import com.application.poultrypro360.mappers.UserMapper;
import com.application.poultrypro360.repositories.AuditLogRepository;
import com.application.poultrypro360.repositories.CompanyRepository;
import com.application.poultrypro360.repositories.SaleRepository;
import com.application.poultrypro360.repositories.UserRepository;
import com.application.poultrypro360.repositories.SubscriptionRepository;
import com.application.poultrypro360.services.SuperAdminService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.jdbc.core.JdbcTemplate;

import java.time.LocalDateTime;
import java.util.Arrays;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Slf4j
@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class SuperAdminServiceImpl implements SuperAdminService {

    private final CompanyRepository companyRepository;
    private final UserRepository userRepository;
    private final SaleRepository saleRepository;
    private final AuditLogRepository auditLogRepository;
    private final SubscriptionRepository subscriptionRepository;
    private final CompanyMapper companyMapper;
    private final UserMapper userMapper;
    private final JdbcTemplate jdbcTemplate;
    private final org.springframework.security.crypto.password.PasswordEncoder passwordEncoder;

    @Override
    public List<CompanyDTO> getAllCompanies() {
        return companyRepository.findAll().stream()
                .map(companyMapper::toDTO)
                .collect(Collectors.toList());
    }

    @Override
    public List<UserDTO> getAllUsers() {
        return userRepository.findAll().stream()
                .map(userMapper::toDTO)
                .collect(Collectors.toList());
    }

    @Override
    public Map<String, Object> getGlobalMetrics() {
        try {
            Map<String, Object> metrics = new HashMap<String, Object>();
            
            long totalCompanies = companyRepository.count();
            long totalUsers = userRepository.count();
            Double totalRevenue = saleRepository.calculateGlobalRevenue();
            
            // Active companies (last_active_at within 7 days)
            LocalDateTime sevenDaysAgo = LocalDateTime.now().minusDays(7);
            long activeCompanies = companyRepository.countActiveCompaniesSince(sevenDaysAgo);

            metrics.put("totalCompanies", totalCompanies);
            metrics.put("totalUsers", totalUsers);
            metrics.put("totalRevenue", totalRevenue != null ? totalRevenue : 0.0);
            metrics.put("activeCompanies", activeCompanies);
            
            return metrics;
        } catch (Exception e) {
            log.error("Error fetching global metrics", e);
            throw new RuntimeException("Failed to fetch global metrics: " + e.getMessage(), e);
        }
    }

    @Override
    public List<Map<String, Object>> getMonthlyRevenue() {
        try {
            String sql = "SELECT " +
                        "TO_CHAR(created_at, 'Mon') as month, " +
                        "COALESCE(SUM(total_amount), 0) as revenue " +
                        "FROM sales " +
                        "WHERE created_at >= CURRENT_DATE - INTERVAL '6 months' " +
                        "GROUP BY DATE_TRUNC('month', created_at), TO_CHAR(created_at, 'Mon') " +
                        "ORDER BY DATE_TRUNC('month', created_at)";
            return jdbcTemplate.queryForList(sql);
        } catch (Exception e) {
            log.error("Error fetching monthly revenue", e);
            throw new RuntimeException("Failed to fetch monthly revenue: " + e.getMessage(), e);
        }
    }

    @Override
    public List<Map<String, Object>> getCompanyGrowth() {
        try {
            String sql = "SELECT " +
                        "CONCAT('Week ', DENSE_RANK() OVER (ORDER BY DATE_TRUNC('week', created_at))) as week, " +
                        "COUNT(*) as count " +
                        "FROM companies " +
                        "WHERE created_at >= CURRENT_DATE - INTERVAL '4 weeks' " +
                        "GROUP BY DATE_TRUNC('week', created_at) " +
                        "ORDER BY DATE_TRUNC('week', created_at)";
            return jdbcTemplate.queryForList(sql);
        } catch (Exception e) {
            log.error("Error fetching company growth", e);
            throw new RuntimeException("Failed to fetch company growth: " + e.getMessage(), e);
        }
    }

    @Override
    public List<Map<String, Object>> getDailyActiveUsers() {
        try {
            String sql = "SELECT " +
                        "CAST(timestamp AS date) as date, " +
                        "COUNT(DISTINCT user_id) as users " +
                        "FROM audit_logs " +
                        "WHERE action = 'LOGIN' AND timestamp >= CURRENT_DATE - INTERVAL '30 days' " +
                        "GROUP BY CAST(timestamp AS date) " +
                        "ORDER BY CAST(timestamp AS date)";
            return jdbcTemplate.queryForList(sql).stream()
                    .map(row -> {
                        Map<String, Object> map = new HashMap<String, Object>();
                        Object dateObj = row.get("date");
                        map.put("date", dateObj != null ? dateObj.toString() : "Unknown");
                        map.put("users", row.getOrDefault("users", 0));
                        return map;
                    })
                    .collect(Collectors.toList());
        } catch (Exception e) {
            log.error("Error fetching DAU", e);
            throw new RuntimeException("Failed to fetch DAU: " + e.getMessage(), e);
        }
    }

    @Override
    public List<Map<String, Object>> getFeatureUsage() {
        try {
            String sql = "SELECT " +
                        "entity_name as feature, " +
                        "COUNT(*) as count " +
                        "FROM audit_logs " +
                        "WHERE timestamp >= CURRENT_DATE - INTERVAL '30 days' " +
                        "GROUP BY entity_name " +
                        "ORDER BY count DESC";
            return jdbcTemplate.queryForList(sql);
        } catch (Exception e) {
            log.error("Error fetching feature usage", e);
            throw new RuntimeException("Failed to fetch feature usage: " + e.getMessage(), e);
        }
    }

    @Override
    public Map<String, Object> getCompanyStatusDistribution() {
        try {
            String sql = "SELECT is_active, COUNT(*) as count FROM companies GROUP BY is_active";
            List<Map<String, Object>> rows = jdbcTemplate.queryForList(sql);
            Map<String, Object> distribution = new HashMap<String, Object>();
            for (Map<String, Object> row : rows) {
                Boolean isActive = (Boolean) row.get("is_active");
                String status = (isActive != null && isActive) ? "Active" : "Inactive";
                distribution.put(status, row.getOrDefault("count", 0));
            }
            return distribution;
        } catch (Exception e) {
            log.error("Error fetching status distribution", e);
            throw new RuntimeException("Failed to fetch status distribution: " + e.getMessage(), e);
        }
    }

    // --- Subscriptions Implementation ---

    @Override
    public List<Map<String, Object>> getSubscriptionPlans() {
        Map<String, Object> free = new HashMap<String, Object>();
        free.put("id", 1); free.put("plan_name", "FREE"); free.put("price", 0); free.put("billing_cycle", "MONTHLY"); free.put("popular", false);
        
        Map<String, Object> pro = new HashMap<String, Object>();
        pro.put("id", 2); pro.put("plan_name", "PRO"); pro.put("price", 999); pro.put("billing_cycle", "MONTHLY"); pro.put("popular", true);
        
        Map<String, Object> ent = new HashMap<String, Object>();
        ent.put("id", 3); ent.put("plan_name", "ENTERPRISE"); ent.put("price", 4999); ent.put("billing_cycle", "MONTHLY"); ent.put("popular", false);
        
        return Arrays.asList(free, pro, ent);
    }

    @Override
    public List<Map<String, Object>> getActiveSubscriptions() {
        String sql = "SELECT " +
                    "s.id, c.company_name, s.plan_name, s.price, " +
                    "s.start_date, s.end_date, s.payment_status, s.status " +
                    "FROM subscriptions s " +
                    "JOIN companies c ON s.company_id = c.id " +
                    "WHERE s.status = 'ACTIVE' " +
                    "ORDER BY s.start_date DESC";
        return jdbcTemplate.queryForList(sql);
    }

    @Override
    public List<Map<String, Object>> getExpiredSubscriptions() {
        String sql = "SELECT " +
                    "s.id, c.company_name, s.plan_name, s.price, " +
                    "s.start_date, s.end_date, s.status " +
                    "FROM subscriptions s " +
                    "JOIN companies c ON s.company_id = c.id " +
                    "WHERE s.status = 'EXPIRED' " +
                    "ORDER BY s.end_date DESC";
        return jdbcTemplate.queryForList(sql);
    }

    @Override
    public Map<String, Object> getSubscriptionSummary() {
        try {
            Map<String, Object> summary = new HashMap<String, Object>();
            summary.put("total", subscriptionRepository.count());
            summary.put("active", (long) subscriptionRepository.findByStatus("ACTIVE").size());
            summary.put("expired", (long) subscriptionRepository.findByStatus("EXPIRED").size());
            
            Double mrr = jdbcTemplate.queryForObject(
                "SELECT SUM(price) FROM subscriptions WHERE status = 'ACTIVE' AND billing_cycle = 'MONTHLY'",
                Double.class
            );
            summary.put("monthlyRevenue", mrr != null ? mrr : 0.0);
            
            return summary;
        } catch (Exception e) {
            log.error("Error fetching subscription summary", e);
            throw new RuntimeException("Failed to fetch subscription summary: " + e.getMessage(), e);
        }
    }

    @Scheduled(cron = "0 0 * * * *") // Every hour
    @Transactional
    public void autoExpireSubscriptions() {
        log.info("Running automated subscription expiry task...");
        int updated = subscriptionRepository.updateExpiredSubscriptions(LocalDateTime.now());
        if (updated > 0) {
            log.info("Successfully expired {} subscriptions.", updated);
        }
    }

    // --- Financials Implementation ---

    @Override
    public Map<String, Object> getFinancialSummary() {
        try {
            String sql = "SELECT " +
                        "(SELECT COALESCE(SUM(total_amount), 0) FROM sales) as totalRevenue, " +
                        "(SELECT COALESCE(SUM(amount), 0) FROM expenses) as totalExpenses, " +
                        "((SELECT COALESCE(SUM(total_amount), 0) FROM sales) - (SELECT COALESCE(SUM(amount), 0) FROM expenses)) as netProfit, " +
                        "(SELECT COUNT(*) FROM companies WHERE is_active = true) as activeCompanies";
            return jdbcTemplate.queryForMap(sql);
        } catch (Exception e) {
            log.error("Error fetching financial summary", e);
            throw new RuntimeException("Failed to fetch financial summary: " + e.getMessage(), e);
        }
    }

    @Override
    public List<Map<String, Object>> getFinancialSales() {
        try {
            String sql = "SELECT " +
                        "DATE(created_at) as date, " +
                        "SUM(total_amount) as total_sales " +
                        "FROM sales " +
                        "GROUP BY DATE(created_at) " +
                        "ORDER BY DATE(created_at)";
            return jdbcTemplate.queryForList(sql);
        } catch (Exception e) {
            log.error("Error fetching financial sales", e);
            throw new RuntimeException("Failed to fetch financial sales: " + e.getMessage(), e);
        }
    }

    @Override
    public List<Map<String, Object>> getFinancialExpenses() {
        try {
            String sql = "SELECT " +
                        "ec.name as category, " +
                        "SUM(e.amount) as total " +
                        "FROM expenses e " +
                        "LEFT JOIN expense_categories ec ON e.category_id = ec.id " +
                        "GROUP BY ec.name";
            return jdbcTemplate.queryForList(sql);
        } catch (Exception e) {
            log.error("Error fetching financial expenses", e);
            throw new RuntimeException("Failed to fetch financial expenses: " + e.getMessage(), e);
        }
    }

    @Override
    public List<Map<String, Object>> getFinancialProfit() {
        try {
            String sql = "SELECT " +
                        "s_daily.date, " +
                        "(COALESCE(s_daily.total_sales, 0) - COALESCE(e_daily.total_expenses, 0)) as profit " +
                        "FROM " +
                        "(SELECT DATE(created_at) as date, SUM(total_amount) as total_sales FROM sales GROUP BY DATE(created_at)) s_daily " +
                        "FULL OUTER JOIN " +
                        "(SELECT DATE(created_at) as date, SUM(amount) as total_expenses FROM expenses GROUP BY DATE(created_at)) e_daily " +
                        "ON s_daily.date = e_daily.date " +
                        "ORDER BY date";
            return jdbcTemplate.queryForList(sql);
        } catch (Exception e) {
            log.error("Error fetching financial profit", e);
            throw new RuntimeException("Failed to fetch financial profit: " + e.getMessage(), e);
        }
    }

    @Override
    @Transactional
    public void createCompany(Map<String, Object> data) {
        log.info("Creating new company: {}", data.get("companyName"));

        String companyEmail = (String) data.get("companyEmail");
        String ownerEmail = (String) data.get("ownerEmail");

        // 1. Validation
        if (companyRepository.existsByEmail(companyEmail)) {
            throw new IllegalArgumentException("A company with this email already exists.");
        }
        if (userRepository.existsByEmail(ownerEmail) || userRepository.existsByUsername(ownerEmail)) {
            throw new IllegalArgumentException("The owner email/username is already in use by another account.");
        }
        
        // 2. Create and Save Company
        Company company = Company.builder()
                .name((String) data.get("companyName"))
                .email(companyEmail)
                .ownerName((String) data.get("ownerName"))
                .isActive(data.get("isActive") != null ? (Boolean) data.get("isActive") : true)
                .createdAt(LocalDateTime.now()) // Explicitly set to avoid null constraint before commit
                .build();
        
        log.info("Saving company entity...");
        company = companyRepository.save(company);

        // 3. Create and Save Admin User
        log.info("Creating admin user for company: {}", company.getId());
        String hashedPassword = passwordEncoder.encode((String) data.get("password"));
        User admin = User.builder()
                .username(ownerEmail)
                .email(ownerEmail)
                .password(hashedPassword)
                .fullName((String) data.get("ownerName"))
                .role(UserRole.ADMIN)
                .company(company)
                .isActive(true)
                .isAccountNonExpired(true)
                .isAccountNonLocked(true)
                .isCredentialsNonExpired(true)
                .createdBy("SYSTEM")
                .createdAt(LocalDateTime.now())
                .build();
        
        userRepository.save(admin);

        // 4. Create and Save Initial Subscription
        log.info("Creating subscription for company: {}", company.getId());
        String planName = (String) data.get("plan");
        Double price = 0.0;
        try {
            String priceStr = String.valueOf(data.getOrDefault("price", "999"));
            price = Double.parseDouble(priceStr);
        } catch (Exception e) {
            price = planName.equalsIgnoreCase("FREE") ? 0.0 : 999.0;
        }
        
        Subscription subscription = Subscription.builder()
                .company(company)
                .planName(planName)
                .price(price)
                .billingCycle("MONTHLY")
                .status("ACTIVE")
                .paymentStatus("PAID")
                .startDate(LocalDateTime.now())
                .endDate(LocalDateTime.now().plusMonths(1))
                .createdAt(LocalDateTime.now())
                .build();
        
        subscriptionRepository.save(subscription);

        // 5. Log activity
        try {
            jdbcTemplate.update("""
                INSERT INTO activity_logs (user_id, action, entity, status, ip_address)
                VALUES ((SELECT id FROM users WHERE role = 'SUPER_ADMIN' LIMIT 1), 'CREATE', 'COMPANY', 'SUCCESS', '127.0.0.1')
            """);
        } catch (Exception e) {
            log.warn("Activity log insertion failed (non-critical): {}", e.getMessage());
        }
        
        log.info("Company and Admin user successfully created for: {}", company.getName());
    }
}
