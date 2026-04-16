package com.application.poultrypro360.controllers;

import lombok.RequiredArgsConstructor;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/superadmin/settings")
@RequiredArgsConstructor
@PreAuthorize("hasRole('SUPER_ADMIN')")
public class PlatformSettingsController {

    private final JdbcTemplate jdbcTemplate;

    @GetMapping("/general")
    public Map<String, Object> getSettings() {
        return jdbcTemplate.queryForMap("""
            SELECT 
                platform_name as "platformName",
                support_email as "supportEmail",
                support_phone as "supportPhone",
                logo_url as "logoUrl",
                primary_color as "primaryColor",
                currency,
                tax_percentage as "taxPercentage",
                password_min_length as "passwordMinLength",
                session_timeout as "sessionTimeout",
                enable_analytics as "enableAnalytics",
                enable_subscriptions as "enableSubscriptions",
                enable_logs as "enableLogs",
                enable_multi_tenant as "enableMultiTenant"
            FROM platform_settings 
            LIMIT 1
        """);
    }

    @PutMapping("/general")
    public void updateSettings(@RequestBody Map<String, Object> body) {
        jdbcTemplate.update("""
            UPDATE platform_settings SET
                platform_name = ?,
                support_email = ?,
                support_phone = ?,
                logo_url = ?,
                primary_color = ?,
                currency = ?,
                tax_percentage = ?,
                password_min_length = ?,
                session_timeout = ?,
                enable_analytics = ?,
                enable_subscriptions = ?,
                enable_logs = ?,
                enable_multi_tenant = ?
        """,
        body.get("platformName"),
        body.get("supportEmail"),
        body.get("supportPhone"),
        body.get("logoUrl"),
        body.get("primaryColor"),
        body.get("currency"),
        body.get("taxPercentage"),
        body.get("passwordMinLength"),
        body.get("sessionTimeout"),
        body.get("enableAnalytics"),
        body.get("enableSubscriptions"),
        body.get("enableLogs"),
        body.get("enableMultiTenant"));
    }
}
