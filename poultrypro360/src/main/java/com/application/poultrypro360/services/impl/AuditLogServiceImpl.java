package com.application.poultrypro360.services.impl;

import com.application.poultrypro360.dto.AuditLogDTO;
import com.application.poultrypro360.entities.AuditLog;
import com.application.poultrypro360.mappers.AuditLogMapper;
import com.application.poultrypro360.repositories.AuditLogRepository;
import com.application.poultrypro360.services.AuditLogService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.web.context.request.RequestContextHolder;
import org.springframework.web.context.request.ServletRequestAttributes;

import com.application.poultrypro360.entities.User;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import jakarta.servlet.http.HttpServletRequest;
import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Service
public class AuditLogServiceImpl implements AuditLogService {

    private final AuditLogRepository auditLogRepository;
    private final AuditLogMapper auditLogMapper;

    @Autowired
    public AuditLogServiceImpl(AuditLogRepository auditLogRepository, AuditLogMapper auditLogMapper) {
        this.auditLogRepository = auditLogRepository;
        this.auditLogMapper = auditLogMapper;
    }

    private User getCurrentUser() {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        if (authentication == null || !(authentication.getPrincipal() instanceof User)) {
            return null;
        }
        return (User) authentication.getPrincipal();
    }

    @Override
    public void logAction(String entityName, Long entityId, AuditLog.AuditAction action, 
                         String oldValues, String newValues, String description) {
        logAction(entityName, entityId, action, null, null, oldValues, newValues, description);
    }

    @Override
    public void logAction(String entityName, Long entityId, AuditLog.AuditAction action, 
                         Long userId, String username, String oldValues, String newValues, String description) {
        
        AuditLog auditLog = AuditLog.builder()
                .entityName(entityName)
                .entityId(entityId)
                .action(action)
                .userId(userId)
                .username(username)
                .timestamp(LocalDateTime.now())
                .oldValues(oldValues)
                .newValues(newValues)
                .description(description)
                .build();
        
        User currentUser = getCurrentUser();
        if (currentUser != null) {
            auditLog.setCompany(currentUser.getCompany());
            if (auditLog.getUserId() == null) {
                auditLog.setUserId(currentUser.getId());
                auditLog.setUsername(currentUser.getUsername());
            }
        }

        // Capture request information if available
        try {
            ServletRequestAttributes attributes = (ServletRequestAttributes) RequestContextHolder.getRequestAttributes();
            if (attributes != null) {
                HttpServletRequest request = attributes.getRequest();
                auditLog.setIpAddress(getClientIpAddress(request));
                auditLog.setUserAgent(request.getHeader("User-Agent"));
                auditLog.setSessionId(request.getSession().getId());
            }
        } catch (Exception e) {
            // Ignore if request context is not available (e.g., in background tasks)
        }

        auditLogRepository.save(auditLog);
    }

    @Override
    public List<AuditLogDTO> getAuditLogsByEntity(String entityName, Long entityId) {
        Long companyId = getCurrentUser().getCompany().getId();
        List<AuditLog> auditLogs = auditLogRepository.findByEntityNameAndEntityIdAndCompanyIdOrderByTimestampDesc(entityName, entityId, companyId);
        return auditLogs.stream()
                .map(auditLogMapper::auditLogToAuditLogDTO)
                .collect(Collectors.toList());
    }

    @Override
    public List<AuditLogDTO> getAuditLogsByUser(Long userId) {
        Long companyId = getCurrentUser().getCompany().getId();
        List<AuditLog> auditLogs = auditLogRepository.findByUserIdAndCompanyIdOrderByTimestampDesc(userId, companyId);
        return auditLogs.stream()
                .map(auditLogMapper::auditLogToAuditLogDTO)
                .collect(Collectors.toList());
    }

    @Override
    public List<AuditLogDTO> getAuditLogsByAction(AuditLog.AuditAction action) {
        Long companyId = getCurrentUser().getCompany().getId();
        List<AuditLog> auditLogs = auditLogRepository.findByActionAndCompanyIdOrderByTimestampDesc(action, companyId);
        return auditLogs.stream()
                .map(auditLogMapper::auditLogToAuditLogDTO)
                .collect(Collectors.toList());
    }

