package com.application.poultrypro360.services.impl;

import com.application.poultrypro360.dto.MortalityTrackingDTO;
import com.application.poultrypro360.entities.*;
import com.application.poultrypro360.exceptions.ResourceNotFoundException;
import com.application.poultrypro360.mappers.MortalityTrackingMapper;
import com.application.poultrypro360.repositories.*;
import com.application.poultrypro360.services.MortalityTrackingService;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Transactional
public class MortalityTrackingServiceImpl implements MortalityTrackingService {

    private final MortalityTrackingRepository mortalityTrackingRepository;
    private final PurchaseRepository purchaseRepository;
    private final SaleRepository saleRepository;
    private final VehicleRepository vehicleRepository;
    private final MortalityTrackingMapper mortalityTrackingMapper;

    private com.application.poultrypro360.entities.User getCurrentUser() {
        org.springframework.security.core.Authentication auth = org.springframework.security.core.context.SecurityContextHolder.getContext().getAuthentication();
        if (auth == null || !(auth.getPrincipal() instanceof com.application.poultrypro360.entities.User)) {
            throw new RuntimeException("User not authenticated");
        }
        return (com.application.poultrypro360.entities.User) auth.getPrincipal();
    }

    @Override
    public MortalityTrackingDTO createMortalityRecord(MortalityTrackingDTO mortalityTrackingDTO) {
        MortalityTracking mortalityTracking = mortalityTrackingMapper.toEntity(mortalityTrackingDTO);
        Long companyId = getCurrentUser().getCompany().getId();
        
        // Set relationships
        if (mortalityTrackingDTO.getPurchaseId() != null) {
            Purchase purchase = purchaseRepository.findByIdAndCompanyId(mortalityTrackingDTO.getPurchaseId(), companyId)
                    .orElseThrow(() -> new ResourceNotFoundException("Purchase", "id", mortalityTrackingDTO.getPurchaseId()));
            mortalityTracking.setPurchase(purchase);
        }
        
        if (mortalityTrackingDTO.getSaleId() != null) {
            Sale sale = saleRepository.findByIdAndCompanyId(mortalityTrackingDTO.getSaleId(), companyId)
                    .orElseThrow(() -> new ResourceNotFoundException("Sale", "id", mortalityTrackingDTO.getSaleId()));
            mortalityTracking.setSale(sale);
        }
        
        if (mortalityTrackingDTO.getVehicleId() != null) {
            Vehicle vehicle = vehicleRepository.findByIdAndCompanyId(mortalityTrackingDTO.getVehicleId(), companyId)
                    .orElseThrow(() -> new ResourceNotFoundException("Vehicle", "id", mortalityTrackingDTO.getVehicleId()));
            mortalityTracking.setVehicle(vehicle);
        }
        
        mortalityTracking.setCompany(getCurrentUser().getCompany());
        MortalityTracking savedRecord = mortalityTrackingRepository.save(mortalityTracking);
        return mortalityTrackingMapper.toDTO(savedRecord);
    }

    @Override
    public MortalityTrackingDTO updateMortalityRecord(Long id, MortalityTrackingDTO mortalityTrackingDTO) {
        Long companyId = getCurrentUser().getCompany().getId();
        MortalityTracking existingRecord = mortalityTrackingRepository.findByIdAndCompanyId(id, companyId)
                .orElseThrow(() -> new ResourceNotFoundException("MortalityTracking", "id", id));
        
        // Update fields
        existingRecord.setRecordDate(mortalityTrackingDTO.getRecordDate());
        existingRecord.setMortalityCount(mortalityTrackingDTO.getMortalityCount());
        existingRecord.setMortalityReason(mortalityTrackingDTO.getMortalityReason());
        if (mortalityTrackingDTO.getEstimatedLoss() != null) {
            existingRecord.setEstimatedLoss(java.math.BigDecimal.valueOf(mortalityTrackingDTO.getEstimatedLoss()));
        } else {
            existingRecord.setEstimatedLoss(null);
        }
        existingRecord.setRemarks(mortalityTrackingDTO.getRemarks());
        existingRecord.setCompany(getCurrentUser().getCompany());
        
        MortalityTracking updatedRecord = mortalityTrackingRepository.save(existingRecord);
        return mortalityTrackingMapper.toDTO(updatedRecord);
    }

    @Override
    @Transactional(readOnly = true)
    public MortalityTrackingDTO getMortalityRecordById(Long id) {
        Long companyId = getCurrentUser().getCompany().getId();
        MortalityTracking mortalityTracking = mortalityTrackingRepository.findByIdAndCompanyId(id, companyId)
                .orElseThrow(() -> new ResourceNotFoundException("MortalityTracking", "id", id));
        return mortalityTrackingMapper.toDTO(mortalityTracking);
    }

    @Override
    @Transactional(readOnly = true)
    public Page<MortalityTrackingDTO> getAllMortalityRecords(Pageable pageable) {
        Long companyId = getCurrentUser().getCompany().getId();
        Page<MortalityTracking> mortalityTrackings = mortalityTrackingRepository.findByCompanyId(companyId, pageable);
        return mortalityTrackings.map(mortalityTrackingMapper::toDTO);
    }

