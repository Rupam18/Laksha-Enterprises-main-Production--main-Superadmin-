package com.application.poultrypro360.repositories;

import com.application.poultrypro360.entities.PurchasePayment;
import com.application.poultrypro360.entities.PaymentMode;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;

@Repository
public interface PurchasePaymentRepository extends JpaRepository<PurchasePayment, Long> {
    java.util.List<PurchasePayment> findByCompanyId(Long companyId);
    org.springframework.data.domain.Page<PurchasePayment> findByCompanyId(Long companyId, org.springframework.data.domain.Pageable pageable);
    java.util.Optional<PurchasePayment> findByIdAndCompanyId(Long id, Long companyId);
    
    // Find payments by purchase ID and company
    List<PurchasePayment> findByPurchaseIdAndCompanyId(Long purchaseId, Long companyId);
    Page<PurchasePayment> findByPurchaseIdAndCompanyId(Long purchaseId, Long companyId, Pageable pageable);
    
    // Delete payments by purchase ID and company
    void deleteByPurchaseIdAndCompanyId(Long purchaseId, Long companyId);
    
    // Find payments by vendor and company (through purchase)
    @Query("SELECT pp FROM PurchasePayment pp WHERE pp.purchase.vendor.id = :vendorId AND pp.company.id = :companyId")
    Page<PurchasePayment> findByVendorIdAndCompanyId(@Param("vendorId") Long vendorId, @Param("companyId") Long companyId, Pageable pageable);
    
    // Find payments by date range and company
    Page<PurchasePayment> findByPaymentDateBetweenAndCompanyId(LocalDateTime startDate, LocalDateTime endDate, Long companyId, Pageable pageable);
    
    // Find payments by payment mode and company
    Page<PurchasePayment> findByModeAndCompanyId(PaymentMode mode, Long companyId, Pageable pageable);
    
    // Get payment summary for a purchase
    @Query("SELECT SUM(pp.amountPaid) FROM PurchasePayment pp WHERE pp.purchase.id = :purchaseId AND pp.company.id = :companyId")
    Double sumPaymentsByPurchaseIdAndCompanyId(@Param("purchaseId") Long purchaseId, @Param("companyId") Long companyId);
    
    // Get payment summary for a vendor
    @Query("SELECT SUM(pp.amountPaid) FROM PurchasePayment pp WHERE pp.purchase.vendor.id = :vendorId AND pp.company.id = :companyId")
    Double sumPaymentsByVendorIdAndCompanyId(@Param("vendorId") Long vendorId, @Param("companyId") Long companyId);
    
    // Get payment summary by date range
    @Query("SELECT SUM(pp.amountPaid) FROM PurchasePayment pp WHERE pp.paymentDate BETWEEN :startDate AND :endDate AND pp.company.id = :companyId")
    Double sumPaymentsByDateRangeAndCompanyId(@Param("startDate") LocalDateTime startDate, @Param("endDate") LocalDateTime endDate, @Param("companyId") Long companyId);
    
    // Get payment count by vendor
    @Query("SELECT COUNT(pp) FROM PurchasePayment pp WHERE pp.purchase.vendor.id = :vendorId AND pp.company.id = :companyId")
    Long countPaymentsByVendorIdAndCompanyId(@Param("vendorId") Long vendorId, @Param("companyId") Long companyId);

    // Get total payments count for company
    Long countByCompanyId(Long companyId);
    
    // Advanced payment search with company scoping
    @Query("SELECT pp FROM PurchasePayment pp LEFT JOIN pp.purchase p LEFT JOIN p.vendor v WHERE " +
           "pp.company.id = :companyId AND " +
           "(:vendorId IS NULL OR v.id = :vendorId) AND " +
           "(:purchaseId IS NULL OR p.id = :purchaseId) AND " +
           "(:startDate IS NULL OR pp.paymentDate >= :startDate) AND " +
           "(:endDate IS NULL OR pp.paymentDate <= :endDate) AND " +
           "(:mode IS NULL OR pp.mode = :mode) AND " +
           "(:minAmount IS NULL OR pp.amountPaid >= :minAmount) AND " +
           "(:maxAmount IS NULL OR pp.amountPaid <= :maxAmount)")
    Page<PurchasePayment> searchPayments(@Param("companyId") Long companyId,
                                       @Param("vendorId") Long vendorId,
                                       @Param("purchaseId") Long purchaseId,
                                       @Param("startDate") LocalDateTime startDate,
                                       @Param("endDate") LocalDateTime endDate,
                                       @Param("mode") PaymentMode mode,
                                       @Param("minAmount") Double minAmount,
                                       @Param("maxAmount") Double maxAmount,
                                       Pageable pageable);
}
