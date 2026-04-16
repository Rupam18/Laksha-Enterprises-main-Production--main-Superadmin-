package com.application.poultrypro360.repositories;

import com.application.poultrypro360.entities.SalePayment;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;
import org.springframework.data.domain.Pageable;

@Repository
public interface SalePaymentRepository extends JpaRepository<SalePayment, Long> {
    java.util.List<SalePayment> findByCompanyId(Long companyId);
    org.springframework.data.domain.Page<SalePayment> findByCompanyId(Long companyId, org.springframework.data.domain.Pageable pageable);
    java.util.Optional<SalePayment> findByIdAndCompanyId(Long id, Long companyId);
    boolean existsByIdAndCompanyId(Long id, Long companyId);

    List<SalePayment> findBySaleIdAndCompanyId(Long saleId, Long companyId);
    
    List<SalePayment> findByPaymentDateBetweenAndCompanyId(LocalDateTime startDate, LocalDateTime endDate, Long companyId);
    
    // Add non-scoped ones temporarily to satisfy un-updated services, or just fix services.
    // I choose to fix services. But for now I'll add them to avoid compilation break if possible.
    List<SalePayment> findBySaleId(Long saleId);
    List<SalePayment> findByPaymentDateBetween(LocalDateTime startDate, LocalDateTime endDate);
    List<SalePayment> findByPaymentMode(String paymentMode);
    
    @Query("SELECT SUM(sp.paymentAmount) FROM SalePayment sp WHERE sp.sale.id = :saleId AND sp.company.id = :companyId")
    Double getTotalPaymentsBySaleIdAndCompanyId(@Param("saleId") Long saleId, @Param("companyId") Long companyId);

    @Query("SELECT SUM(sp.paymentAmount) FROM SalePayment sp WHERE sp.paymentDate BETWEEN :startDate AND :endDate AND sp.company.id = :companyId")
    Double getTotalPaymentsByDateRangeAndCompanyId(@Param("startDate") LocalDateTime startDate, @Param("endDate") LocalDateTime endDate, @Param("companyId") Long companyId);

    @Query("SELECT SUM(sp.paymentAmount) FROM SalePayment sp WHERE sp.paymentMode = :paymentMode AND sp.company.id = :companyId")
    Double getTotalPaymentsByPaymentModeAndCompanyId(@Param("paymentMode") String paymentMode, @Param("companyId") Long companyId);
    
    @Query("SELECT sp FROM SalePayment sp WHERE sp.paymentMode = :paymentMode AND sp.company.id = :companyId")
    List<SalePayment> findByPaymentModeAndCompanyId(@Param("paymentMode") String paymentMode, @Param("companyId") Long companyId);

    @Query("SELECT sp FROM SalePayment sp WHERE sp.company.id = :companyId ORDER BY sp.paymentDate DESC")
    List<SalePayment> findRecentPaymentsByCompanyId(@Param("companyId") Long companyId, Pageable pageable);
    
    @Query("SELECT sp FROM SalePayment sp ORDER BY sp.paymentDate DESC")
    List<SalePayment> findRecentPayments(Pageable pageable);
}