    @Override
    @Transactional(readOnly = true)
    public List<MortalityTrackingDTO> getMortalityRecordsByPurchase(Long purchaseId) {
        Long companyId = getCurrentUser().getCompany().getId();
        List<MortalityTracking> records = mortalityTrackingRepository.findByPurchaseIdAndCompanyId(purchaseId, companyId);
        return records.stream()
                .map(mortalityTrackingMapper::toDTO)
                .collect(Collectors.toList());
    }

    @Override
    @Transactional(readOnly = true)
    public List<MortalityTrackingDTO> getMortalityRecordsBySale(Long saleId) {
        Long companyId = getCurrentUser().getCompany().getId();
        List<MortalityTracking> records = mortalityTrackingRepository.findBySaleIdAndCompanyId(saleId, companyId);
        return records.stream()
                .map(mortalityTrackingMapper::toDTO)
                .collect(Collectors.toList());
    }

    @Override
    @Transactional(readOnly = true)
    public List<MortalityTrackingDTO> getMortalityRecordsByVehicle(Long vehicleId) {
        Long companyId = getCurrentUser().getCompany().getId();
        List<MortalityTracking> records = mortalityTrackingRepository.findByVehicleIdAndCompanyId(vehicleId, companyId);
        return records.stream()
                .map(mortalityTrackingMapper::toDTO)
                .collect(Collectors.toList());
    }

    @Override
    @Transactional(readOnly = true)
    public List<MortalityTrackingDTO> getMortalityRecordsByStage(MortalityStage stage) {
        Long companyId = getCurrentUser().getCompany().getId();
        List<MortalityTracking> records = mortalityTrackingRepository.findByStageAndCompanyId(stage, companyId);
        return records.stream()
                .map(mortalityTrackingMapper::toDTO)
                .collect(Collectors.toList());
    }

    @Override
    @Transactional(readOnly = true)
    public List<MortalityTrackingDTO> getMortalityRecordsByDateRange(LocalDateTime startDate, LocalDateTime endDate) {
        Long companyId = getCurrentUser().getCompany().getId();
        List<MortalityTracking> records = mortalityTrackingRepository.findByRecordDateBetweenAndCompanyId(startDate, endDate, companyId);
        return records.stream()
                .map(mortalityTrackingMapper::toDTO)
                .collect(Collectors.toList());
    }

    @Override
    @Transactional(readOnly = true)
    public Map<String, Object> getMortalityStatistics(LocalDateTime startDate, LocalDateTime endDate) {
        Map<String, Object> statistics = new HashMap<>();
        Long companyId = getCurrentUser().getCompany().getId();
        
        Integer totalMortalityCount = mortalityTrackingRepository.getTotalMortalityCount(startDate, endDate, companyId);
        Double totalMortalityLoss = mortalityTrackingRepository.getTotalMortalityLoss(startDate, endDate, companyId);
        
        statistics.put("totalMortalityCount", totalMortalityCount != null ? totalMortalityCount : 0);
        statistics.put("totalMortalityLoss", totalMortalityLoss != null ? totalMortalityLoss : 0.0);
        
        // Get mortality by stage
        List<Object[]> mortalityByStage = mortalityTrackingRepository.getMortalityCountByStage(startDate, endDate, companyId);
        Map<String, Integer> stageStats = new HashMap<>();
        for (Object[] row : mortalityByStage) {
            MortalityStage stage = (MortalityStage) row[0];
            Long count = (Long) row[1];
            stageStats.put(stage.name(), count.intValue());
        }
        statistics.put("mortalityByStage", stageStats);
        
        return statistics;
    }

    @Override
    @Transactional(readOnly = true)
    public Map<MortalityStage, Integer> getMortalityByStage(LocalDateTime startDate, LocalDateTime endDate) {
        Long companyId = getCurrentUser().getCompany().getId();
        List<Object[]> results = mortalityTrackingRepository.getMortalityCountByStage(startDate, endDate, companyId);
        Map<MortalityStage, Integer> mortalityByStage = new HashMap<>();
        
        for (Object[] row : results) {
            MortalityStage stage = (MortalityStage) row[0];
            Long count = (Long) row[1];
            mortalityByStage.put(stage, count.intValue());
        }
        
        return mortalityByStage;
    }

    @Override
    @Transactional(readOnly = true)
    public Double calculateTotalMortalityLoss(LocalDateTime startDate, LocalDateTime endDate) {
        Long companyId = getCurrentUser().getCompany().getId();
        Double totalLoss = mortalityTrackingRepository.getTotalMortalityLoss(startDate, endDate, companyId);
        return totalLoss != null ? totalLoss : 0.0;
    }

    @Override
    @Transactional(readOnly = true)
    public Map<String, Integer> getMortalityTrends(LocalDateTime startDate, LocalDateTime endDate) {
        Long companyId = getCurrentUser().getCompany().getId();
        List<Object[]> results = mortalityTrackingRepository.getMortalityTrends(startDate, endDate, companyId);
        Map<String, Integer> trends = new HashMap<>();
        
        for (Object[] row : results) {
            String date = row[0].toString();
            Long count = (Long) row[1];
            trends.put(date, count.intValue());
        }
        
        return trends;
    }

    @Override
    public void deleteMortalityRecord(Long id) {
        Long companyId = getCurrentUser().getCompany().getId();
        if (!mortalityTrackingRepository.findByIdAndCompanyId(id, companyId).isPresent()) {
            throw new ResourceNotFoundException("MortalityTracking", "id", id);
        }
        mortalityTrackingRepository.deleteById(id);
    }
}
