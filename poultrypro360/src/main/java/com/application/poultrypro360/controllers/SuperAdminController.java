package com.application.poultrypro360.controllers;

import com.application.poultrypro360.dto.CompanyDTO;
import com.application.poultrypro360.dto.UserDTO;
import com.application.poultrypro360.entities.Company;
import com.application.poultrypro360.entities.User;
import com.application.poultrypro360.services.SuperAdminService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/superadmin")
@RequiredArgsConstructor
@PreAuthorize("hasRole('SUPER_ADMIN')")
public class SuperAdminController {

    private final SuperAdminService superAdminService;

    @GetMapping("/companies")
    public ResponseEntity<List<CompanyDTO>> getAllCompanies() {
        return ResponseEntity.ok(superAdminService.getAllCompanies());
    }

    @GetMapping("/users")
    public ResponseEntity<List<UserDTO>> getAllUsers() {
        return ResponseEntity.ok(superAdminService.getAllUsers());
    }

    @GetMapping("/metrics")
    public ResponseEntity<Map<String, Object>> getMetrics() {
        return ResponseEntity.ok(superAdminService.getGlobalMetrics());
    }

    @GetMapping("/metrics/revenue-monthly")
    public ResponseEntity<List<Map<String, Object>>> getRevenueMonthly() {
        return ResponseEntity.ok(superAdminService.getMonthlyRevenue());
    }

    @GetMapping("/metrics/company-growth")
    public ResponseEntity<List<Map<String, Object>>> getCompanyGrowth() {
        return ResponseEntity.ok(superAdminService.getCompanyGrowth());
    }

    @GetMapping("/metrics/daily-active-users")
    public ResponseEntity<List<Map<String, Object>>> getDailyActiveUsers() {
        return ResponseEntity.ok(superAdminService.getDailyActiveUsers());
    }

    @GetMapping("/metrics/feature-usage")
    public ResponseEntity<List<Map<String, Object>>> getFeatureUsage() {
        return ResponseEntity.ok(superAdminService.getFeatureUsage());
    }

    @GetMapping("/metrics/status-distribution")
    public ResponseEntity<Map<String, Object>> getStatusDistribution() {
        return ResponseEntity.ok(superAdminService.getCompanyStatusDistribution());
    }

    // --- Subscriptions ---

    @GetMapping("/subscriptions/plans")
    public ResponseEntity<List<Map<String, Object>>> getSubscriptionPlans() {
        return ResponseEntity.ok(superAdminService.getSubscriptionPlans());
    }

    @GetMapping("/subscriptions/active")
    public ResponseEntity<List<Map<String, Object>>> getActiveSubscriptions() {
        return ResponseEntity.ok(superAdminService.getActiveSubscriptions());
    }

    @GetMapping("/subscriptions/expired")
    public ResponseEntity<List<Map<String, Object>>> getExpiredSubscriptions() {
        return ResponseEntity.ok(superAdminService.getExpiredSubscriptions());
    }

    @GetMapping("/subscriptions/summary")
    public ResponseEntity<Map<String, Object>> getSubscriptionSummary() {
        return ResponseEntity.ok(superAdminService.getSubscriptionSummary());
    }

    // --- Financials ---

    @GetMapping("/financials/summary")
    public ResponseEntity<Map<String, Object>> getFinancialSummary() {
        return ResponseEntity.ok(superAdminService.getFinancialSummary());
    }

    @GetMapping("/financials/sales")
    public ResponseEntity<List<Map<String, Object>>> getFinancialSales() {
        return ResponseEntity.ok(superAdminService.getFinancialSales());
    }

    @GetMapping("/financials/expenses")
    public ResponseEntity<List<Map<String, Object>>> getFinancialExpenses() {
        return ResponseEntity.ok(superAdminService.getFinancialExpenses());
    }

    @GetMapping("/financials/profit")
    public ResponseEntity<List<Map<String, Object>>> getFinancialProfit() {
        return ResponseEntity.ok(superAdminService.getFinancialProfit());
    }
}
