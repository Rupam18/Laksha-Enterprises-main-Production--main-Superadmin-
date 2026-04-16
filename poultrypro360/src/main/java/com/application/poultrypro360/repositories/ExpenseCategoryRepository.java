package com.application.poultrypro360.repositories;

import com.application.poultrypro360.entities.ExpenseCategory;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface ExpenseCategoryRepository extends JpaRepository<ExpenseCategory, Long> {
    java.util.List<ExpenseCategory> findByCompanyId(Long companyId);
    java.util.Optional<ExpenseCategory> findByIdAndCompanyId(Long id, Long companyId);
    List<ExpenseCategory> findByIsActiveTrueAndCompanyId(Long companyId);

    boolean existsByCategoryNameAndCompanyId(String categoryName, Long companyId);

    Optional<ExpenseCategory> findByCategoryNameAndCompanyId(String categoryName, Long companyId);
}
