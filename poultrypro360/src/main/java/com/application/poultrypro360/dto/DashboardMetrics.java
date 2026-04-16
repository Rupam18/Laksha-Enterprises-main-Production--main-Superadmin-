package com.application.poultrypro360.dto;

import lombok.*;

import java.time.LocalDateTime;
import java.util.Map;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class DashboardMetrics {
    
    // Purchase metrics
    private Long totalPurchases;
    private Double totalPurchaseAmount;
    private Double totalOutstandingBalance;
    private Double totalPaidAmount;
    
    // Payment metrics
    private Long totalPayments;
    private Double totalPaymentAmount;
    private Double averagePaymentAmount;
    
    // Vendor metrics
    private Long totalVendors;
    private Long activeVendors;
    
    // Customer metrics
    private Long totalCustomers;
    private Long activeCustomers;
    
    // Sales metrics
    private Long totalSales;
    private Double totalSalesAmount;
    
    // Expense metrics
    private Long totalExpenses;
    private Double totalExpenseAmount;
    
    // Time period
    private LocalDateTime startDate;
    private LocalDateTime endDate;
    
    // Trend data (month-wise or day-wise)
    private Map<String, Double> purchaseTrend;
    private Map<String, Double> paymentTrend;
    private Map<String, Double> salesTrend;
    
    // Top performers
    private Map<String, Double> topVendorsByAmount;
    private Map<String, Double> topCustomersByAmount;
    
    // Payment status distribution
    private Map<String, Long> paymentStatusDistribution;
    
    // Monthly comparisons
    private Double currentMonthPurchases;
    private Double previousMonthPurchases;
    private Double purchaseGrowthPercentage;
    
    private Double currentMonthPayments;
    private Double previousMonthPayments;
    private Double paymentGrowthPercentage;
}
