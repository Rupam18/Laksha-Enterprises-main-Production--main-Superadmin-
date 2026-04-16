package com.application.poultrypro360.services.impl;

import com.application.poultrypro360.dto.VendorPaymentDTO;
import com.application.poultrypro360.entities.VendorPayment;
import com.application.poultrypro360.exceptions.ResourceNotFoundException;
import com.application.poultrypro360.mappers.VendorPaymentMapper;
import com.application.poultrypro360.repositories.VendorPaymentRepository;
import com.application.poultrypro360.services.VendorPaymentService;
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

import com.application.poultrypro360.entities.Vendor;
import com.application.poultrypro360.entities.Purchase;
import com.application.poultrypro360.entities.PurchasePayment;
import com.application.poultrypro360.repositories.VendorRepository;
import com.application.poultrypro360.repositories.PurchaseRepository;
import com.application.poultrypro360.repositories.PurchasePaymentRepository;
import java.util.*;

@Service
@Transactional
public class VendorPaymentServiceImpl implements VendorPaymentService {

    @Autowired
    private VendorPaymentRepository vendorPaymentRepository;

    @Autowired
    private VendorRepository vendorRepository;
    
    @Autowired
    private PurchaseRepository purchaseRepository;
    
    @Autowired
    private PurchasePaymentRepository purchasePaymentRepository;

    @Autowired
    private VendorPaymentMapper vendorPaymentMapper;
    
    @Autowired
    private com.application.poultrypro360.repositories.BankAccountRepository bankAccountRepository;

    private com.application.poultrypro360.entities.User getCurrentUser() {
        org.springframework.security.core.Authentication auth = org.springframework.security.core.context.SecurityContextHolder.getContext().getAuthentication();
        if (auth == null || !(auth.getPrincipal() instanceof com.application.poultrypro360.entities.User)) {
            throw new RuntimeException("User not authenticated");
        }
        return (com.application.poultrypro360.entities.User) auth.getPrincipal();
    }

    @Override
    public VendorPaymentDTO createVendorPayment(VendorPaymentDTO vendorPaymentDTO) {
        Long companyId = getCurrentUser().getCompany().getId();
        VendorPayment vendorPayment = vendorPaymentMapper.toEntity(vendorPaymentDTO);
        vendorPayment.setCompany(getCurrentUser().getCompany());
        
        // MapStruct ignores vendor; explicitly set from vendorId provided in DTO - scoped by company
        if (vendorPaymentDTO.getVendorId() != null) {
            Optional<Vendor> vendorOpt = vendorRepository.findByIdAndCompanyId(vendorPaymentDTO.getVendorId(), companyId);
            if (vendorOpt.isPresent()) {
                vendorPayment.setVendor(vendorOpt.get());
            } else {
                throw new ResourceNotFoundException("Vendor not found with id: " + vendorPaymentDTO.getVendorId());
            }
        }
        
        // Set bank account if provided - scoped by company
        if (vendorPaymentDTO.getBankAccountId() != null) {
            bankAccountRepository.findByIdAndCompanyId(vendorPaymentDTO.getBankAccountId(), companyId)
                .ifPresent(vendorPayment::setBankAccount);
        }
        
        vendorPayment.setCreatedAt(LocalDateTime.now());
        vendorPayment.setUpdatedAt(LocalDateTime.now());
        
        VendorPayment savedPayment = vendorPaymentRepository.save(vendorPayment);
        return vendorPaymentMapper.toDTO(savedPayment);
    }

    @Override
    @Transactional(readOnly = true)
    public Optional<VendorPaymentDTO> getVendorPaymentById(Long id) {
        return vendorPaymentRepository.findByIdAndCompanyId(id, getCurrentUser().getCompany().getId())
                .map(vendorPaymentMapper::toDTO);
    }

    @Override
    @Transactional(readOnly = true)
    public List<VendorPaymentDTO> getAllVendorPayments() {
        return vendorPaymentRepository.findByCompanyId(getCurrentUser().getCompany().getId())
                .stream()
                .map(vendorPaymentMapper::toDTO)
                .collect(Collectors.toList());
    }

    @Override
    @Transactional(readOnly = true)
    public Page<VendorPaymentDTO> getVendorPaymentsPaginated(Pageable pageable) {
        return vendorPaymentRepository.findByCompanyId(getCurrentUser().getCompany().getId(), pageable)
                .map(vendorPaymentMapper::toDTO);
    }

    @Override
    @Transactional(readOnly = true)
    public List<VendorPaymentDTO> getVendorPaymentsByVendorId(Long vendorId) {
        return vendorPaymentRepository.findByVendorIdAndCompanyId(vendorId, getCurrentUser().getCompany().getId())
                .stream()
                .map(vendorPaymentMapper::toDTO)
                .collect(Collectors.toList());
    }

