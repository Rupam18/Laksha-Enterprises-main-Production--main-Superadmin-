package com.application.poultrypro360.repositories;

import com.application.poultrypro360.entities.Expense;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;

@Repository
public interface ExpenseRepository extends JpaRepository<Expense, Long> {
    java.util.List<Expense> findByCompanyId(Long companyId);
    java.util.Optional<Expense> findByIdAndCompanyId(Long id, Long companyId);
    // Find expenses by owner and company
    List<Expense> findAllByCreatedByAndCompanyId(com.application.poultrypro360.entities.User createdBy, Long companyId);
    // Find expenses linked to a purchase
    List<Expense> findByPurchaseIdAndCompanyId(Long purchaseId, Long companyId);

    // Find expenses linked to a sale
    List<Expense> findBySaleIdAndCompanyId(Long saleId, Long companyId);

    // Find expenses by expense date range
    List<Expense> findByExpenseDateBetweenAndCompanyId(LocalDateTime startDate, LocalDateTime endDate, Long companyId);

    org.springframework.data.domain.Page<Expense> findByCompanyId(Long companyId, org.springframework.data.domain.Pageable pageable);
}
