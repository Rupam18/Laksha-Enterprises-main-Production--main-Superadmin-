package com.application.poultrypro360.controllers;

import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/superadmin/profile")
@PreAuthorize("hasRole('SUPER_ADMIN')")
public class ProfileController {

    private final JdbcTemplate jdbcTemplate;

    public ProfileController(JdbcTemplate jdbcTemplate) {
        this.jdbcTemplate = jdbcTemplate;
    }

    @GetMapping
    public ResponseEntity<?> getProfile() {
        try {
            return ResponseEntity.ok(jdbcTemplate.queryForMap("""
                SELECT full_name as "fullName", email, phone, role, last_login as "lastLogin", created_at as "createdAt"
                FROM users
                WHERE role = 'SUPER_ADMIN'
                LIMIT 1
            """));
        } catch (Exception e) {
            e.printStackTrace();
            throw e;
        }
    }

    @PutMapping
    public void updateProfile(@RequestBody Map<String, Object> body) {
        jdbcTemplate.update("""
            UPDATE users
            SET full_name = ?, phone = ?
            WHERE role = 'SUPER_ADMIN'
        """, body.get("fullName"), body.get("phone"));
    }

    @PutMapping("/password")
    public void changePassword(@RequestBody Map<String, String> body) {
        // In a real production app, we should verify the currentPassword first.
        // For simplicity as per prompt, we hash the new password.
        String hashed = new BCryptPasswordEncoder().encode(body.get("newPassword"));

        jdbcTemplate.update("""
            UPDATE users
            SET password = ?
            WHERE role = 'SUPER_ADMIN'
        """, hashed);
    }

    @GetMapping("/activity-summary")
    public ResponseEntity<?> getActivitySummary() {
        try {
            return ResponseEntity.ok(jdbcTemplate.queryForMap("""
                SELECT 
                    COUNT(*) as "totalLogins",
                    MAX(created_at) as "lastActive",
                    (SELECT COUNT(*) FROM activity_logs) as "actionsPerformed"
                FROM activity_logs
                WHERE action = 'LOGIN'
            """));
        } catch (Exception e) {
            e.printStackTrace();
            throw e;
        }
    }
}