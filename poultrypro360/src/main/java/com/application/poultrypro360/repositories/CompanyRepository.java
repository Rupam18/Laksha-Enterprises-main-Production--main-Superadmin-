package com.application.poultrypro360.repositories;

import com.application.poultrypro360.entities.Company;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;
import java.util.Map;

@Repository
public interface CompanyRepository extends JpaRepository<Company, Long> {
    @org.springframework.data.jpa.repository.Query("SELECT COUNT(c) FROM Company c WHERE c.lastActiveAt >= :since")
    long countActiveCompaniesSince(java.time.LocalDateTime since);

    @org.springframework.data.jpa.repository.Query("SELECT new map(CAST(FUNCTION('date_trunc', 'week', c.createdAt) AS string) as week, COUNT(c) as count) FROM Company c WHERE c.createdAt >= :since GROUP BY FUNCTION('date_trunc', 'week', c.createdAt) ORDER BY FUNCTION('date_trunc', 'week', c.createdAt)")
    List<Map<String, Object>> calculateWeeklyGrowth(java.time.LocalDateTime since);

    boolean existsByEmail(String email);
}
