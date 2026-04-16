package com.application.poultrypro360.repositories;

import com.application.poultrypro360.entities.Purchase;
import com.application.poultrypro360.entities.PaymentStatus;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;

@Repository
public interface PurchaseRepository extends JpaRepository<Purchase, Long> {
    org.springframework.data.domain.Page<Purchase> findByCompanyId(Long companyId, org.springframework.data.domain.Pageable pageable);
    java.util.List<Purchase> findByCompanyId(Long companyId);
    java.util.Optional<Purchase> findByIdAndCompanyId(Long id, Long companyId);
    
    // Find purchases by owner
    org.springframework.data.domain.Page<Purchase> findAllByCreatedBy(com.application.poultrypro360.entities.User createdBy, org.springframework.data.domain.Pageable pageable);
    java.util.List<Purchase> findAllByCreatedBy(com.application.poultrypro360.entities.User createdBy);
    long countByCreatedBy(com.application.poultrypro360.entities.User createdBy);
    
    // Find purchases by vendor and company
    Page<Purchase> findByVendorIdAndCompanyId(Long vendorId, Long companyId, Pageable pageable);
    
    // Find purchases by date range and company
    Page<Purchase> findByPurchaseDateBetweenAndCompanyId(LocalDateTime startDate, LocalDateTime endDate, Long companyId, Pageable pageable);
    List<Purchase> findByPurchaseDateBetweenAndCompanyId(LocalDateTime startDate, LocalDateTime endDate, Long companyId);
    
    // Find purchases by payment status and company
    Page<Purchase> findByPaymentStatusAndCompanyId(PaymentStatus paymentStatus, Long companyId, Pageable pageable);
    
    // Find purchases with balance amount greater than 0 and company
    @Query("SELECT p FROM Purchase p WHERE p.balanceAmount > 0 AND p.company.id = :companyId")
    Page<Purchase> findPurchasesWithBalanceAndCompanyId(Long companyId, Pageable pageable);
    
    // Find purchases by vendor and date range and company
    @Query("SELECT p FROM Purchase p WHERE p.vendor.id = :vendorId AND p.company.id = :companyId AND p.purchaseDate BETWEEN :startDate AND :endDate")
    Page<Purchase> findByVendorAndDateRange(@Param("vendorId") Long vendorId, 
                                          @Param("companyId") Long companyId,
                                          @Param("startDate") LocalDateTime startDate, 
                                          @Param("endDate") LocalDateTime endDate, 
                                          Pageable pageable);
    
    // Advanced search query with company scoping
    @Query("SELECT p FROM Purchase p LEFT JOIN p.vendor v LEFT JOIN p.vehicle vh WHERE " +
           "p.company.id = :companyId AND " +
           "(:query IS NULL OR " +
           " LOWER(v.name) LIKE LOWER(CONCAT('%', :query, '%')) OR " +
           " LOWER(p.sourceFarm) LIKE LOWER(CONCAT('%', :query, '%')) OR " +
           " LOWER(vh.driverName) LIKE LOWER(CONCAT('%', :query, '%')) OR " +
           " LOWER(vh.vehicleNumber) LIKE LOWER(CONCAT('%', :query, '%'))) AND " +
           "(:vendorId IS NULL OR v.id = :vendorId) AND " +
           "(:vehicleNumber IS NULL OR LOWER(vh.vehicleNumber) LIKE LOWER(CONCAT('%', :vehicleNumber, '%'))) AND " +
           "(:sourceFarm IS NULL OR LOWER(p.sourceFarm) LIKE LOWER(CONCAT('%', :sourceFarm, '%'))) AND " +
           "(:driverName IS NULL OR LOWER(vh.driverName) LIKE LOWER(CONCAT('%', :driverName, '%'))) AND " +
           "(:startDate IS NULL OR p.purchaseDate >= :startDate) AND " +
           "(:endDate IS NULL OR p.purchaseDate <= :endDate) AND " +
           "(:minAmount IS NULL OR p.totalAmount >= :minAmount) AND " +
           "(:maxAmount IS NULL OR p.totalAmount <= :maxAmount) AND " +
           "(:paymentStatus IS NULL OR p.paymentStatus = :paymentStatus) AND " +
           "(:hasBalance IS NULL OR (:hasBalance = true AND p.balanceAmount > 0) OR (:hasBalance = false AND p.balanceAmount = 0))")
    Page<Purchase> searchPurchases(@Param("companyId") Long companyId,
                                 @Param("query") String query,
                                 @Param("vendorId") Long vendorId,
                                 @Param("vehicleNumber") String vehicleNumber,
                                 @Param("sourceFarm") String sourceFarm,
                                 @Param("driverName") String driverName,
                                 @Param("startDate") LocalDateTime startDate,
                                 @Param("endDate") LocalDateTime endDate,
                                 @Param("minAmount") Double minAmount,
                                 @Param("maxAmount") Double maxAmount,
                                 @Param("paymentStatus") PaymentStatus paymentStatus,
                                 @Param("hasBalance") Boolean hasBalance,
                                 Pageable pageable);
    
