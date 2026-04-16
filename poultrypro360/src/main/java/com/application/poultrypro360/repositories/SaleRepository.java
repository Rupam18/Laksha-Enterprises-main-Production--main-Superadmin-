package com.application.poultrypro360.repositories;

import com.application.poultrypro360.entities.Sale;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

@Repository
public interface SaleRepository extends JpaRepository<Sale, Long> {
    Page<Sale> findByCompanyId(Long companyId, Pageable pageable);
    List<Sale> findByCompanyId(Long companyId);
    java.util.Optional<Sale> findByIdAndCompanyId(Long id, Long companyId);

    // Custom queries can be added here if needed
    // For example:
    // Find sales by owner and company
    List<Sale> findAllByCreatedByAndCompanyId(com.application.poultrypro360.entities.User createdBy, Long companyId);

    // Find by customer, owner and company
    List<Sale> findByCustomerIdAndCreatedByAndCompanyId(Long customerId, com.application.poultrypro360.entities.User createdBy, Long companyId);

    // Find sales by date range
    List<Sale> findBySaleDateBetweenAndCompanyId(LocalDateTime startDate, LocalDateTime endDate, Long companyId);

    // Find by customer
    Page<Sale> findByCustomerIdAndCompanyId(Long customerId, Long companyId, Pageable pageable);
    List<Sale> findByCustomerIdAndCompanyId(Long customerId, Long companyId);
    
    // Find by customer and date range
    List<Sale> findByCustomerIdAndSaleDateBetweenAndCompanyId(Long customerId, LocalDateTime startDate, LocalDateTime endDate, Long companyId);
    
    
    // Find by customer and date before
    List<Sale> findByCustomerIdAndSaleDateBeforeAndCompanyId(Long customerId, LocalDateTime date, Long companyId);

    // Global queries for SUPER_ADMIN
    @org.springframework.data.jpa.repository.Query("SELECT SUM(s.saleAmount) FROM Sale s")
    Double calculateGlobalRevenue();

    @org.springframework.data.jpa.repository.Query("SELECT SUM(s.saleAmount) FROM Sale s WHERE s.saleDate >= :since")
    Double calculateGlobalRevenueSince(LocalDateTime since);

    @org.springframework.data.jpa.repository.Query("SELECT new map(CAST(FUNCTION('date_trunc', 'month', s.saleDate) AS string) as month, SUM(s.saleAmount) as revenue) FROM Sale s WHERE s.saleDate >= :since GROUP BY FUNCTION('date_trunc', 'month', s.saleDate) ORDER BY FUNCTION('date_trunc', 'month', s.saleDate)")
    List<Map<String, Object>> calculateMonthlyRevenue(LocalDateTime since);
}
