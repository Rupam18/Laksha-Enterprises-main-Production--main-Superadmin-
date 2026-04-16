package com.application.poultrypro360.services.impl;

import com.application.poultrypro360.dto.PurchasePaymentDTO;
import com.application.poultrypro360.dto.PaymentSearchCriteria;
import com.application.poultrypro360.entities.PurchasePayment;
import com.application.poultrypro360.mappers.PurchasePaymentMapper;
import com.application.poultrypro360.repositories.PurchaseRepository;
import com.application.poultrypro360.entities.Purchase;
import com.application.poultrypro360.entities.PaymentStatus;
import com.application.poultrypro360.repositories.PurchasePaymentRepository;
import com.application.poultrypro360.services.PurchasePaymentService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

@Service
public class PurchasePaymentServiceImpl implements PurchasePaymentService {

    private final PurchasePaymentRepository purchasePaymentRepository;
    private final PurchasePaymentMapper purchasePaymentMapper;
    private final PurchaseRepository purchaseRepository;

    @Autowired
    public PurchasePaymentServiceImpl(PurchasePaymentRepository purchasePaymentRepository, PurchasePaymentMapper purchasePaymentMapper, PurchaseRepository purchaseRepository) {
        this.purchasePaymentRepository = purchasePaymentRepository;
        this.purchasePaymentMapper = purchasePaymentMapper;
        this.purchaseRepository = purchaseRepository;
    }

    private com.application.poultrypro360.entities.User getCurrentUser() {
        org.springframework.security.core.Authentication auth = org.springframework.security.core.context.SecurityContextHolder.getContext().getAuthentication();
        if (auth == null || !(auth.getPrincipal() instanceof com.application.poultrypro360.entities.User)) {
            throw new RuntimeException("User not authenticated");
        }
        return (com.application.poultrypro360.entities.User) auth.getPrincipal();
    }

    @Override
    @Transactional
    public PurchasePaymentDTO createPayment(PurchasePaymentDTO purchasePaymentDTO) {
        Long companyId = getCurrentUser().getCompany().getId();
        PurchasePayment purchasePayment = purchasePaymentMapper.toEntity(purchasePaymentDTO);
        purchasePayment.setCompany(getCurrentUser().getCompany());
        
        // Handle purchase relationship properly - scoped by company
        if (purchasePaymentDTO.getPurchaseId() != null) {
            Optional<Purchase> purchaseOpt = purchaseRepository.findByIdAndCompanyId(purchasePaymentDTO.getPurchaseId(), companyId);
            if (purchaseOpt.isPresent()) {
                purchasePayment.setPurchase(purchaseOpt.get());
            } else {
                throw new com.application.poultrypro360.exceptions.ResourceNotFoundException("Purchase not found with ID: " + purchasePaymentDTO.getPurchaseId());
            }
        }
        
        purchasePayment.setPaymentDate(LocalDateTime.now());
        PurchasePayment savedPayment = purchasePaymentRepository.save(purchasePayment);
        
        if (savedPayment.getPurchase() != null && savedPayment.getPurchase().getId() != null) {
            updatePurchaseAggregates(savedPayment.getPurchase().getId(), companyId);
        }
        return purchasePaymentMapper.toDto(savedPayment);
    }

    @Override
    public Optional<PurchasePaymentDTO> getPaymentById(Long id) {
        return purchasePaymentRepository.findByIdAndCompanyId(id, getCurrentUser().getCompany().getId())
                .map(purchasePaymentMapper::toDto);
    }

    @Override
    public List<PurchasePaymentDTO> getAllPayments() {
        List<PurchasePayment> payments = purchasePaymentRepository.findByCompanyId(getCurrentUser().getCompany().getId());
        return payments.stream()
                .map(purchasePaymentMapper::toDto)
                .toList();
    }

