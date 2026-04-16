package com.application.poultrypro360.services;

import com.application.poultrypro360.dto.VendorDTO;
import com.application.poultrypro360.dto.VendorPerformanceMetrics;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;
import java.util.Optional;

    import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

public interface VendorService {

    VendorDTO createVendor(VendorDTO vendorDTO);

    Optional<VendorDTO> getVendorById(Long id);

    Page<VendorDTO> getAllVendors(Pageable pageable);

    VendorDTO updateVendor(Long id, VendorDTO vendorDTO);

    boolean deleteVendor(Long id);
    
    // Vendor search and filtering
    List<VendorDTO> searchVendorsByName(String name);
    
    // Vendor performance analytics
    VendorPerformanceMetrics getVendorPerformanceMetrics(Long vendorId);
    VendorPerformanceMetrics getVendorPerformanceMetrics(Long vendorId, LocalDateTime startDate, LocalDateTime endDate);
    
    // Vendor comparison and ranking
    List<Map<String, Object>> getTopVendorsByAmount(int limit);
    List<Map<String, Object>> getTopVendorsByAmount(int limit, LocalDateTime startDate, LocalDateTime endDate);
    List<Map<String, Object>> getVendorsByTransactionCount(int limit);
    List<Map<String, Object>> getVendorsByTransactionCount(int limit, LocalDateTime startDate, LocalDateTime endDate);
    
    // Vendor reliability metrics
    List<Map<String, Object>> getVendorReliabilityRanking();
    List<Map<String, Object>> getVendorReliabilityRanking(LocalDateTime startDate, LocalDateTime endDate);
    
    // Vendor average order value
    List<Map<String, Object>> getVendorAverageOrderValue();
    List<Map<String, Object>> getVendorAverageOrderValue(LocalDateTime startDate, LocalDateTime endDate);
    
    // Vendor performance summary
    Map<String, Object> getVendorPerformanceSummary();
    Map<String, Object> getVendorPerformanceSummary(LocalDateTime startDate, LocalDateTime endDate);
    
    // Individual vendor analytics
    Map<String, Object> getVendorPaymentAnalytics(Long vendorId);
    Map<String, Object> getVendorPurchaseTrends(Long vendorId, int months);
}
