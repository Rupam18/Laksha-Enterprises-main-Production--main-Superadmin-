package com.application.poultrypro360.services;

import com.application.poultrypro360.dto.MortalityTrackingDTO;
import com.application.poultrypro360.entities.MortalityStage;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

public interface MortalityTrackingService {

    // Create mortality record
    MortalityTrackingDTO createMortalityRecord(MortalityTrackingDTO mortalityTrackingDTO);
    
    // Update mortality record
    MortalityTrackingDTO updateMortalityRecord(Long id, MortalityTrackingDTO mortalityTrackingDTO);
    
    // Get mortality record by ID
    MortalityTrackingDTO getMortalityRecordById(Long id);
    
    // Get all mortality records with pagination
    Page<MortalityTrackingDTO> getAllMortalityRecords(Pageable pageable);
    
    // Get mortality records by purchase
    List<MortalityTrackingDTO> getMortalityRecordsByPurchase(Long purchaseId);
    
    // Get mortality records by sale
    List<MortalityTrackingDTO> getMortalityRecordsBySale(Long saleId);
    
    // Get mortality records by vehicle
    List<MortalityTrackingDTO> getMortalityRecordsByVehicle(Long vehicleId);
    
    // Get mortality records by stage
    List<MortalityTrackingDTO> getMortalityRecordsByStage(MortalityStage stage);
    
    // Get mortality records by date range
    List<MortalityTrackingDTO> getMortalityRecordsByDateRange(LocalDateTime startDate, LocalDateTime endDate);
    
    // Get mortality statistics
    Map<String, Object> getMortalityStatistics(LocalDateTime startDate, LocalDateTime endDate);
    
    // Get mortality by stage statistics
    Map<MortalityStage, Integer> getMortalityByStage(LocalDateTime startDate, LocalDateTime endDate);
    
    // Calculate total mortality loss
    Double calculateTotalMortalityLoss(LocalDateTime startDate, LocalDateTime endDate);
    
    // Get mortality trends
    Map<String, Integer> getMortalityTrends(LocalDateTime startDate, LocalDateTime endDate);
    
    // Delete mortality record
    void deleteMortalityRecord(Long id);
}
