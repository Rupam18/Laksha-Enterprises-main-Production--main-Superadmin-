package com.application.poultrypro360.repositories;

import com.application.poultrypro360.entities.CustomerPayment;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;

@Repository
public interface CustomerPaymentRepository extends JpaRepository<CustomerPayment, Long> {
    java.util.List<CustomerPayment> findByCompanyId(Long companyId);
    org.springframework.data.domain.Page<CustomerPayment> findByCompanyId(Long companyId, org.springframework.data.domain.Pageable pageable);
    java.util.Optional<CustomerPayment> findByIdAndCompanyId(Long id, Long companyId);
    boolean existsByIdAndCompanyId(Long id, Long companyId);

    List<CustomerPayment> findByCustomerIdAndCompanyId(Long customerId, Long companyId);

    List<CustomerPayment> findByCustomerIdAndPaymentDateBetweenAndCompanyId(Long customerId, LocalDateTime startDate, LocalDateTime endDate, Long companyId);

    List<CustomerPayment> findByPaymentDateBetweenAndCompanyId(LocalDateTime startDate, LocalDateTime endDate, Long companyId);

    List<CustomerPayment> findByPaymentModeAndCompanyId(String paymentMode, Long companyId);
    
    // Find by customer and date before
    List<CustomerPayment> findByCustomerIdAndPaymentDateBeforeAndCompanyId(Long customerId, LocalDateTime date, Long companyId);

    @Query("SELECT SUM(cp.paymentAmount) FROM CustomerPayment cp WHERE cp.customer.id = :customerId AND cp.company.id = :companyId")
    Double getTotalPaymentsByCustomerIdAndCompanyId(@Param("customerId") Long customerId, @Param("companyId") Long companyId);

    @Query("SELECT SUM(cp.paymentAmount) FROM CustomerPayment cp WHERE cp.paymentDate BETWEEN :startDate AND :endDate AND cp.company.id = :companyId")
    Double getTotalPaymentsByDateRangeAndCompanyId(@Param("startDate") LocalDateTime startDate, @Param("endDate") LocalDateTime endDate, @Param("companyId") Long companyId);

    @Query("SELECT SUM(cp.paymentAmount) FROM CustomerPayment cp WHERE cp.paymentMode = :paymentMode AND cp.company.id = :companyId")
    Double getTotalPaymentsByPaymentModeAndCompanyId(@Param("paymentMode") String paymentMode, @Param("companyId") Long companyId);

    @Query("SELECT cp FROM CustomerPayment cp WHERE cp.company.id = :companyId ORDER BY cp.paymentDate DESC")
    List<CustomerPayment> findRecentPaymentsByCompanyId(@Param("companyId") Long companyId, Pageable pageable);
    
}
