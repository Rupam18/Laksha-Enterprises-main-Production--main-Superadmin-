package com.application.poultrypro360.repositories;

import com.application.poultrypro360.entities.AuditLog;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;

@Repository
public interface AuditLogRepository extends JpaRepository<AuditLog, Long> {
    java.util.List<AuditLog> findByCompanyId(Long companyId);
    java.util.Optional<AuditLog> findByIdAndCompanyId(Long id, Long companyId);

    // Find audit logs by entity and company
    List<AuditLog> findByEntityNameAndEntityIdAndCompanyIdOrderByTimestampDesc(String entityName, Long entityId, Long companyId);
    
    // Find audit logs by user and company
    List<AuditLog> findByUserIdAndCompanyIdOrderByTimestampDesc(Long userId, Long companyId);
    
    // Find audit logs by action and company
    List<AuditLog> findByActionAndCompanyIdOrderByTimestampDesc(AuditLog.AuditAction action, Long companyId);
    
    // Find audit logs by date range and company
    @Query("SELECT a FROM AuditLog a WHERE a.timestamp BETWEEN :startDate AND :endDate AND a.company.id = :companyId ORDER BY a.timestamp DESC")
    List<AuditLog> findByDateRangeAndCompanyId(@Param("startDate") LocalDateTime startDate, 
                                              @Param("endDate") LocalDateTime endDate,
                                              @Param("companyId") Long companyId);
    
    // Find audit logs with pagination and filtering and company scoping
    @Query("SELECT a FROM AuditLog a WHERE " +
           "a.company.id = :companyId AND " +
           "(:entityName IS NULL OR a.entityName = :entityName) AND " +
           "(:entityId IS NULL OR a.entityId = :entityId) AND " +
           "(:action IS NULL OR a.action = :action) AND " +
           "(:userId IS NULL OR a.userId = :userId) AND " +
           "(:startDate IS NULL OR a.timestamp >= :startDate) AND " +
           "(:endDate IS NULL OR a.timestamp <= :endDate) " +
           "ORDER BY a.timestamp DESC")
    Page<AuditLog> findAuditLogsWithFilters(@Param("entityName") String entityName,
                                           @Param("entityId") Long entityId,
                                           @Param("action") AuditLog.AuditAction action,
                                           @Param("userId") Long userId,
                                           @Param("startDate") LocalDateTime startDate,
                                           @Param("endDate") LocalDateTime endDate,
                                           @Param("companyId") Long companyId,
                                           Pageable pageable);
    
    // Get audit statistics with company scoping
    @Query("SELECT a.action, COUNT(a) FROM AuditLog a WHERE a.company.id = :companyId GROUP BY a.action")
    List<Object[]> getAuditStatsByActionAndCompanyId(@Param("companyId") Long companyId);
    
    @Query("SELECT a.entityName, COUNT(a) FROM AuditLog a WHERE a.company.id = :companyId GROUP BY a.entityName ORDER BY COUNT(a) DESC")
    List<Object[]> getAuditStatsByEntityAndCompanyId(@Param("companyId") Long companyId);
    
    @Query("SELECT DATE(a.timestamp), COUNT(a) FROM AuditLog a " +
           "WHERE a.company.id = :companyId AND a.timestamp >= :startDate " +
           "GROUP BY DATE(a.timestamp) " +
           "ORDER BY DATE(a.timestamp) DESC")
    List<Object[]> getDailyAuditStatsAndCompanyId(@Param("companyId") Long companyId, @Param("startDate") LocalDateTime startDate);
    
    // Find recent activities with company scoping
    @Query("SELECT a FROM AuditLog a WHERE a.company.id = :companyId ORDER BY a.timestamp DESC")
    List<AuditLog> findRecentActivitiesByCompanyId(@Param("companyId") Long companyId, Pageable pageable);
    
    @Query("SELECT COUNT(a) FROM AuditLog a WHERE a.userId = :userId AND a.company.id = :companyId AND a.timestamp BETWEEN :startDate AND :endDate")
    Long countUserActivities(@Param("userId") Long userId, 
                            @Param("startDate") LocalDateTime startDate, 
                            @Param("endDate") LocalDateTime endDate,
                            @Param("companyId") Long companyId);

    // Global Statistics for Super Admin
    @Query("SELECT CAST(a.timestamp AS date), COUNT(DISTINCT a.userId) FROM AuditLog a " +
           "WHERE a.action = 'LOGIN' AND a.timestamp >= :since " +
           "GROUP BY CAST(a.timestamp AS date) " +
           "ORDER BY CAST(a.timestamp AS date) ASC")
    List<Object[]> getGlobalDailyActiveUsers(@Param("since") LocalDateTime since);

    @Query("SELECT a.entityName, COUNT(a) FROM AuditLog a " +
           "WHERE a.timestamp >= :since " +
           "GROUP BY a.entityName " +
           "ORDER BY COUNT(a) DESC")
    List<Object[]> getGlobalFeatureUsage(@Param("since") LocalDateTime since);

    @Query("SELECT c.isActive, COUNT(c) FROM Company c GROUP BY c.isActive")
    List<Object[]> getCompanyStatusDistribution();
}