    @Override
    @Transactional(readOnly = true)
    public List<VendorPaymentDTO> getVendorPaymentsByDateRange(LocalDateTime startDate, LocalDateTime endDate) {
        return vendorPaymentRepository.findByPaymentDateBetweenAndCompanyId(startDate, endDate, getCurrentUser().getCompany().getId())
                .stream()
                .map(vendorPaymentMapper::toDTO)
                .collect(Collectors.toList());
    }

    @Override
    @Transactional(readOnly = true)
    public List<VendorPaymentDTO> getVendorPaymentsByPaymentMode(String paymentMode) {
        return vendorPaymentRepository.findByPaymentModeAndCompanyId(paymentMode, getCurrentUser().getCompany().getId())
                .stream()
                .map(vendorPaymentMapper::toDTO)
                .collect(Collectors.toList());
    }

    @Override
    public VendorPaymentDTO updateVendorPayment(Long id, VendorPaymentDTO vendorPaymentDTO) {
        Long companyId = getCurrentUser().getCompany().getId();
        VendorPayment existingPayment = vendorPaymentRepository.findByIdAndCompanyId(id, companyId)
                .orElseThrow(() -> new ResourceNotFoundException("Vendor payment not found with id: " + id));

        existingPayment.setPaymentDate(vendorPaymentDTO.getPaymentDate());
        existingPayment.setPaymentAmount(vendorPaymentDTO.getPaymentAmount());
        existingPayment.setPaymentMode(vendorPaymentDTO.getPaymentMode());
        existingPayment.setReferenceNumber(vendorPaymentDTO.getReferenceNumber());
        existingPayment.setRemarks(vendorPaymentDTO.getRemarks());
        if (vendorPaymentDTO.getVendorId() != null) {
            vendorRepository.findByIdAndCompanyId(vendorPaymentDTO.getVendorId(), companyId)
                    .ifPresent(existingPayment::setVendor);
        }
        existingPayment.setUpdatedAt(LocalDateTime.now());

        VendorPayment updatedPayment = vendorPaymentRepository.save(existingPayment);
        return vendorPaymentMapper.toDTO(updatedPayment);
    }

    @Override
    public void deleteVendorPayment(Long id) {
        if (!vendorPaymentRepository.findByIdAndCompanyId(id, getCurrentUser().getCompany().getId()).isPresent()) {
            throw new ResourceNotFoundException("Vendor payment not found with id: " + id);
        }
        vendorPaymentRepository.deleteById(id);
    }

    @Override
    @Transactional(readOnly = true)
    public Double getTotalPaymentsByVendorId(Long vendorId) {
        return vendorPaymentRepository.getTotalPaymentsByVendorIdAndCompanyId(vendorId, getCurrentUser().getCompany().getId());
    }

    @Override
    @Transactional(readOnly = true)
    public Double getTotalPaymentsByDateRange(LocalDateTime startDate, LocalDateTime endDate) {
        return vendorPaymentRepository.getTotalPaymentsByDateRangeAndCompanyId(startDate, endDate, getCurrentUser().getCompany().getId());
    }

    @Override
    @Transactional(readOnly = true)
    public Double getTotalPaymentsByPaymentMode(String paymentMode) {
        return vendorPaymentRepository.getTotalPaymentsByPaymentModeAndCompanyId(paymentMode, getCurrentUser().getCompany().getId());
    }

    @Override
    @Transactional(readOnly = true)
    public List<VendorPaymentDTO> getRecentVendorPayments(int limit) {
        Pageable pageable = PageRequest.of(0, limit);
        return vendorPaymentRepository.findRecentPaymentsByCompanyId(getCurrentUser().getCompany().getId(), pageable)
                .stream()
                .map(vendorPaymentMapper::toDTO)
                .collect(Collectors.toList());
    }
    