    @Override
    @Transactional
    public PurchasePaymentDTO updatePayment(Long id, PurchasePaymentDTO purchasePaymentDTO) {
        Long companyId = getCurrentUser().getCompany().getId();
        PurchasePayment existingPayment = purchasePaymentRepository.findByIdAndCompanyId(id, companyId)
                .orElseThrow(() -> new com.application.poultrypro360.exceptions.ResourceNotFoundException("Payment not found with id: " + id));
            
        existingPayment.setAmountPaid(purchasePaymentDTO.getAmountPaid());
        existingPayment.setMode(purchasePaymentDTO.getMode());
        existingPayment.setTransactionRef(purchasePaymentDTO.getTransactionRef());
        existingPayment.setRemarks(purchasePaymentDTO.getRemarks());
        
        if (purchasePaymentDTO.getPaymentDate() != null) {
            existingPayment.setPaymentDate(purchasePaymentDTO.getPaymentDate());
        }
        
        if (purchasePaymentDTO.getPurchaseId() != null) {
            purchaseRepository.findByIdAndCompanyId(purchasePaymentDTO.getPurchaseId(), companyId)
                    .ifPresent(existingPayment::setPurchase);
        }
        
        PurchasePayment updatedPayment = purchasePaymentRepository.save(existingPayment);
        if (updatedPayment.getPurchase() != null && updatedPayment.getPurchase().getId() != null) {
            updatePurchaseAggregates(updatedPayment.getPurchase().getId(), companyId);
        }
        return purchasePaymentMapper.toDto(updatedPayment);
    }

    @Override
    public boolean deletePayment(Long id) {
        Long companyId = getCurrentUser().getCompany().getId();
        Optional<PurchasePayment> paymentOpt = purchasePaymentRepository.findByIdAndCompanyId(id, companyId);
        if (paymentOpt.isPresent()) {
            Long purchaseId = paymentOpt.get().getPurchase() != null ? paymentOpt.get().getPurchase().getId() : null;
            purchasePaymentRepository.deleteById(id);
            if (purchaseId != null) {
                updatePurchaseAggregates(purchaseId, companyId);
            }
            return true;
        }
        return false;
    }
    
    @Override
    public Page<PurchasePaymentDTO> getAllPaymentsWithPagination(int page, int size, String sortBy, String sortDirection) {
        Sort.Direction direction = sortDirection.equalsIgnoreCase("asc") ? Sort.Direction.ASC : Sort.Direction.DESC;
        Pageable pageable = PageRequest.of(page, size, Sort.by(direction, sortBy));
        Page<PurchasePayment> payments = purchasePaymentRepository.findByCompanyId(getCurrentUser().getCompany().getId(), pageable);
        return payments.map(purchasePaymentMapper::toDto);
    }
    
    @Override
    public Page<PurchasePaymentDTO> searchPayments(PaymentSearchCriteria criteria) {
        Long companyId = getCurrentUser().getCompany().getId();
        Sort.Direction direction = criteria.getSortDirection().equalsIgnoreCase("asc") ? 
            Sort.Direction.ASC : Sort.Direction.DESC;
        Pageable pageable = PageRequest.of(criteria.getPage(), criteria.getSize(), 
            Sort.by(direction, criteria.getSortBy()));
        
        Page<PurchasePayment> payments = purchasePaymentRepository.searchPayments(
            companyId,
            criteria.getVendorId(),
            criteria.getPurchaseId(),
            criteria.getStartDate(),
            criteria.getEndDate(),
            criteria.getMode(),
            criteria.getMinAmount(),
            criteria.getMaxAmount(),
            pageable
        );
        
        return payments.map(purchasePaymentMapper::toDto);
    }
    
    @Override
    public List<PurchasePaymentDTO> getPaymentsByPurchase(Long purchaseId) {
        List<PurchasePayment> payments = purchasePaymentRepository.findByPurchaseIdAndCompanyId(purchaseId, getCurrentUser().getCompany().getId());
        return payments.stream()
                .map(purchasePaymentMapper::toDto)
                .toList();
    }
    
    @Override
    public Page<PurchasePaymentDTO> getPaymentsByPurchaseWithPagination(Long purchaseId, int page, int size) {
        Pageable pageable = PageRequest.of(page, size, Sort.by(Sort.Direction.DESC, "paymentDate"));
        Page<PurchasePayment> payments = purchasePaymentRepository.findByPurchaseIdAndCompanyId(purchaseId, getCurrentUser().getCompany().getId(), pageable);
        return payments.map(purchasePaymentMapper::toDto);
    }
    
