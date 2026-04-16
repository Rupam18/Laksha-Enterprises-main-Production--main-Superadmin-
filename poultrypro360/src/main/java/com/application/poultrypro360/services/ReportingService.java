package com.application.poultrypro360.services;

import com.application.poultrypro360.dto.DashboardMetrics;

import java.time.LocalDateTime;
import java.util.Map;

public interface ReportingService {
    
    // Dashboard metrics
    DashboardMetrics getDashboardMetrics();
    DashboardMetrics getDashboardMetricsForDateRange(LocalDateTime startDate, LocalDateTime endDate);
    
    // Purchase analytics
    Map<String, Double> getPurchaseTrendByMonth(int months);
    Map<String, Double> getPurchaseTrendByDay(int days);
    Map<String, Long> getPurchasesByPaymentStatus();
    Map<String, Double> getTopVendorsByPurchaseAmount(int limit);
    
    // Payment analytics
    Map<String, Double> getPaymentTrendByMonth(int months);
    Map<String, Double> getPaymentTrendByDay(int days);
    Map<String, Double> getPaymentsByMode();
    
    // Vendor performance
    Map<String, Object> getVendorPerformanceMetrics(Long vendorId);
    Map<String, Double> getVendorComparisonByAmount();
    Map<String, Long> getVendorComparisonByTransactionCount();
    
    // Financial summary
    Map<String, Double> getFinancialSummary();
    Map<String, Double> getMonthlyFinancialComparison();
    
    // Growth metrics
    Double getPurchaseGrowthPercentage();
    Double getPaymentGrowthPercentage();
    Double getRevenueGrowthPercentage();
    
    // Sales reports
    Map<String, Double> getSalesTrendByMonth(int months);
    Map<String, Double> getSalesTrendByDay(int days);
    Map<String, Double> getSalesByCustomer(int limit);
    
    // Vehicle transport reports
    Map<String, Object> getVehicleTransportSummary();
    Map<String, Object> getVehicleTransportDetails(Long vehicleId);
    
    // Profit & Loss statement
    Map<String, Object> getProfitLossStatement(LocalDateTime startDate, LocalDateTime endDate);
    
    // Mortality rate analysis
    Map<String, Object> getMortalityAnalysis(LocalDateTime startDate, LocalDateTime endDate);
    
    // Outstanding reports
    Map<String, Object> getVendorOutstandingReport();
    Map<String, Object> getCustomerOutstandingReport();
    
    // Business summary
    Map<String, Object> getBusinessSummary(LocalDateTime startDate, LocalDateTime endDate);
    
    // Export functionality
    byte[] exportToExcel(String reportType, LocalDateTime startDate, LocalDateTime endDate);
    byte[] exportToPdf(String reportType, LocalDateTime startDate, LocalDateTime endDate);
    
    // Enhanced export functionality
    byte[] exportToExcelEnhanced(String reportType, LocalDateTime startDate, LocalDateTime endDate,
                                boolean includeNames, boolean formatExcel, boolean includeColors,
                                boolean includeTableStructure, boolean resolveReferences);
}
