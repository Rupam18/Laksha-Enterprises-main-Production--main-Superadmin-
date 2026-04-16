package com.application.poultrypro360.services.impl;

import com.application.poultrypro360.dto.SalePaymentDTO;
import com.application.poultrypro360.entities.SalePayment;
import com.application.poultrypro360.entities.AccountType;
import com.application.poultrypro360.entities.PaymentStatus;
import com.application.poultrypro360.exceptions.ResourceNotFoundException;
import com.application.poultrypro360.mappers.SalePaymentMapper;
import com.application.poultrypro360.repositories.SalePaymentRepository;
import com.application.poultrypro360.repositories.SaleRepository;
import com.application.poultrypro360.services.SalePaymentService;
import com.application.poultrypro360.services.IncomeService;
import com.application.poultrypro360.dto.IncomeDTO;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;

@Service
@Transactional
public class SalePaymentServiceImpl implements SalePaymentService {

    @Autowired
    private SalePaymentRepository salePaymentRepository;

    @Autowired
    private SalePaymentMapper salePaymentMapper;
    
    @Autowired
    private SaleRepository saleRepository;

    @Autowired
    private IncomeService incomeService;

    private com.application.poultrypro360.entities.User getCurrentUser() {
        org.springframework.security.core.Authentication auth = org.springframework.security.core.context.SecurityContextHolder.getContext().getAuthentication();
        if (auth == null || !(auth.getPrincipal() instanceof com.application.poultrypro360.entities.User)) {
            throw new RuntimeException("User not authenticated");
        }
        return (com.application.poultrypro360.entities.User) auth.getPrincipal();
    }

    @Override
    public SalePaymentDTO createSalePayment(SalePaymentDTO salePaymentDTO) {
        SalePayment salePayment = salePaymentMapper.toEntity(salePaymentDTO);
        salePayment.setCompany(getCurrentUser().getCompany());
        salePayment.setCreatedAt(LocalDateTime.now());
        salePayment.setUpdatedAt(LocalDateTime.now());
        SalePayment savedPayment = salePaymentRepository.save(salePayment);
        
        // Update sale's paid amount
        updateSalePaidAmount(savedPayment.getSale().getId());
        // Record income entry from this payment (best-effort, ignore failures)
        try {
            incomeService.create(IncomeDTO.builder()
                    .incomeDate(savedPayment.getPaymentDate() != null ? savedPayment.getPaymentDate() : LocalDateTime.now())
                    .amount(savedPayment.getPaymentAmount())
                    .accountType(mapAccountType(savedPayment.getPaymentMode()))
                    .category("Customer Payment")
                    .note("Sale #" + savedPayment.getSale().getId())
                    .description(savedPayment.getRemarks())
                    .build());
        } catch (Exception ignored) {}
        
        return salePaymentMapper.toDTO(savedPayment);
    }

    private String mapAccountType(String paymentMode) {
        if (paymentMode == null) return null;
        String m = paymentMode.toUpperCase();
        if (m.contains("CASH")) return AccountType.CASH.name();
        if (m.contains("BANK") || m.contains("NEFT") || m.contains("RTGS")) return AccountType.BANK.name();
        if (m.contains("CARD") || m.contains("UPI") || m.contains("CHEQUE")) return AccountType.CARD.name();
        return null;
    }
    
    private void updateSalePaidAmount(Long saleId) {
        Long companyId = getCurrentUser().getCompany().getId();
        // Calculate total paid amount for this sale
        List<SalePayment> payments = salePaymentRepository.findBySaleIdAndCompanyId(saleId, companyId);
        double totalPaid = payments.stream()
                .mapToDouble(p -> p.getPaymentAmount() != null ? p.getPaymentAmount() : 0.0)
                .sum();
        
        // Update the sale's paid amount
        saleRepository.findByIdAndCompanyId(saleId, companyId).ifPresent(sale -> {
            sale.setPaidAmount(totalPaid);
            sale.setBalanceAmount(sale.getSaleAmount() - totalPaid);
            
            // Update payment status
            if (totalPaid >= sale.getSaleAmount()) {
                sale.setPaymentStatus(PaymentStatus.PAID);
            } else if (totalPaid > 0) {
                sale.setPaymentStatus(PaymentStatus.PARTIAL);
            } else {
                sale.setPaymentStatus(PaymentStatus.PENDING);
            }
            
            sale.setUpdatedAt(LocalDateTime.now());
            saleRepository.save(sale);
        });
    }

    @Override
    @Transactional(readOnly = true)
    public Optional<SalePaymentDTO> getSalePaymentById(Long id) {
        return salePaymentRepository.findByIdAndCompanyId(id, getCurrentUser().getCompany().getId())
                .map(salePaymentMapper::toDTO);
    }

