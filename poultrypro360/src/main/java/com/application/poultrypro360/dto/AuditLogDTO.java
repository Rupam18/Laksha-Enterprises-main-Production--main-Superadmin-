package com.application.poultrypro360.dto;

import com.application.poultrypro360.entities.AuditLog;
import lombok.*;

import java.time.LocalDateTime;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class AuditLogDTO {

    private Long id;
    private String entityName;
    private Long entityId;
    private AuditLog.AuditAction action;
    private Long userId;
    private String username;
    private LocalDateTime timestamp;
    private String oldValues;
    private String newValues;
    private String changedFields;
    private String ipAddress;
    private String userAgent;
    private String sessionId;
    private String description;
}
