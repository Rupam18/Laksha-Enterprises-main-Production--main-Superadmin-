package com.application.poultrypro360.controllers;

import com.application.poultrypro360.dto.AuditLogDTO;
import com.application.poultrypro360.entities.AuditLog;
import com.application.poultrypro360.responses.ApiResponse;
import com.application.poultrypro360.services.AuditLogService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/audit")
public class AuditLogController {

    private final AuditLogService auditLogService;

    @Autowired
    public AuditLogController(AuditLogService auditLogService) {
        this.auditLogService = auditLogService;
    }

    // Get audit logs by entity
    @GetMapping("/entity/{entityName}/{entityId}")
    public ResponseEntity<ApiResponse<List<AuditLogDTO>>> getAuditLogsByEntity(
            @PathVariable String entityName,
            @PathVariable Long entityId) {
        
        List<AuditLogDTO> auditLogs = auditLogService.getAuditLogsByEntity(entityName, entityId);
        ApiResponse<List<AuditLogDTO>> response = ApiResponse.<List<AuditLogDTO>>builder()
                .responseCode(HttpStatus.OK.value())
                .responseMessage("Audit logs retrieved successfully")
                .responseData(auditLogs)
                .timestamp(LocalDateTime.now())
                .build();
        return ResponseEntity.ok(response);
    }

    // Get audit logs by user
    @GetMapping("/user/{userId}")
    public ResponseEntity<ApiResponse<List<AuditLogDTO>>> getAuditLogsByUser(@PathVariable Long userId) {
        List<AuditLogDTO> auditLogs = auditLogService.getAuditLogsByUser(userId);
        ApiResponse<List<AuditLogDTO>> response = ApiResponse.<List<AuditLogDTO>>builder()
                .responseCode(HttpStatus.OK.value())
                .responseMessage("User audit logs retrieved successfully")
                .responseData(auditLogs)
                .timestamp(LocalDateTime.now())
                .build();
        return ResponseEntity.ok(response);
    }

    // Get audit logs by action
    @GetMapping("/action/{action}")
    public ResponseEntity<ApiResponse<List<AuditLogDTO>>> getAuditLogsByAction(@PathVariable AuditLog.AuditAction action) {
        List<AuditLogDTO> auditLogs = auditLogService.getAuditLogsByAction(action);
        ApiResponse<List<AuditLogDTO>> response = ApiResponse.<List<AuditLogDTO>>builder()
                .responseCode(HttpStatus.OK.value())
                .responseMessage("Audit logs by action retrieved successfully")
                .responseData(auditLogs)
                .timestamp(LocalDateTime.now())
                .build();
        return ResponseEntity.ok(response);
    }

    // Get audit logs by date range
    @GetMapping("/date-range")
    public ResponseEntity<ApiResponse<List<AuditLogDTO>>> getAuditLogsByDateRange(
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime startDate,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime endDate) {
        
        List<AuditLogDTO> auditLogs = auditLogService.getAuditLogsByDateRange(startDate, endDate);
        ApiResponse<List<AuditLogDTO>> response = ApiResponse.<List<AuditLogDTO>>builder()
                .responseCode(HttpStatus.OK.value())
                .responseMessage("Audit logs by date range retrieved successfully")
                .responseData(auditLogs)
                .timestamp(LocalDateTime.now())
                .build();
        return ResponseEntity.ok(response);
    }

    // Get audit logs with filters and pagination
    @GetMapping("/search")
    public ResponseEntity<ApiResponse<Page<AuditLogDTO>>> getAuditLogsWithFilters(
            @RequestParam(required = false) String entityName,
            @RequestParam(required = false) Long entityId,
            @RequestParam(required = false) AuditLog.AuditAction action,
            @RequestParam(required = false) Long userId,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime startDate,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime endDate,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {
        
        Pageable pageable = PageRequest.of(page, size);
        Page<AuditLogDTO> auditLogs = auditLogService.getAuditLogsWithFilters(
                entityName, entityId, action, userId, startDate, endDate, pageable);
        
        ApiResponse<Page<AuditLogDTO>> response = ApiResponse.<Page<AuditLogDTO>>builder()
                .responseCode(HttpStatus.OK.value())
                .responseMessage("Filtered audit logs retrieved successfully")
                .responseData(auditLogs)
                .timestamp(LocalDateTime.now())
                .build();
        return ResponseEntity.ok(response);
    }

    // Get audit statistics by action
    @GetMapping("/stats/actions")
    public ResponseEntity<ApiResponse<Map<String, Long>>> getAuditStatsByAction() {
        Map<String, Long> stats = auditLogService.getAuditStatsByAction();
        ApiResponse<Map<String, Long>> response = ApiResponse.<Map<String, Long>>builder()
                .responseCode(HttpStatus.OK.value())
                .responseMessage("Audit statistics by action retrieved successfully")
                .responseData(stats)
                .timestamp(LocalDateTime.now())
                .build();
        return ResponseEntity.ok(response);
    }

    // Get audit statistics by entity
    @GetMapping("/stats/entities")
    public ResponseEntity<ApiResponse<Map<String, Long>>> getAuditStatsByEntity() {
        Map<String, Long> stats = auditLogService.getAuditStatsByEntity();
        ApiResponse<Map<String, Long>> response = ApiResponse.<Map<String, Long>>builder()
                .responseCode(HttpStatus.OK.value())
                .responseMessage("Audit statistics by entity retrieved successfully")
                .responseData(stats)
                .timestamp(LocalDateTime.now())
                .build();
        return ResponseEntity.ok(response);
    }

    // Get daily audit statistics
    @GetMapping("/stats/daily")
    public ResponseEntity<ApiResponse<Map<String, Long>>> getDailyAuditStats(
            @RequestParam(defaultValue = "30") int days) {
        
        Map<String, Long> stats = auditLogService.getDailyAuditStats(days);
        ApiResponse<Map<String, Long>> response = ApiResponse.<Map<String, Long>>builder()
                .responseCode(HttpStatus.OK.value())
                .responseMessage("Daily audit statistics retrieved successfully")
                .responseData(stats)
                .timestamp(LocalDateTime.now())
                .build();
        return ResponseEntity.ok(response);
    }

    // Get recent activities
    @GetMapping("/recent")
    public ResponseEntity<ApiResponse<List<AuditLogDTO>>> getRecentActivities(
            @RequestParam(defaultValue = "50") int limit) {
        
        List<AuditLogDTO> recentActivities = auditLogService.getRecentActivities(limit);
        ApiResponse<List<AuditLogDTO>> response = ApiResponse.<List<AuditLogDTO>>builder()
                .responseCode(HttpStatus.OK.value())
                .responseMessage("Recent activities retrieved successfully")
                .responseData(recentActivities)
                .timestamp(LocalDateTime.now())
                .build();
        return ResponseEntity.ok(response);
    }

    // Get user activity count
    @GetMapping("/user/{userId}/activity-count")
    public ResponseEntity<ApiResponse<Long>> getUserActivityCount(
            @PathVariable Long userId,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime startDate,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime endDate) {
        
        Long activityCount = auditLogService.getUserActivityCount(userId, startDate, endDate);
        ApiResponse<Long> response = ApiResponse.<Long>builder()
                .responseCode(HttpStatus.OK.value())
                .responseMessage("User activity count retrieved successfully")
                .responseData(activityCount)
                .timestamp(LocalDateTime.now())
                .build();
        return ResponseEntity.ok(response);
    }
}
