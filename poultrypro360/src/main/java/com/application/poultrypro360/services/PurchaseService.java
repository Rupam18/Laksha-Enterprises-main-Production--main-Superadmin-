package com.application.poultrypro360.services;

import com.application.poultrypro360.dto.PurchaseDTO;
import com.application.poultrypro360.dto.PurchaseSearchCriteria;
import org.springframework.data.domain.Page;

import java.util.List;
import java.util.Optional;

    import org.springframework.data.domain.Pageable;

public interface PurchaseService {

    PurchaseDTO createPurchase(PurchaseDTO purchaseDTO);

    Optional<PurchaseDTO> getPurchaseById(Long id);

    Page<PurchaseDTO> getAllPurchases(Pageable pageable);

    PurchaseDTO updatePurchase(Long id, PurchaseDTO purchaseDTO);

    boolean deletePurchase(Long id);
    
    // Advanced search functionality
    Page<PurchaseDTO> searchPurchases(PurchaseSearchCriteria criteria);
    
    // Vendor-specific queries
    Page<PurchaseDTO> getPurchasesByVendor(Long vendorId, int page, int size);
    
    // Outstanding balance queries
    Page<PurchaseDTO> getPurchasesWithOutstandingBalance(int page, int size);
    
    // Summary methods for reporting
    Long getTotalPurchaseCount();
    Double getTotalPurchaseAmount();
    Double getOutstandingBalance();

    // Vendor summary
    java.util.Map<String, Object> getVendorPurchaseSummary(Long vendorId);
}
