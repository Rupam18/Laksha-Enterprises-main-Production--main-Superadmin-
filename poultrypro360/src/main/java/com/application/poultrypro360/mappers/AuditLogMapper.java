package com.application.poultrypro360.mappers;

import com.application.poultrypro360.dto.AuditLogDTO;
import com.application.poultrypro360.entities.AuditLog;
import org.mapstruct.Mapper;

@Mapper(componentModel = "spring")
public interface AuditLogMapper {

    AuditLogDTO auditLogToAuditLogDTO(AuditLog auditLog);
    
    AuditLog auditLogDTOToAuditLog(AuditLogDTO auditLogDTO);
}
