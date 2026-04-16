package com.application.poultrypro360.services.impl;

import com.application.poultrypro360.dto.VendorDTO;
import com.application.poultrypro360.dto.VendorPaymentDTO;
import com.application.poultrypro360.dto.VendorPerformanceMetrics;
import com.application.poultrypro360.entities.Vendor;
import com.application.poultrypro360.entities.VendorPayment;
import com.application.poultrypro360.mappers.VendorMapper;
import com.application.poultrypro360.repositories.VendorRepository;
import com.application.poultrypro360.entities.User;
import com.application.poultrypro360.services.VendorService;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.*;
import java.util.stream.Collectors;

@Service
public class VendorServiceImpl implements VendorService {

    private final VendorRepository vendorRepository;
    private final VendorMapper vendorMapper;

    @Autowired
    public VendorServiceImpl(VendorRepository vendorRepository, VendorMapper vendorMapper) {
        this.vendorRepository = vendorRepository;
        this.vendorMapper = vendorMapper;
    }

    private User getCurrentUser() {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        if (authentication == null || !(authentication.getPrincipal() instanceof User)) {
            throw new RuntimeException("User not authenticated");
        }
        return (User) authentication.getPrincipal();
    }

    @Override
    public VendorDTO createVendor(VendorDTO vendorDTO) {
        // Map DTO to entity
        Vendor vendor = vendorMapper.vendorDTOToVendor(vendorDTO);
        vendor.setCreatedBy(getCurrentUser());
        vendor.setCompany(getCurrentUser().getCompany());
        vendor.setCreatedAt(LocalDateTime.now());
        vendor.setUpdatedAt(LocalDateTime.now());
        if (vendor.getOutstandingOpeningBalance() == null) vendor.setOutstandingOpeningBalance(0.0);

        // Save the vendor to the database
        Vendor savedVendor = vendorRepository.save(vendor);

        // Return the saved Vendor as DTO
        return vendorMapper.vendorToVendorDTO(savedVendor);
    }

    @Override
    public Optional<VendorDTO> getVendorById(Long id) {
        return vendorRepository.findByIdAndCompanyId(id, getCurrentUser().getCompany().getId())
                .map(vendorMapper::vendorToVendorDTO);
    }

    @Override
    public Page<VendorDTO> getAllVendors(Pageable pageable) {
        Page<Vendor> vendors = vendorRepository.findByCompanyId(getCurrentUser().getCompany().getId(), pageable);
        return vendors.map(vendorMapper::vendorToVendorDTO);
    }

    @Override
    public VendorDTO updateVendor(Long id, VendorDTO vendorDTO) {
        Long companyId = getCurrentUser().getCompany().getId();
        return vendorRepository.findByIdAndCompanyId(id, companyId)
                .map(existing -> {
                    // Update only simple scalar fields; do NOT replace associations
                    vendorMapper.updateVendorFromDTO(vendorDTO, existing);
                    existing.setId(id);
                    existing.setCompany(getCurrentUser().getCompany());
                    existing.setUpdatedAt(LocalDateTime.now());
                    if (existing.getOutstandingOpeningBalance() == null) existing.setOutstandingOpeningBalance(0.0);
                    Vendor saved = vendorRepository.save(existing);
                    return vendorMapper.vendorToVendorDTO(saved);
                })
                .orElse(null);
    }

    @Override
    public boolean deleteVendor(Long id) {
        Long companyId = getCurrentUser().getCompany().getId();
        if (vendorRepository.findByIdAndCompanyId(id, companyId).isPresent()) {
            vendorRepository.deleteById(id);
            return true;
        }
        return false;
    }

    // Additional method to handle Vendor Payment ledger
    public VendorDTO addPaymentToVendor(Long vendorId, VendorPaymentDTO vendorPaymentDTO) {
        Long companyId = getCurrentUser().getCompany().getId();
        Optional<Vendor> vendorOptional = vendorRepository.findByIdAndCompanyId(vendorId, companyId);

        if (vendorOptional.isPresent()) {
            Vendor vendor = vendorOptional.get();

            // Convert VendorPaymentDTO to VendorPayment entity
            VendorPayment vendorPayment = vendorMapper.vendorPaymentDTOToVendorPayment(vendorPaymentDTO);
            vendorPayment.setVendor(vendor);  // Set the vendor relationship
            vendorPayment.setCompany(getCurrentUser().getCompany());

            // Add payment to the Vendor's list of payments
            vendor.getVendorPayments().add(vendorPayment);
            vendorRepository.save(vendor);  // Save updated Vendor

            // Return the updated Vendor with the new payment
            return vendorMapper.vendorToVendorDTO(vendor);
        }

        throw new com.application.poultrypro360.exceptions.ResourceNotFoundException("Vendor not found with id: " + vendorId);
    }

