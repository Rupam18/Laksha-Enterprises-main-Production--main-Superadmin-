package com.application.poultrypro360.repositories;

import com.application.poultrypro360.entities.SaleInvoice;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface SaleInvoiceRepository extends JpaRepository<SaleInvoice, Long> {
    // Custom queries can be added here if needed
    // For example:
    java.util.List<SaleInvoice> findByCompanyId(Long companyId);
    java.util.Optional<SaleInvoice> findByIdAndCompanyId(Long id, Long companyId);
}
