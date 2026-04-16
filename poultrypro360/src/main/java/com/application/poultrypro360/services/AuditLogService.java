package com.application.poultrypro360.services;

import com.application.poultrypro360.dto.AuditLogDTO;
import com.application.poultrypro360.entities.AuditLog;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

public interface AuditLogService {

    // Create audit log
    void logAction(String entityName, Long entityId, AuditLog.AuditAction action, 
                   String oldValues, String newValues, String description);
    
    void logAction(String entityName, Long entityId, AuditLog.AuditAction action, 
                   Long userId, String username, String oldValues, String newValues, String description);
    
    // Retrieve audit logs
    List<AuditLogDTO> getAuditLogsByEntity(String entityName, Long entityId);
    List<AuditLogDTO> getAuditLogsByUser(Long userId);
    List<AuditLogDTO> getAuditLogsByAction(AuditLog.AuditAction action);
    List<AuditLogDTO> getAuditLogsByDateRange(LocalDateTime startDate, LocalDateTime endDate);
    
    // Paginated and filtered audit logs
    Page<AuditLogDTO> getAuditLogsWithFilters(String entityName, Long entityId, 
                                             AuditLog.AuditAction action, Long userId,
                                             LocalDateTime startDate, LocalDateTime endDate, 
                                             Pageable pageable);
    
    // Audit statistics
    Map<String, Long> getAuditStatsByAction();
    Map<String, Long> getAuditStatsByEntity();
    Map<String, Long> getDailyAuditStats(int days);
    
    // Recent activities
    List<AuditLogDTO> getRecentActivities(int limit);
    
    // User activity tracking
    Long getUserActivityCount(Long userId, LocalDateTime startDate, LocalDateTime endDate);
    
    // Cleanup old audit logs
    void cleanupOldAuditLogs(int daysToKeep);
}
