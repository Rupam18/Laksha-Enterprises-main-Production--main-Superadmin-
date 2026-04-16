package com.application.poultrypro360.dto;

import lombok.*;

import java.time.LocalDateTime;
import java.util.Map;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class VendorPerformanceMetrics {
    
    private Long vendorId;
    private String vendorName;
    
    // Purchase metrics
    private Long totalTransactions;
    private Double totalPurchaseAmount;
    private Double averageOrderValue;
    private Double totalPaidAmount;
    private Double totalBalanceAmount;
    
    // Performance indicators
    private Double paymentCompletionRate;
    private Double averagePaymentDelay;
    private Integer onTimeDeliveryRate;
    
    // Ranking metrics
    private Integer rankByAmount;
    private Integer rankByTransactionCount;
    private Integer rankByReliability;
    
    // Time period
    private LocalDateTime startDate;
    private LocalDateTime endDate;
    
    // Trend data
    private Map<String, Double> monthlyPurchaseTrend;
    private Map<String, Double> monthlyPaymentTrend;
    
    // Comparison with other vendors
    private Double percentageOfTotalBusiness;
    private String performanceGrade; // A, B, C, D based on overall performance
    
    // Quality metrics
    private Double mortalityRate;
    private Double averageWeightPerBird;
    private Integer qualityScore;
}