    // Method to fetch payment history for a Vendor
    public List<VendorPaymentDTO> getVendorPayments(Long vendorId) {
        Long companyId = getCurrentUser().getCompany().getId();
        Optional<Vendor> vendorOptional = vendorRepository.findByIdAndCompanyId(vendorId, companyId);

        if (vendorOptional.isPresent()) {
            Vendor vendor = vendorOptional.get();
            return vendorMapper.vendorPaymentsToVendorPaymentDTOs(vendor.getVendorPayments());
        }

        throw new com.application.poultrypro360.exceptions.ResourceNotFoundException("Vendor not found with id: " + vendorId);
    }

    @Override
    public List<VendorDTO> searchVendorsByName(String name) {
        Long companyId = getCurrentUser().getCompany().getId();
        List<Vendor> vendors = vendorRepository.findByNameContainingIgnoreCaseAndCompanyId(name, companyId);
        return vendors.stream()
                .map(vendorMapper::vendorToVendorDTO)
                .collect(Collectors.toList());
    }

    @Override
    public VendorPerformanceMetrics getVendorPerformanceMetrics(Long vendorId) {
        return getVendorPerformanceMetrics(vendorId, null, null);
    }

    @Override
    public VendorPerformanceMetrics getVendorPerformanceMetrics(Long vendorId, LocalDateTime startDate, LocalDateTime endDate) {
        Long companyId = getCurrentUser().getCompany().getId();
        Object[] performanceData = vendorRepository.getVendorPaymentPerformance(vendorId, companyId);
        
        if (performanceData == null || performanceData.length == 0) {
            return null;
        }

        VendorPerformanceMetrics metrics = VendorPerformanceMetrics.builder()
                .vendorId((Long) performanceData[0])
                .vendorName((String) performanceData[1])
                .totalPurchaseAmount(performanceData[2] != null ? ((Number) performanceData[2]).doubleValue() : 0.0)
                .totalPaidAmount(performanceData[3] != null ? ((Number) performanceData[3]).doubleValue() : 0.0)
                .totalBalanceAmount(performanceData[4] != null ? ((Number) performanceData[4]).doubleValue() : 0.0)
                .totalTransactions(performanceData[5] != null ? ((Number) performanceData[5]).longValue() : 0L)
                .startDate(startDate)
                .endDate(endDate)
                .build();

        // Calculate additional metrics
        if (metrics.getTotalPurchaseAmount() > 0) {
            metrics.setPaymentCompletionRate(
                (metrics.getTotalPaidAmount() / metrics.getTotalPurchaseAmount()) * 100
            );
        }

        if (metrics.getTotalTransactions() > 0) {
            metrics.setAverageOrderValue(
                metrics.getTotalPurchaseAmount() / metrics.getTotalTransactions()
            );
        }

        return metrics;
    }

    @Override
    public List<Map<String, Object>> getTopVendorsByAmount(int limit) {
        return getTopVendorsByAmount(limit, null, null);
    }

    @Override
    public List<Map<String, Object>> getTopVendorsByAmount(int limit, LocalDateTime startDate, LocalDateTime endDate) {
        Long companyId = getCurrentUser().getCompany().getId();
        List<Object[]> results = vendorRepository.getTopVendorsByAmount(companyId, startDate, endDate);
        
        return results.stream()
                .limit(limit)
                .map(row -> {
                    Map<String, Object> vendor = new HashMap<>();
                    vendor.put("vendorName", row[0]);
                    vendor.put("totalAmount", row[1] != null ? ((Number) row[1]).doubleValue() : 0.0);
                    return vendor;
                })
                .collect(Collectors.toList());
    }

    @Override
    public List<Map<String, Object>> getVendorsByTransactionCount(int limit) {
        return getVendorsByTransactionCount(limit, null, null);
    }

    @Override
    public List<Map<String, Object>> getVendorsByTransactionCount(int limit, LocalDateTime startDate, LocalDateTime endDate) {
        Long companyId = getCurrentUser().getCompany().getId();
        List<Object[]> results = vendorRepository.getVendorsByTransactionCount(companyId, startDate, endDate);
        
        return results.stream()
                .limit(limit)
                .map(row -> {
                    Map<String, Object> vendor = new HashMap<>();
                    vendor.put("vendorName", row[0]);
                    vendor.put("transactionCount", row[1] != null ? ((Number) row[1]).longValue() : 0L);
                    return vendor;
                })
                .collect(Collectors.toList());
    }