    @Override
    @Transactional(readOnly = true)
    public List<SalePaymentDTO> getAllSalePayments() {
        return salePaymentRepository.findByCompanyId(getCurrentUser().getCompany().getId())
                .stream()
                .map(salePaymentMapper::toDTO)
                .collect(Collectors.toList());
    }

    @Override
    @Transactional(readOnly = true)
    public Page<SalePaymentDTO> getSalePaymentsPaginated(Pageable pageable) {
        return salePaymentRepository.findByCompanyId(getCurrentUser().getCompany().getId(), pageable)
                .map(salePaymentMapper::toDTO);
    }

    @Override
    @Transactional(readOnly = true)
    public List<SalePaymentDTO> getSalePaymentsBySaleId(Long saleId) {
        return salePaymentRepository.findBySaleIdAndCompanyId(saleId, getCurrentUser().getCompany().getId())
                .stream()
                .map(salePaymentMapper::toDTO)
                .collect(Collectors.toList());
    }

    @Override
    @Transactional(readOnly = true)
    public List<SalePaymentDTO> getSalePaymentsByDateRange(LocalDateTime startDate, LocalDateTime endDate) {
        return salePaymentRepository.findByPaymentDateBetweenAndCompanyId(startDate, endDate, getCurrentUser().getCompany().getId())
                .stream()
                .map(salePaymentMapper::toDTO)
                .collect(Collectors.toList());
    }

    @Override
    @Transactional(readOnly = true)
    public List<SalePaymentDTO> getSalePaymentsByPaymentMode(String paymentMode) {
        return salePaymentRepository.findByPaymentModeAndCompanyId(paymentMode, getCurrentUser().getCompany().getId())
                .stream()
                .map(salePaymentMapper::toDTO)
                .collect(Collectors.toList());
    }

    @Override
    public SalePaymentDTO updateSalePayment(Long id, SalePaymentDTO salePaymentDTO) {
        Long companyId = getCurrentUser().getCompany().getId();
        SalePayment existingPayment = salePaymentRepository.findByIdAndCompanyId(id, companyId)
                .orElseThrow(() -> new ResourceNotFoundException("Sale payment not found with id: " + id));

        existingPayment.setPaymentDate(salePaymentDTO.getPaymentDate());
        existingPayment.setPaymentAmount(salePaymentDTO.getPaymentAmount());
        existingPayment.setPaymentMode(salePaymentDTO.getPaymentMode());
        existingPayment.setReferenceNumber(salePaymentDTO.getReferenceNumber());
        existingPayment.setRemarks(salePaymentDTO.getRemarks());
        existingPayment.setUpdatedAt(LocalDateTime.now());

        SalePayment updatedPayment = salePaymentRepository.save(existingPayment);
        
        // Update sale's paid amount after update
        updateSalePaidAmount(existingPayment.getSale().getId());
        
        return salePaymentMapper.toDTO(updatedPayment);
    }

    @Override
    public void deleteSalePayment(Long id) {
        Long companyId = getCurrentUser().getCompany().getId();
        SalePayment payment = salePaymentRepository.findByIdAndCompanyId(id, companyId)
                .orElseThrow(() -> new ResourceNotFoundException("Sale payment not found with id: " + id));
        
        Long saleId = payment.getSale().getId();
        salePaymentRepository.deleteById(id);
        
        // Update sale's paid amount after deletion
        updateSalePaidAmount(saleId);
    }

    @Override
    @Transactional(readOnly = true)
    public Double getTotalPaymentsBySaleId(Long saleId) {
        return salePaymentRepository.getTotalPaymentsBySaleIdAndCompanyId(saleId, getCurrentUser().getCompany().getId());
    }

    @Override
    @Transactional(readOnly = true)
    public Double getTotalPaymentsByDateRange(LocalDateTime startDate, LocalDateTime endDate) {
        return salePaymentRepository.getTotalPaymentsByDateRangeAndCompanyId(startDate, endDate, getCurrentUser().getCompany().getId());
    }

    @Override
    @Transactional(readOnly = true)
    public Double getTotalPaymentsByPaymentMode(String paymentMode) {
        return salePaymentRepository.getTotalPaymentsByPaymentModeAndCompanyId(paymentMode, getCurrentUser().getCompany().getId());
    }

    @Override
    @Transactional(readOnly = true)
    public List<SalePaymentDTO> getRecentSalePayments(int limit) {
        Pageable pageable = PageRequest.of(0, limit);
        return salePaymentRepository.findRecentPaymentsByCompanyId(getCurrentUser().getCompany().getId(), pageable)
                .stream()
                .map(salePaymentMapper::toDTO)
                .collect(Collectors.toList());
    }
}
