package com.application.poultrypro360.services;

import com.application.poultrypro360.dto.ProfitAnalysisDTO;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

public interface ProfitAnalysisService {

    // Calculate profit for specific purchase-sale cycle
    ProfitAnalysisDTO calculateProfitForTransaction(Long purchaseId, Long saleId);
    
    // Get profit analysis for date range
    List<ProfitAnalysisDTO> getProfitAnalysisForDateRange(LocalDateTime startDate, LocalDateTime endDate);
    
    // Get profit summary by vendor
    Map<String, Double> getProfitByVendor(LocalDateTime startDate, LocalDateTime endDate);
    
    // Get profit summary by customer
    Map<String, Double> getProfitByCustomer(LocalDateTime startDate, LocalDateTime endDate);
    
    // Get profit summary by vehicle
    Map<String, Double> getProfitByVehicle(LocalDateTime startDate, LocalDateTime endDate);
    
    // Get overall profit/loss statement
    Map<String, Double> getProfitLossStatement(LocalDateTime startDate, LocalDateTime endDate);
    
    // Calculate mortality impact on profit
    Double calculateMortalityImpact(Long purchaseId, Long saleId);
    
    // Get expense impact on profit margins
    Map<String, Double> getExpenseImpactAnalysis(LocalDateTime startDate, LocalDateTime endDate);
}