    @Override
    public List<Map<String, Object>> getVendorReliabilityRanking() {
        return getVendorReliabilityRanking(null, null);
    }

    @Override
    public List<Map<String, Object>> getVendorReliabilityRanking(LocalDateTime startDate, LocalDateTime endDate) {
        Long companyId = getCurrentUser().getCompany().getId();
        List<Object[]> results = vendorRepository.getVendorReliabilityMetrics(companyId, startDate, endDate);
        
        return results.stream()
                .map(row -> {
                    Map<String, Object> vendor = new HashMap<>();
                    vendor.put("vendorName", row[0]);
                    vendor.put("completionRate", row[1] != null ? ((Number) row[1]).doubleValue() : 0.0);
                    return vendor;
                })
                .collect(Collectors.toList());
    }

    @Override
    public List<Map<String, Object>> getVendorAverageOrderValue() {
        return getVendorAverageOrderValue(null, null);
    }

    @Override
    public List<Map<String, Object>> getVendorAverageOrderValue(LocalDateTime startDate, LocalDateTime endDate) {
        Long companyId = getCurrentUser().getCompany().getId();
        List<Object[]> results = vendorRepository.getVendorAverageOrderValue(companyId, startDate, endDate);
        
        return results.stream()
                .map(row -> {
                    Map<String, Object> vendor = new HashMap<>();
                    vendor.put("vendorName", row[0]);
                    vendor.put("averageOrderValue", row[1] != null ? ((Number) row[1]).doubleValue() : 0.0);
                    return vendor;
                })
                .collect(Collectors.toList());
    }

    @Override
    public Map<String, Object> getVendorPerformanceSummary() {
        return getVendorPerformanceSummary(null, null);
    }

    @Override
    public Map<String, Object> getVendorPerformanceSummary(LocalDateTime startDate, LocalDateTime endDate) {
        Map<String, Object> summary = new HashMap<>();
        
        // Get top vendors by amount
        List<Map<String, Object>> topByAmount = getTopVendorsByAmount(5, startDate, endDate);
        summary.put("topVendorsByAmount", topByAmount);
        
        // Get top vendors by transaction count
        List<Map<String, Object>> topByTransactions = getVendorsByTransactionCount(5, startDate, endDate);
        summary.put("topVendorsByTransactions", topByTransactions);
        
        // Get vendor reliability ranking
        List<Map<String, Object>> reliabilityRanking = getVendorReliabilityRanking(startDate, endDate);
        summary.put("vendorReliabilityRanking", reliabilityRanking);
        
        // Get vendor average order values
        List<Map<String, Object>> averageOrderValues = getVendorAverageOrderValue(startDate, endDate);
        summary.put("vendorAverageOrderValues", averageOrderValues);
        
        // Calculate total vendors for the company
        long totalVendors = vendorRepository.countByCompanyId(getCurrentUser().getCompany().getId());
        summary.put("totalVendors", totalVendors);
        
        return summary;
    }

    @Override
    public Map<String, Object> getVendorPaymentAnalytics(Long vendorId) {
        Map<String, Object> analytics = new HashMap<>();
        
        VendorPerformanceMetrics metrics = getVendorPerformanceMetrics(vendorId);
        if (metrics != null) {
            analytics.put("totalPurchaseAmount", metrics.getTotalPurchaseAmount());
            analytics.put("totalPaidAmount", metrics.getTotalPaidAmount());
            analytics.put("totalBalanceAmount", metrics.getTotalBalanceAmount());
            analytics.put("paymentCompletionRate", metrics.getPaymentCompletionRate());
            analytics.put("totalTransactions", metrics.getTotalTransactions());
            analytics.put("averageOrderValue", metrics.getAverageOrderValue());
        }
        
        return analytics;
    }

    @Override
    public Map<String, Object> getVendorPurchaseTrends(Long vendorId, int months) {
        Map<String, Object> trends = new HashMap<>();
        
        LocalDateTime endDate = LocalDateTime.now();
        
        // This would require additional repository methods for monthly trends
        // For now, return basic trend structure
        Map<String, Double> monthlyTrends = new LinkedHashMap<>();
        DateTimeFormatter formatter = DateTimeFormatter.ofPattern("yyyy-MM");
        
        for (int i = months - 1; i >= 0; i--) {
            LocalDateTime monthStart = endDate.minusMonths(i);
            String monthKey = monthStart.format(formatter);
            monthlyTrends.put(monthKey, 0.0); // Placeholder - would need specific query
        }
        
        trends.put("monthlyPurchaseTrends", monthlyTrends);
        trends.put("vendorId", vendorId);
        trends.put("periodMonths", months);
        
        return trends;
    }
}
