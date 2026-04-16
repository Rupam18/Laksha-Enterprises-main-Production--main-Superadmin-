package com.application.poultrypro360.services.impl;

import com.application.poultrypro360.dto.PurchaseDTO;
import com.application.poultrypro360.dto.PurchaseSearchCriteria;
import com.application.poultrypro360.entities.Purchase;
import com.application.poultrypro360.mappers.PurchaseMapper;
import com.application.poultrypro360.repositories.PurchaseRepository;
import com.application.poultrypro360.services.PurchaseService;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.core.Authentication;
import com.application.poultrypro360.entities.User;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.transaction.annotation.Transactional;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;

@Service
@Transactional
@Slf4j
public class PurchaseServiceImpl implements PurchaseService {

    private final PurchaseRepository purchaseRepository;
    private final PurchaseMapper purchaseMapper;
    private final com.application.poultrypro360.repositories.VehicleRepository vehicleRepository;

    @Autowired
    public PurchaseServiceImpl(PurchaseRepository purchaseRepository, PurchaseMapper purchaseMapper,
                               com.application.poultrypro360.repositories.VehicleRepository vehicleRepository) {
        this.purchaseRepository = purchaseRepository;
        this.purchaseMapper = purchaseMapper;
        this.vehicleRepository = vehicleRepository;
    }
    private User getCurrentUser() {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        if (authentication == null || !(authentication.getPrincipal() instanceof User)) {
            throw new RuntimeException("User not authenticated");
        }
        return (User) authentication.getPrincipal();
    }

    @Override
    public PurchaseDTO createPurchase(PurchaseDTO purchaseDTO) {
        Purchase purchase = purchaseMapper.toEntity(purchaseDTO);
        purchase.setCreatedBy(getCurrentUser());
        purchase.setCompany(getCurrentUser().getCompany());
        
        log.debug("Purchase entity companyName after mapping: {}", purchase.getCompanyName());
        log.debug("Purchase entity notes after mapping: {}", purchase.getNotes());
        
        if (purchase.getVendor() == null && purchaseDTO.getVendorId() != null) {
            var v = new com.application.poultrypro360.entities.Vendor();
            v.setId(purchaseDTO.getVendorId());
            purchase.setVendor(v);
        }
        
        if (purchase.getVehicle() == null) {
            if (purchaseDTO.getVehicleId() != null) {
                var vehicleRef = new com.application.poultrypro360.entities.Vehicle();
                vehicleRef.setId(purchaseDTO.getVehicleId());
                purchase.setVehicle(vehicleRef);
            } else if (purchaseDTO.getVehicleNumber() != null && !purchaseDTO.getVehicleNumber().isBlank()) {
                vehicleRepository.findByVehicleNumberAndCompanyId(purchaseDTO.getVehicleNumber(), getCurrentUser().getCompany().getId()).ifPresent(purchase::setVehicle);
            }
        }
        
        purchase.setCreatedAt(java.time.LocalDateTime.now());
        purchase.setUpdatedAt(java.time.LocalDateTime.now());

        log.debug("Purchase entity before saving - notes: {}", purchase.getNotes());
        Purchase savedPurchase = purchaseRepository.save(purchase);
        log.debug("Purchase entity after saving - notes: {}", savedPurchase.getNotes());
        
        return purchaseMapper.toDto(savedPurchase);
    }

    @Override
    @org.springframework.transaction.annotation.Transactional(readOnly = true)
    public Optional<PurchaseDTO> getPurchaseById(Long id) {
        return purchaseRepository.findByIdAndCompanyId(id, getCurrentUser().getCompany().getId())
                .map(purchaseMapper::toDto);
    }

    @Override
    @org.springframework.transaction.annotation.Transactional(readOnly = true)
    public Page<PurchaseDTO> getAllPurchases(Pageable pageable) {
        Page<Purchase> purchases = purchaseRepository.findByCompanyId(getCurrentUser().getCompany().getId(), pageable);
        return purchases.map(purchaseMapper::toDto);
    }

    @Override
    public PurchaseDTO updatePurchase(Long id, PurchaseDTO purchaseDTO) {
        Long companyId = getCurrentUser().getCompany().getId();
        Purchase existingPurchase = purchaseRepository.findById(id)
                .orElseThrow(() -> new com.application.poultrypro360.exceptions.ResourceNotFoundException("Purchase not found with id: " + id));

        if (!existingPurchase.getCompany().getId().equals(companyId)) {
            throw new AccessDeniedException("You do not have permission to access this purchase");
        }

        Purchase purchase = purchaseMapper.toEntity(purchaseDTO);
        purchase.setId(id);
        purchase.setCompany(getCurrentUser().getCompany());
        purchase.setUpdatedAt(java.time.LocalDateTime.now());
        return purchaseMapper.toDto(purchaseRepository.save(purchase));
    }

