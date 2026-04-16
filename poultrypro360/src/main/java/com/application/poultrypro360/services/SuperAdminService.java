package com.application.poultrypro360.services;

import com.application.poultrypro360.dto.CompanyDTO;
import com.application.poultrypro360.dto.UserDTO;
import java.util.List;
import java.util.Map;

public interface SuperAdminService {
    List<CompanyDTO> getAllCompanies();
    List<UserDTO> getAllUsers();
    Map<String, Object> getGlobalMetrics();
    List<Map<String, Object>> getMonthlyRevenue();
    List<Map<String, Object>> getCompanyGrowth();
    List<Map<String, Object>> getDailyActiveUsers();
    List<Map<String, Object>> getFeatureUsage();
    Map<String, Object> getCompanyStatusDistribution();

    // Subscriptions
    List<Map<String, Object>> getSubscriptionPlans();
    List<Map<String, Object>> getActiveSubscriptions();
    List<Map<String, Object>> getExpiredSubscriptions();
    Map<String, Object> getSubscriptionSummary();

    // Financials
    Map<String, Object> getFinancialSummary();
    List<Map<String, Object>> getFinancialSales();
    List<Map<String, Object>> getFinancialExpenses();
    List<Map<String, Object>> getFinancialProfit();
    void createCompany(Map<String, Object> data);
}
