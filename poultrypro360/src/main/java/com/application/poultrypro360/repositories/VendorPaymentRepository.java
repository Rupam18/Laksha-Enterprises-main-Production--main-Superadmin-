package com.application.poultrypro360.repositories;

import com.application.poultrypro360.entities.VendorPayment;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;

@Repository
public interface VendorPaymentRepository extends JpaRepository<VendorPayment, Long> {
    java.util.List<VendorPayment> findByCompanyId(Long companyId);
    java.util.Optional<VendorPayment> findByIdAndCompanyId(Long id, Long companyId);

    org.springframework.data.domain.Page<VendorPayment> findByCompanyId(Long companyId, org.springframework.data.domain.Pageable pageable);

    List<VendorPayment> findByVendorIdAndCompanyId(Long vendorId, Long companyId);

    List<VendorPayment> findByPaymentDateBetweenAndCompanyId(LocalDateTime startDate, LocalDateTime endDate, Long companyId);

    List<VendorPayment> findByPaymentModeAndCompanyId(String paymentMode, Long companyId);
    
    // Find by vendor and date before and company (for ledger opening balance)
    List<VendorPayment> findByVendorIdAndPaymentDateBeforeAndCompanyId(Long vendorId, LocalDateTime date, Long companyId);

    @Query("SELECT SUM(vp.paymentAmount) FROM VendorPayment vp WHERE vp.vendor.id = :vendorId AND vp.company.id = :companyId")
    Double getTotalPaymentsByVendorIdAndCompanyId(@Param("vendorId") Long vendorId, @Param("companyId") Long companyId);

    @Query("SELECT SUM(vp.paymentAmount) FROM VendorPayment vp WHERE vp.company.id = :companyId AND vp.paymentDate BETWEEN :startDate AND :endDate")
    Double getTotalPaymentsByDateRangeAndCompanyId(@Param("startDate") LocalDateTime startDate, @Param("endDate") LocalDateTime endDate, @Param("companyId") Long companyId);

    @Query("SELECT SUM(vp.paymentAmount) FROM VendorPayment vp WHERE vp.paymentMode = :paymentMode AND vp.company.id = :companyId")
    Double getTotalPaymentsByPaymentModeAndCompanyId(@Param("paymentMode") String paymentMode, @Param("companyId") Long companyId);

    @Query("SELECT vp FROM VendorPayment vp WHERE vp.company.id = :companyId ORDER BY vp.paymentDate DESC")
    List<VendorPayment> findRecentPaymentsByCompanyId(@Param("companyId") Long companyId, Pageable pageable);
    
    List<VendorPayment> findByVendorIdAndPaymentDateBetweenAndCompanyId(Long vendorId, LocalDateTime startDate, LocalDateTime endDate, Long companyId);
}