    @Override
    public boolean deletePurchase(Long id) {
        Long companyId = getCurrentUser().getCompany().getId();
        Purchase purchase = purchaseRepository.findById(id)
                .orElseThrow(() -> new com.application.poultrypro360.exceptions.ResourceNotFoundException("Purchase not found with id: " + id));

        if (!purchase.getCompany().getId().equals(companyId)) {
            throw new AccessDeniedException("You do not have permission to delete this purchase");
        }

        purchaseRepository.deleteById(id);
        return true;
    }
    

    
    @Override
    public Page<PurchaseDTO> searchPurchases(PurchaseSearchCriteria criteria) {
        Long companyId = getCurrentUser().getCompany().getId();
        Sort.Direction direction = criteria.getSortDirection().equalsIgnoreCase("asc") ? 
            Sort.Direction.ASC : Sort.Direction.DESC;
        Pageable pageable = PageRequest.of(criteria.getPage(), criteria.getSize(), 
            Sort.by(direction, criteria.getSortBy()));
        
        Page<Purchase> purchases = purchaseRepository.searchPurchases(
            companyId,
            criteria.getQuery(),
            criteria.getVendorId(),
            criteria.getVehicleNumber(),
            criteria.getSourceFarm(),
            criteria.getDriverName(),
            criteria.getStartDate(),
            criteria.getEndDate(),
            criteria.getMinAmount(),
            criteria.getMaxAmount(),
            criteria.getPaymentStatus(),
            criteria.getHasBalance(),
            pageable
        );
        
        return purchases.map(purchaseMapper::toDto);
    }
    
    @Override
    public Page<PurchaseDTO> getPurchasesByVendor(Long vendorId, int page, int size) {
        Long companyId = getCurrentUser().getCompany().getId();
        Pageable pageable = PageRequest.of(page, size, Sort.by(Sort.Direction.DESC, "purchaseDate"));
        Page<Purchase> purchases = purchaseRepository.findByVendorIdAndCompanyId(vendorId, companyId, pageable);
        return purchases.map(purchaseMapper::toDto);
    }
    
    @Override
    public Page<PurchaseDTO> getPurchasesWithOutstandingBalance(int page, int size) {
        Long companyId = getCurrentUser().getCompany().getId();
        Pageable pageable = PageRequest.of(page, size, Sort.by(Sort.Direction.DESC, "purchaseDate"));
        Page<Purchase> purchases = purchaseRepository.findPurchasesWithBalanceAndCompanyId(companyId, pageable);
        return purchases.map(purchaseMapper::toDto);
    }
    
    @Override
    public Long getTotalPurchaseCount() {
        return purchaseRepository.countByCompanyId(getCurrentUser().getCompany().getId());
    }
    
    @Override
    public Double getTotalPurchaseAmount() {
        Double total = purchaseRepository.sumTotalAmountByCompanyId(getCurrentUser().getCompany().getId());
        return total != null ? total : 0.0;
    }
    
    @Override
    public Double getOutstandingBalance() {
        Double balance = purchaseRepository.sumOutstandingBalanceByCompanyId(getCurrentUser().getCompany().getId());
        return balance != null ? balance : 0.0;
    }
 
    @Override
    public java.util.Map<String, Object> getVendorPurchaseSummary(Long vendorId) {
        Long companyId = getCurrentUser().getCompany().getId();
        Double totalAmount = purchaseRepository.sumTotalAmountByVendorAndCompanyId(vendorId, companyId);
        Double paidAmount = purchaseRepository.sumPaidAmountByVendorAndCompanyId(vendorId, companyId);
        Long totalCount = purchaseRepository.countByVendorAndCompanyId(vendorId, companyId);
        double total = totalAmount != null ? totalAmount : 0.0;
        double paid = paidAmount != null ? paidAmount : 0.0;
        double outstanding = Math.max(0.0, total - paid);
        java.util.Map<String, Object> result = new java.util.HashMap<>();
        result.put("vendorId", vendorId);
        result.put("totalCount", totalCount != null ? totalCount : 0L);
        result.put("totalAmount", total);
        result.put("paidAmount", paid);
        result.put("outstandingAmount", outstanding);
        return result;
    }
}