    // Summary queries for reporting with company scoping
    @Query("SELECT COUNT(p) FROM Purchase p WHERE p.purchaseDate BETWEEN :startDate AND :endDate AND p.company.id = :companyId")
    Long countPurchasesByDateRangeAndCompanyId(@Param("startDate") LocalDateTime startDate, @Param("endDate") LocalDateTime endDate, @Param("companyId") Long companyId);
    
    @Query("SELECT SUM(p.totalAmount) FROM Purchase p WHERE p.purchaseDate BETWEEN :startDate AND :endDate AND p.company.id = :companyId")
    Double sumTotalAmountByDateRangeAndCompanyId(@Param("startDate") LocalDateTime startDate, @Param("endDate") LocalDateTime endDate, @Param("companyId") Long companyId);
    
    @Query("SELECT SUM(p.balanceAmount) FROM Purchase p WHERE p.balanceAmount > 0 AND p.company.id = :companyId")
    Double sumOutstandingBalanceByCompanyId(@Param("companyId") Long companyId);

    // Vendor summary helpers with company scoping
    @Query("SELECT COUNT(p) FROM Purchase p WHERE p.vendor.id = :vendorId AND p.company.id = :companyId")
    Long countByVendorAndCompanyId(@Param("vendorId") Long vendorId, @Param("companyId") Long companyId);

    @Query("SELECT SUM(p.totalAmount) FROM Purchase p WHERE p.vendor.id = :vendorId AND p.company.id = :companyId")
    Double sumTotalAmountByVendorAndCompanyId(@Param("vendorId") Long vendorId, @Param("companyId") Long companyId);

    @Query("SELECT SUM(p.paidAmount) FROM Purchase p WHERE p.vendor.id = :vendorId AND p.company.id = :companyId")
    Double sumPaidAmountByVendorAndCompanyId(@Param("vendorId") Long vendorId, @Param("companyId") Long companyId);
    
    // Global summary helpers with company scoping
    @Query("SELECT COUNT(p) FROM Purchase p WHERE p.company.id = :companyId")
    Long countByCompanyId(@Param("companyId") Long companyId);

    @Query("SELECT SUM(p.totalAmount) FROM Purchase p WHERE p.company.id = :companyId")
    Double sumTotalAmountByCompanyId(@Param("companyId") Long companyId);
    
    // Find all purchases by vendor and company (for ledger) - returns List instead of Page
    List<Purchase> findByVendorIdAndCompanyId(Long vendorId, Long companyId);
    
    // Find purchases by vendor and date range and company (for ledger)
    List<Purchase> findByVendorIdAndPurchaseDateBetweenAndCompanyId(Long vendorId, LocalDateTime startDate, LocalDateTime endDate, Long companyId);
    
    // Find purchases by vendor and date before and company (for ledger opening balance)
    List<Purchase> findByVendorIdAndPurchaseDateBeforeAndCompanyId(Long vendorId, LocalDateTime date, Long companyId);
}
