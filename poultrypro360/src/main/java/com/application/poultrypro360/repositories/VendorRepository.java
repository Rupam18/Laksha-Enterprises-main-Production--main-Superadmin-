package com.application.poultrypro360.repositories;

import com.application.poultrypro360.entities.Vendor;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

@Repository
public interface VendorRepository extends JpaRepository<Vendor, Long> {
    Page<Vendor> findByCompanyId(Long companyId, Pageable pageable);
    java.util.List<Vendor> findByCompanyId(Long companyId);
    java.util.Optional<Vendor> findByIdAndCompanyId(Long id, Long companyId);
    
    // Find vendors by owner and company
    List<Vendor> findAllByCreatedByAndCompanyId(com.application.poultrypro360.entities.User createdBy, Long companyId);
    
    
    // Find vendors by name (case-insensitive) and company
    List<Vendor> findByNameContainingIgnoreCaseAndCompanyId(String name, Long companyId);
    
    // Vendor performance queries with company scoping
    @Query("SELECT v.id, v.name, COUNT(p), SUM(p.totalAmount), AVG(p.totalAmount), SUM(p.balanceAmount) " +
           "FROM Vendor v LEFT JOIN v.purchases p " +
           "WHERE v.company.id = :companyId AND " +
           "(:startDate IS NULL OR p.purchaseDate >= :startDate) AND " +
           "(:endDate IS NULL OR p.purchaseDate <= :endDate) " +
           "GROUP BY v.id, v.name " +
           "ORDER BY SUM(p.totalAmount) DESC")
    List<Object[]> getVendorPerformanceMetrics(@Param("companyId") Long companyId,
                                              @Param("startDate") LocalDateTime startDate, 
                                              @Param("endDate") LocalDateTime endDate);
    
    // Top vendors by purchase amount with company scoping
    @Query("SELECT v.name, SUM(p.totalAmount) " +
           "FROM Vendor v LEFT JOIN v.purchases p " +
           "WHERE v.company.id = :companyId AND " +
           "(:startDate IS NULL OR p.purchaseDate >= :startDate) AND " +
           "(:endDate IS NULL OR p.purchaseDate <= :endDate) " +
           "GROUP BY v.id, v.name " +
           "ORDER BY SUM(p.totalAmount) DESC")
    List<Object[]> getTopVendorsByAmount(@Param("companyId") Long companyId,
                                        @Param("startDate") LocalDateTime startDate, 
                                        @Param("endDate") LocalDateTime endDate);
    
    // Vendor transaction count with company scoping
    @Query("SELECT v.name, COUNT(p) " +
           "FROM Vendor v LEFT JOIN v.purchases p " +
           "WHERE v.company.id = :companyId AND " +
           "(:startDate IS NULL OR p.purchaseDate >= :startDate) AND " +
           "(:endDate IS NULL OR p.purchaseDate <= :endDate) " +
           "GROUP BY v.id, v.name " +
           "ORDER BY COUNT(p) DESC")
    List<Object[]> getVendorsByTransactionCount(@Param("companyId") Long companyId,
                                               @Param("startDate") LocalDateTime startDate, 
                                               @Param("endDate") LocalDateTime endDate);
    
    // Vendor payment performance with company scoping
    @Query("SELECT v.id, v.name, " +
           "SUM(p.totalAmount) as totalPurchases, " +
           "SUM(p.paidAmount) as totalPaid, " +
           "SUM(p.balanceAmount) as totalBalance, " +
           "COUNT(p) as transactionCount " +
           "FROM Vendor v LEFT JOIN v.purchases p " +
           "WHERE v.id = :vendorId AND v.company.id = :companyId " +
           "GROUP BY v.id, v.name")
    Object[] getVendorPaymentPerformance(@Param("vendorId") Long vendorId, @Param("companyId") Long companyId);
    
    // Vendor average order value with company scoping
    @Query("SELECT v.name, AVG(p.totalAmount) " +
           "FROM Vendor v LEFT JOIN v.purchases p " +
           "WHERE v.company.id = :companyId AND " +
           "(:startDate IS NULL OR p.purchaseDate >= :startDate) AND " +
           "(:endDate IS NULL OR p.purchaseDate <= :endDate) " +
           "GROUP BY v.id, v.name " +
           "ORDER BY AVG(p.totalAmount) DESC")
    List<Object[]> getVendorAverageOrderValue(@Param("companyId") Long companyId,
                                             @Param("startDate") LocalDateTime startDate, 
                                             @Param("endDate") LocalDateTime endDate);
    
    // Vendor reliability (payment completion rate) with company scoping
    @Query("SELECT v.name, " +
           "COUNT(CASE WHEN p.paymentStatus = 'PAID' THEN 1 END) * 100.0 / COUNT(p) as completionRate " +
           "FROM Vendor v LEFT JOIN v.purchases p " +
           "WHERE v.company.id = :companyId AND " +
           "(:startDate IS NULL OR p.purchaseDate >= :startDate) AND " +
           "(:endDate IS NULL OR p.purchaseDate <= :endDate) " +
           "GROUP BY v.id, v.name " +
           "HAVING COUNT(p) > 0 " +
           "ORDER BY completionRate DESC")
    List<Object[]> getVendorReliabilityMetrics(@Param("companyId") Long companyId,
                                              @Param("startDate") LocalDateTime startDate, 
                                              @Param("endDate") LocalDateTime endDate);

    Long countByCompanyId(Long companyId);
}
