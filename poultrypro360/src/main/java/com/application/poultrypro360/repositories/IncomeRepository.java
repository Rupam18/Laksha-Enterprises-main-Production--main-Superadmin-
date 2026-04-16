package com.application.poultrypro360.repositories;

import com.application.poultrypro360.entities.Income;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;

@Repository
public interface IncomeRepository extends JpaRepository<Income, Long> {
    java.util.List<Income> findByCompanyId(Long companyId);
    java.util.Optional<Income> findByIdAndCompanyId(Long id, Long companyId);

    List<Income> findByIncomeDateBetweenAndCompanyId(LocalDateTime start, LocalDateTime end, Long companyId);

    @Query("SELECT SUM(i.amount) FROM Income i WHERE i.incomeDate BETWEEN :start AND :end AND i.company.id = :companyId")
    Double sumByDateRangeAndCompanyId(@Param("start") LocalDateTime start, @Param("end") LocalDateTime end, @Param("companyId") Long companyId);

    Long countByCompanyId(Long companyId);
}



