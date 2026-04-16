package com.application.poultrypro360.repositories;

import com.application.poultrypro360.entities.RetailSalePayment;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;

@Repository
public interface RetailSalePaymentRepository extends JpaRepository<RetailSalePayment, Long> {
    java.util.List<RetailSalePayment> findByCompanyId(Long companyId);
    java.util.Optional<RetailSalePayment> findByIdAndCompanyId(Long id, Long companyId);
	List<RetailSalePayment> findByRetailSaleIdAndCompanyId(Long retailSaleId, Long companyId);
	List<RetailSalePayment> findByPaymentDateBetweenAndCompanyId(LocalDateTime start, LocalDateTime end, Long companyId);
	List<RetailSalePayment> findByPaymentModeAndCompanyId(String mode, Long companyId);
	Page<RetailSalePayment> findByCompanyId(Long companyId, Pageable pageable);
    boolean existsByIdAndCompanyId(Long id, Long companyId);

    @org.springframework.data.jpa.repository.Query("SELECT SUM(p.paymentAmount) FROM RetailSalePayment p WHERE p.retailSale.id = :retailSaleId AND p.company.id = :companyId")
    Double sumByRetailSaleIdAndCompanyId(Long retailSaleId, Long companyId);

    @org.springframework.data.jpa.repository.Query("SELECT SUM(p.paymentAmount) FROM RetailSalePayment p WHERE p.paymentDate BETWEEN :start AND :end AND p.company.id = :companyId")
    Double sumByDateRangeAndCompanyId(java.time.LocalDateTime start, java.time.LocalDateTime end, Long companyId);

    @org.springframework.data.jpa.repository.Query("SELECT SUM(p.paymentAmount) FROM RetailSalePayment p WHERE p.paymentMode = :mode AND p.company.id = :companyId")
    Double sumByPaymentModeAndCompanyId(String mode, Long companyId);
}






























