    @Override
    public Page<PurchasePaymentDTO> getPaymentsByVendor(Long vendorId, int page, int size) {
        Pageable pageable = PageRequest.of(page, size, Sort.by(Sort.Direction.DESC, "paymentDate"));
        Page<PurchasePayment> payments = purchasePaymentRepository.findByVendorIdAndCompanyId(vendorId, getCurrentUser().getCompany().getId(), pageable);
        return payments.map(purchasePaymentMapper::toDto);
    }
    
    @Override
    public Double getTotalPaymentsByPurchase(Long purchaseId) {
        Double total = purchasePaymentRepository.sumPaymentsByPurchaseIdAndCompanyId(purchaseId, getCurrentUser().getCompany().getId());
        return total != null ? total : 0.0;
    }
    
    @Override
    public Double getTotalPaymentsByVendor(Long vendorId) {
        Double total = purchasePaymentRepository.sumPaymentsByVendorIdAndCompanyId(vendorId, getCurrentUser().getCompany().getId());
        return total != null ? total : 0.0;
    }
    
    @Override
    public Long getPaymentCountByVendor(Long vendorId) {
        return purchasePaymentRepository.countPaymentsByVendorIdAndCompanyId(vendorId, getCurrentUser().getCompany().getId());
    }
    
    @Override
    public Double getTotalPaymentsInDateRange(LocalDateTime startDate, LocalDateTime endDate) {
        Double total = purchasePaymentRepository.sumPaymentsByDateRangeAndCompanyId(startDate, endDate, getCurrentUser().getCompany().getId());
        return total != null ? total : 0.0;
    }

    @Override
    @Transactional
    public List<PurchasePaymentDTO> replacePaymentsForPurchase(Long purchaseId, List<PurchasePaymentDTO> payments) {
        if (purchaseId == null) return java.util.Collections.emptyList();
        Long companyId = getCurrentUser().getCompany().getId();
        
        purchasePaymentRepository.deleteByPurchaseIdAndCompanyId(purchaseId, companyId);
        purchasePaymentRepository.flush();
        
        Optional<Purchase> purchaseOpt = purchaseRepository.findByIdAndCompanyId(purchaseId, companyId);
        if (purchaseOpt.isEmpty()) {
            throw new com.application.poultrypro360.exceptions.ResourceNotFoundException("Purchase not found with ID: " + purchaseId);
        }
        Purchase purchase = purchaseOpt.get();
        
        List<PurchasePayment> toSave = new java.util.ArrayList<>();
        for (PurchasePaymentDTO dto : payments) {
            dto.setPurchaseId(purchaseId);
            PurchasePayment entity = purchasePaymentMapper.toEntity(dto);
            entity.setCompany(purchase.getCompany());
            entity.setPurchase(purchase);
            
            if (entity.getPaymentDate() == null && dto.getPaymentDate() != null) {
                entity.setPaymentDate(dto.getPaymentDate());
            } else if (entity.getPaymentDate() == null) {
                entity.setPaymentDate(LocalDateTime.now());
            }
            toSave.add(entity);
        }
        List<PurchasePayment> saved = purchasePaymentRepository.saveAll(toSave);
        updatePurchaseAggregates(purchaseId, companyId);
        return saved.stream().map(purchasePaymentMapper::toDto).toList();
    }

    // Recalculate and persist Purchase.paidAmount, balanceAmount, and paymentStatus
    private void updatePurchaseAggregates(Long purchaseId, Long companyId) {
        if (purchaseId == null) return;
        Double paid = purchasePaymentRepository.sumPaymentsByPurchaseIdAndCompanyId(purchaseId, companyId);
        if (paid == null) paid = 0.0;
        Optional<Purchase> opt = purchaseRepository.findByIdAndCompanyId(purchaseId, companyId);
        if (opt.isEmpty()) return;
        Purchase p = opt.get();
        p.setPaidAmount(paid);
        Double total = p.getTotalAmount() != null ? p.getTotalAmount() : 0.0;
        double balance = Math.max(0.0, total - paid);
        p.setBalanceAmount(balance);
        PaymentStatus status;
        if (paid <= 0.0) {
            status = PaymentStatus.PENDING;
        } else if (balance > 0.0) {
            status = PaymentStatus.PARTIAL;
        } else {
            status = PaymentStatus.PAID;
        }
        p.setPaymentStatus(status);
        p.setUpdatedAt(LocalDateTime.now());
        purchaseRepository.save(p);
    }
}
