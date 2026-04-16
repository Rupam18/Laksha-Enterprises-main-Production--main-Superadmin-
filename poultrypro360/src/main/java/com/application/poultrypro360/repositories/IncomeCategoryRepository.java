package com.application.poultrypro360.repositories;

import com.application.poultrypro360.entities.IncomeCategory;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface IncomeCategoryRepository extends JpaRepository<IncomeCategory, Long> {
    java.util.List<IncomeCategory> findByCompanyId(Long companyId);
    java.util.Optional<IncomeCategory> findByIdAndCompanyId(Long id, Long companyId);
    List<IncomeCategory> findByIsActiveTrueAndCompanyId(Long companyId);
    boolean existsByCategoryNameAndCompanyId(String categoryName, Long companyId);
    Optional<IncomeCategory> findByCategoryNameAndCompanyId(String categoryName, Long companyId);
}


