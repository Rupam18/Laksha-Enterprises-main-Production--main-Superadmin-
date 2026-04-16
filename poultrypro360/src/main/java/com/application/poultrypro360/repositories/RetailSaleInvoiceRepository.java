package com.application.poultrypro360.repositories;

import com.application.poultrypro360.entities.RetailSaleInvoice;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface RetailSaleInvoiceRepository extends JpaRepository<RetailSaleInvoice, Long> {
    java.util.List<RetailSaleInvoice> findByCompanyId(Long companyId);
    java.util.Optional<RetailSaleInvoice> findByIdAndCompanyId(Long id, Long companyId);
}






























































