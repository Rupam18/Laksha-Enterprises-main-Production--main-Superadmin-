package com.application.poultrypro360.controllers;

import lombok.RequiredArgsConstructor;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/superadmin/logs")
@RequiredArgsConstructor
@PreAuthorize("hasRole('SUPER_ADMIN')")
public class LogsController {

    private final JdbcTemplate jdbcTemplate;

    @GetMapping("/activity")
    public List<Map<String, Object>> getActivityLogs() {
        String sql = """
            SELECT 
                u.full_name,
                a.action,
                a.entity,
                a.status,
                a.ip_address,
                a.created_at
            FROM activity_logs a
            LEFT JOIN users u ON a.user_id = u.id
            ORDER BY a.created_at DESC
            LIMIT 100
        """;
        return jdbcTemplate.queryForList(sql);
    }

    @GetMapping("/audit")
    public List<Map<String, Object>> getAuditLogs() {
        String sql = """
            SELECT username, action, entity_name, old_values, new_values, timestamp
            FROM audit_logs
            ORDER BY timestamp DESC
            LIMIT 100
        """;
        return jdbcTemplate.queryForList(sql);
    }

    @GetMapping("/api")
    public List<Map<String, Object>> getApiLogs() {
        String sql = """
            SELECT endpoint, method, status_code, response_time, created_at
            FROM api_logs
            ORDER BY created_at DESC
            LIMIT 100
        """;
        return jdbcTemplate.queryForList(sql);
    }
}
