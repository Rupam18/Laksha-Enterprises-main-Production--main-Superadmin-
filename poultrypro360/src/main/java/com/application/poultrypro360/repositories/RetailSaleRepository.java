package com.application.poultrypro360.repositories;

import com.application.poultrypro360.entities.RetailSale;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;

@Repository
public interface RetailSaleRepository extends JpaRepository<RetailSale, Long> {
    java.util.List<RetailSale> findByCompanyId(Long companyId);
    java.util.Optional<RetailSale> findByIdAndCompanyId(Long id, Long companyId);
    boolean existsByIdAndCompanyId(Long id, Long companyId);
	List<RetailSale> findBySaleDateBetweenAndCompanyId(LocalDateTime startDate, LocalDateTime endDate, Long companyId);
	
	// Find by customer
	List<RetailSale> findByCustomerIdAndCompanyId(Long customerId, Long companyId);
	
	// Find by customer and date range
	List<RetailSale> findByCustomerIdAndSaleDateBetweenAndCompanyId(Long customerId, LocalDateTime startDate, LocalDateTime endDate, Long companyId);
	
	// Find by customer and date before
	List<RetailSale> findByCustomerIdAndSaleDateBeforeAndCompanyId(Long customerId, LocalDateTime date, Long companyId);
	
	// Find by purchase and date range (for shrinkage calculation)
	List<RetailSale> findByPurchaseIdAndSaleDateBetweenAndCompanyId(Long purchaseId, LocalDateTime startDate, LocalDateTime endDate, Long companyId);
}




















