    @Override
    public List<AuditLogDTO> getAuditLogsByDateRange(LocalDateTime startDate, LocalDateTime endDate) {
        Long companyId = getCurrentUser().getCompany().getId();
        List<AuditLog> auditLogs = auditLogRepository.findByDateRangeAndCompanyId(startDate, endDate, companyId);
        return auditLogs.stream()
                .map(auditLogMapper::auditLogToAuditLogDTO)
                .collect(Collectors.toList());
    }

    @Override
    public Page<AuditLogDTO> getAuditLogsWithFilters(String entityName, Long entityId, 
                                                    AuditLog.AuditAction action, Long userId,
                                                    LocalDateTime startDate, LocalDateTime endDate, 
                                                    Pageable pageable) {
        Long companyId = getCurrentUser().getCompany().getId();
        Page<AuditLog> auditLogs = auditLogRepository.findAuditLogsWithFilters(
                entityName, entityId, action, userId, startDate, endDate, companyId, pageable);
        return auditLogs.map(auditLogMapper::auditLogToAuditLogDTO);
    }

    @Override
    public Map<String, Long> getAuditStatsByAction() {
        Long companyId = getCurrentUser().getCompany().getId();
        List<Object[]> results = auditLogRepository.getAuditStatsByActionAndCompanyId(companyId);
        Map<String, Long> stats = new HashMap<>();
        for (Object[] result : results) {
            AuditLog.AuditAction action = (AuditLog.AuditAction) result[0];
            Long count = ((Number) result[1]).longValue();
            stats.put(action.name(), count);
        }
        return stats;
    }

    @Override
    public Map<String, Long> getAuditStatsByEntity() {
        Long companyId = getCurrentUser().getCompany().getId();
        List<Object[]> results = auditLogRepository.getAuditStatsByEntityAndCompanyId(companyId);
        Map<String, Long> stats = new HashMap<>();
        for (Object[] result : results) {
            String entityName = (String) result[0];
            Long count = ((Number) result[1]).longValue();
            stats.put(entityName, count);
        }
        return stats;
    }

    @Override
    public Map<String, Long> getDailyAuditStats(int days) {
        Long companyId = getCurrentUser().getCompany().getId();
        LocalDateTime startDate = LocalDateTime.now().minusDays(days);
        List<Object[]> results = auditLogRepository.getDailyAuditStatsAndCompanyId(companyId, startDate);
        Map<String, Long> stats = new HashMap<>();
        for (Object[] result : results) {
            String date = result[0].toString();
            Long count = ((Number) result[1]).longValue();
            stats.put(date, count);
        }
        return stats;
    }

    @Override
    public List<AuditLogDTO> getRecentActivities(int limit) {
        Long companyId = getCurrentUser().getCompany().getId();
        Pageable pageable = PageRequest.of(0, limit);
        List<AuditLog> auditLogs = auditLogRepository.findRecentActivitiesByCompanyId(companyId, pageable);
        return auditLogs.stream()
                .map(auditLogMapper::auditLogToAuditLogDTO)
                .collect(Collectors.toList());
    }

    @Override
    public Long getUserActivityCount(Long userId, LocalDateTime startDate, LocalDateTime endDate) {
        Long companyId = getCurrentUser().getCompany().getId();
        return auditLogRepository.countUserActivities(userId, startDate, endDate, companyId);
    }

    @Override
    public void cleanupOldAuditLogs(int daysToKeep) {
        LocalDateTime cutoffDate = LocalDateTime.now().minusDays(daysToKeep);
        // This would require a custom delete query - for now, we'll leave it as a placeholder
        // auditLogRepository.deleteByTimestampBefore(cutoffDate);
    }

    private String getClientIpAddress(HttpServletRequest request) {
        String xForwardedFor = request.getHeader("X-Forwarded-For");
        if (xForwardedFor != null && !xForwardedFor.isEmpty()) {
            return xForwardedFor.split(",")[0].trim();
        }
        
        String xRealIp = request.getHeader("X-Real-IP");
        if (xRealIp != null && !xRealIp.isEmpty()) {
            return xRealIp;
        }
        
        return request.getRemoteAddr();
    }
}
