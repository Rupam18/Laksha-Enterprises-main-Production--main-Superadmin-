package com.application.poultrypro360.dto;

import lombok.*;
import java.time.LocalDateTime;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ProfitAnalysisDTO {

    private Long transactionId;
    private String transactionType; // PURCHASE or SALE
    private LocalDateTime transactionDate;
    
    // Purchase details
    private Long purchaseId;
    private Double purchaseCost;
    private Integer purchaseQuantity;
    private Double purchaseWeight;
    
    // Sale details
    private Long saleId;
    private Double saleRevenue;
    private Integer saleQuantity;
    private Double saleWeight;
    
    // Expense details
    private Double totalExpenses;
    private Double transportExpenses;
    private Double feedExpenses;
    private Double otherExpenses;
    
    // Profit calculations
    private Double grossProfit; // Sale Revenue - Purchase Cost
    private Double netProfit;   // Gross Profit - Total Expenses
    private Double profitMargin; // (Net Profit / Sale Revenue) * 100
    
    // Mortality impact
    private Integer mortalityCount;
    private Double mortalityLoss;
    
    // Per unit calculations
    private Double profitPerUnit;
    private Double profitPerKg;
}
