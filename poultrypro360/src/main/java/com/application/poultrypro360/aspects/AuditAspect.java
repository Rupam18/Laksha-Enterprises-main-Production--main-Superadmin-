package com.application.poultrypro360.aspects;

import com.application.poultrypro360.entities.AuditLog;
import com.application.poultrypro360.entities.User;
import com.application.poultrypro360.services.AuditLogService;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.aspectj.lang.JoinPoint;
import org.aspectj.lang.annotation.AfterReturning;
import org.aspectj.lang.annotation.Aspect;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Component;

@Aspect
@Component
public class AuditAspect {

    private final AuditLogService auditLogService;
    private final ObjectMapper objectMapper;

    @Autowired
    public AuditAspect(AuditLogService auditLogService, ObjectMapper objectMapper) {
        this.auditLogService = auditLogService;
        this.objectMapper = objectMapper;
    }

    // Audit CREATE operations
    @AfterReturning(pointcut = "execution(* com.application.poultrypro360.services.impl.*ServiceImpl.create*(..))", returning = "result")
    public void auditCreateOperation(JoinPoint joinPoint, Object result) {
        try {
            String entityName = extractEntityName(joinPoint.getTarget().getClass().getSimpleName());
            Long entityId = extractEntityId(result);
            String newValues = objectMapper.writeValueAsString(result);
            
            auditLogService.logAction(entityName, entityId, AuditLog.AuditAction.CREATE, 
                                    null, newValues, "Entity created");
        } catch (Exception e) {
            // Log error but don't fail the main operation
            System.err.println("Failed to create audit log for CREATE operation: " + e.getMessage());
        }
    }

    // Audit UPDATE operations
    @AfterReturning(pointcut = "execution(* com.application.poultrypro360.services.impl.*ServiceImpl.update*(..))", returning = "result")
    public void auditUpdateOperation(JoinPoint joinPoint, Object result) {
        try {
            String entityName = extractEntityName(joinPoint.getTarget().getClass().getSimpleName());
            Long entityId = extractEntityId(result);
            // If we couldn't extract an ID, skip logging to avoid DB constraint errors
            if (entityId == null) {
                return;
            }
            String newValues = objectMapper.writeValueAsString(result);

            auditLogService.logAction(entityName, entityId, AuditLog.AuditAction.UPDATE,
                    null, newValues, "Entity updated");
        } catch (Exception e) {
            System.err.println("Failed to create audit log for UPDATE operation: " + e.getMessage());
        }
    }

    // Audit DELETE operations
    @AfterReturning(pointcut = "execution(* com.application.poultrypro360.services.impl.*ServiceImpl.delete*(..))", returning = "result")
    public void auditDeleteOperation(JoinPoint joinPoint, Object result) {
        try {
            String entityName = extractEntityName(joinPoint.getTarget().getClass().getSimpleName());
            Object[] args = joinPoint.getArgs();
            Long entityId = null;
            
            // Extract entity ID from method arguments
            if (args.length > 0 && args[0] instanceof Long) {
                entityId = (Long) args[0];
            }
            
            auditLogService.logAction(entityName, entityId, AuditLog.AuditAction.DELETE, 
                                    null, null, "Entity deleted");
        } catch (Exception e) {
            System.err.println("Failed to create audit log for DELETE operation: " + e.getMessage());
        }
    }

    private String extractEntityName(String serviceClassName) {
        // Convert "PurchaseServiceImpl" to "Purchase"
        return serviceClassName.replace("ServiceImpl", "").replace("Service", "");
    }

    private Long extractEntityId(Object entity) {
        try {
            // Use reflection to get the ID field
            java.lang.reflect.Field idField = entity.getClass().getDeclaredField("id");
            idField.setAccessible(true);
            return (Long) idField.get(entity);
        } catch (Exception e) {
            return null;
        }
    }

    private Long getCurrentUserId() {
        try {
            Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
            if (authentication != null && authentication.isAuthenticated() && authentication.getPrincipal() instanceof User) {
                User user = (User) authentication.getPrincipal();
                return user.getId();
            }
        } catch (Exception e) {
            // Log error if needed
        }
        return null;
    }

    private String getCurrentUsername() {
        try {
            Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
            if (authentication != null && authentication.isAuthenticated()) {
                return authentication.getName();
            }
        } catch (Exception e) {
            // Log error if needed
        }
        return "SYSTEM";
    }
}