    @Override
    @Transactional(readOnly = true)
    public Object getVendorLedger(Long vendorId, LocalDateTime startDate, LocalDateTime endDate) {
        Long companyId = getCurrentUser().getCompany().getId();
        // Get vendor
        Vendor vendor = vendorRepository.findByIdAndCompanyId(vendorId, companyId)
                .orElseThrow(() -> new ResourceNotFoundException("Vendor not found with id: " + vendorId));
        
        // Calculate opening balance as of the day before startDate
        Double openingBalance;
        if (startDate != null) {
            // Get all transactions before the start date
            
            // Get purchases before start date
            List<Purchase> purchasesBefore = purchaseRepository.findByVendorIdAndPurchaseDateBeforeAndCompanyId(vendorId, startDate, companyId);
            
            // Get vendor payments before start date
            List<VendorPayment> vendorPaymentsBefore = vendorPaymentRepository.findByVendorIdAndPaymentDateBeforeAndCompanyId(vendorId, startDate, companyId);
            
            // Get purchase payments for purchases before start date
            List<PurchasePayment> purchasePaymentsBefore = new ArrayList<>();
            for (Purchase purchase : purchasesBefore) {
                purchasePaymentsBefore.addAll(purchasePaymentRepository.findByPurchaseIdAndCompanyId(purchase.getId(), companyId));
            }
            
            // Calculate opening balance: base opening balance + purchases before start date - payments before start date
            openingBalance = vendor.getOutstandingOpeningBalance() != null ? vendor.getOutstandingOpeningBalance() : 0.0;
            
            // Add purchases before start date
            openingBalance += purchasesBefore.stream()
                    .mapToDouble(p -> p.getTotalAmount() != null ? p.getTotalAmount() : 0.0)
                    .sum();
            
            // Subtract vendor payments before start date
            openingBalance -= vendorPaymentsBefore.stream()
                    .mapToDouble(p -> p.getPaymentAmount() != null ? p.getPaymentAmount() : 0.0)
                    .sum();
            
            // Subtract purchase payments before start date
            openingBalance -= purchasePaymentsBefore.stream()
                    .mapToDouble(p -> p.getAmountPaid() != null ? p.getAmountPaid() : 0.0)
                    .sum();
        } else {
            // If no start date, use the vendor's opening balance
            openingBalance = vendor.getOutstandingOpeningBalance() != null ? vendor.getOutstandingOpeningBalance() : 0.0;
        }
        
        // Get all purchases for this vendor
        List<Purchase> purchases;
        if (startDate != null && endDate != null) {
            purchases = purchaseRepository.findByVendorIdAndPurchaseDateBetweenAndCompanyId(vendorId, startDate, endDate, companyId);
        } else {
            purchases = purchaseRepository.findByVendorIdAndCompanyId(vendorId, companyId);
        }
        
        // Get all vendor payments (direct payments)
        List<VendorPayment> vendorPayments;
        if (startDate != null && endDate != null) {
            vendorPayments = vendorPaymentRepository.findByVendorIdAndPaymentDateBetweenAndCompanyId(vendorId, startDate, endDate, companyId);
        } else {
            vendorPayments = vendorPaymentRepository.findByVendorIdAndCompanyId(vendorId, companyId);
        }
        
        // Get all purchase payments
        List<PurchasePayment> purchasePayments = new ArrayList<>();
        for (Purchase purchase : purchases) {
            purchasePayments.addAll(purchasePaymentRepository.findByPurchaseIdAndCompanyId(purchase.getId(), companyId));
        }
        
        // Create ledger entries
        List<Map<String, Object>> ledgerEntries = new ArrayList<>();
        
        // Add opening balance entry
        Map<String, Object> openingEntry = new HashMap<>();
        openingEntry.put("type", "OPENING_BALANCE");
        openingEntry.put("date", startDate != null ? startDate.minusDays(1) : LocalDateTime.now().minusYears(10));
        openingEntry.put("description", "Balance as of " + (startDate != null ? startDate.minusDays(1).toLocalDate() : "Opening"));
        openingEntry.put("debit", openingBalance);
        openingEntry.put("credit", 0.0);
        openingEntry.put("balance", openingBalance);
        ledgerEntries.add(openingEntry);
        
        // Add purchase entries (increase liability - debit)
        for (Purchase purchase : purchases) {
            Map<String, Object> entry = new HashMap<>();
            entry.put("type", "PURCHASE");
            entry.put("date", purchase.getPurchaseDate());
            entry.put("referenceId", purchase.getId());
            entry.put("description", "Purchase #" + purchase.getId() + " - " + purchase.getSourceFarm());
            entry.put("debit", purchase.getTotalAmount());
            entry.put("credit", 0.0);
            entry.put("purchaseId", purchase.getId());
            entry.put("quantity", purchase.getQuantity());
            entry.put("weight", purchase.getTotalWeight());
            entry.put("rate", purchase.getRatePerUnit());
            ledgerEntries.add(entry);
        }
        
        // Add vendor payment entries (decrease liability - credit)
        for (VendorPayment payment : vendorPayments) {
            Map<String, Object> entry = new HashMap<>();
            entry.put("type", "VENDOR_PAYMENT");
            entry.put("date", payment.getPaymentDate());
            entry.put("referenceId", payment.getId());
            entry.put("description", "Payment - " + payment.getPaymentMode() + 
                     (payment.getReferenceNumber() != null ? " (Ref: " + payment.getReferenceNumber() + ")" : ""));
            entry.put("debit", 0.0);
            entry.put("credit", payment.getPaymentAmount());
            entry.put("paymentId", payment.getId());
            entry.put("paymentMode", payment.getPaymentMode());
            entry.put("referenceNumber", payment.getReferenceNumber());
            entry.put("remarks", payment.getRemarks());
            
            // Add bank account information
            if (payment.getBankAccount() != null) {
                Map<String, Object> bankAccountInfo = new HashMap<>();
                bankAccountInfo.put("id", payment.getBankAccount().getId());
                bankAccountInfo.put("accountName", payment.getBankAccount().getAccountName());
                bankAccountInfo.put("accountNumber", payment.getBankAccount().getAccountNumber());
                bankAccountInfo.put("bankName", payment.getBankAccount().getBankName());
                bankAccountInfo.put("ifscCode", payment.getBankAccount().getIfscCode());
                bankAccountInfo.put("accountType", payment.getBankAccount().getAccountType());
                entry.put("bankAccount", bankAccountInfo);
            }
            
            ledgerEntries.add(entry);
        }
        
        // Add purchase payment entries (decrease liability - credit)
        for (PurchasePayment payment : purchasePayments) {
            Map<String, Object> entry = new HashMap<>();
            entry.put("type", "PURCHASE_PAYMENT");
            entry.put("date", payment.getPaymentDate());
            entry.put("referenceId", payment.getId());
            entry.put("description", "Payment against Purchase #" + payment.getPurchase().getId() + 
                     " - " + payment.getMode() + 
                     (payment.getTransactionRef() != null ? " (Ref: " + payment.getTransactionRef() + ")" : ""));
            entry.put("debit", 0.0);
            entry.put("credit", payment.getAmountPaid());
            entry.put("paymentId", payment.getId());
            entry.put("purchaseId", payment.getPurchase().getId());
            entry.put("paymentMode", payment.getMode().toString());
            entry.put("referenceNumber", payment.getTransactionRef());
            entry.put("remarks", payment.getRemarks());
            
            // Add bank account information
            if (payment.getBankAccount() != null) {
                Map<String, Object> bankAccountInfo = new HashMap<>();
                bankAccountInfo.put("id", payment.getBankAccount().getId());
                bankAccountInfo.put("accountName", payment.getBankAccount().getAccountName());
                bankAccountInfo.put("accountNumber", payment.getBankAccount().getAccountNumber());
                bankAccountInfo.put("bankName", payment.getBankAccount().getBankName());
                bankAccountInfo.put("ifscCode", payment.getBankAccount().getIfscCode());
                bankAccountInfo.put("accountType", payment.getBankAccount().getAccountType());
                entry.put("bankAccount", bankAccountInfo);
            }
            
            ledgerEntries.add(entry);
        }
        
        // Sort by date
        ledgerEntries.sort((a, b) -> {
            LocalDateTime dateA = (LocalDateTime) a.get("date");
            LocalDateTime dateB = (LocalDateTime) b.get("date");
            return dateA.compareTo(dateB);
        });
        
        // Calculate running balance
        double runningBalance = 0.0;
        for (Map<String, Object> entry : ledgerEntries) {
            if ("OPENING_BALANCE".equals(entry.get("type"))) {
                runningBalance = (Double) entry.get("debit");
            } else {
                double debit = (Double) entry.get("debit");
                double credit = (Double) entry.get("credit");
                runningBalance = runningBalance + debit - credit;
            }
            entry.put("balance", runningBalance);
        }
        
        // Calculate totals
        double totalPurchases = purchases.stream()
                .mapToDouble(p -> p.getTotalAmount() != null ? p.getTotalAmount() : 0.0)
                .sum();
        double totalVendorPayments = vendorPayments.stream()
                .mapToDouble(p -> p.getPaymentAmount() != null ? p.getPaymentAmount() : 0.0)
                .sum();
        double totalPurchasePayments = purchasePayments.stream()
                .mapToDouble(p -> p.getAmountPaid() != null ? p.getAmountPaid() : 0.0)
                .sum();
        double totalPayments = totalVendorPayments + totalPurchasePayments;
        double closingBalance = openingBalance + totalPurchases - totalPayments;
        
        // Build response
        Map<String, Object> ledger = new HashMap<>();
        ledger.put("vendorId", vendorId);
        ledger.put("vendorName", vendor.getName());
        ledger.put("openingBalance", openingBalance);
        ledger.put("totalPurchases", totalPurchases);
        ledger.put("totalVendorPayments", totalVendorPayments);
        ledger.put("totalPurchasePayments", totalPurchasePayments);
        ledger.put("totalPayments", totalPayments);
        ledger.put("closingBalance", closingBalance);
        ledger.put("entries", ledgerEntries);
        ledger.put("startDate", startDate);
        ledger.put("endDate", endDate);
        
        return ledger;
    }
}
