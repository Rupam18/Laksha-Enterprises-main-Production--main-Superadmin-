package com.application.poultrypro360.services;

import com.application.poultrypro360.dto.PurchasePaymentDTO;
import com.application.poultrypro360.dto.PaymentSearchCriteria;
import org.springframework.data.domain.Page;

import java.util.List;
import java.util.Optional;

public interface PurchasePaymentService {

    PurchasePaymentDTO createPayment(PurchasePaymentDTO purchasePaymentDTO);

    Optional<PurchasePaymentDTO> getPaymentById(Long id);

    List<PurchasePaymentDTO> getAllPayments();
    
    Page<PurchasePaymentDTO> getAllPaymentsWithPagination(int page, int size, String sortBy, String sortDirection);

    PurchasePaymentDTO updatePayment(Long id, PurchasePaymentDTO purchasePaymentDTO);

    boolean deletePayment(Long id);
    
    // Advanced payment functionality
    Page<PurchasePaymentDTO> searchPayments(PaymentSearchCriteria criteria);
    
    // Purchase-specific payments
    List<PurchasePaymentDTO> getPaymentsByPurchase(Long purchaseId);
    Page<PurchasePaymentDTO> getPaymentsByPurchaseWithPagination(Long purchaseId, int page, int size);
    
    // Vendor-specific payments
    Page<PurchasePaymentDTO> getPaymentsByVendor(Long vendorId, int page, int size);
    
    // Payment ledger and summary
    Double getTotalPaymentsByPurchase(Long purchaseId);
    Double getTotalPaymentsByVendor(Long vendorId);
    Long getPaymentCountByVendor(Long vendorId);
    
    // Payment analytics
    Double getTotalPaymentsInDateRange(java.time.LocalDateTime startDate, java.time.LocalDateTime endDate);

    // Bulk replace payments for a purchase
    java.util.List<PurchasePaymentDTO> replacePaymentsForPurchase(Long purchaseId, java.util.List<PurchasePaymentDTO> payments);
}
