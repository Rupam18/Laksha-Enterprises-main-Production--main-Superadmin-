package com.application.poultrypro360.config;

import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Component;
import org.springframework.web.servlet.HandlerInterceptor;

@Component
@RequiredArgsConstructor
@Slf4j
public class ApiLogInterceptor implements HandlerInterceptor {

    private final JdbcTemplate jdbcTemplate;

    @Override
    public boolean preHandle(HttpServletRequest request, HttpServletResponse response, Object handler) {
        request.setAttribute("startTime", System.currentTimeMillis());
        return true;
    }

    @Override
    public void afterCompletion(HttpServletRequest request, HttpServletResponse response, Object handler, Exception ex) {
        try {
            long startTime = (long) request.getAttribute("startTime");
            long responseTime = System.currentTimeMillis() - startTime;
            
            String endpoint = request.getRequestURI();
            String method = request.getMethod();
            int status = response.getStatus();

            // Skip logging for the logs API itself to avoid infinite loops and clutter
            if (endpoint.contains("/api/superadmin/logs")) {
                return;
            }

            String sql = "INSERT INTO api_logs (endpoint, method, status_code, response_time) VALUES (?, ?, ?, ?)";
            jdbcTemplate.update(sql, endpoint, method, status, (int) responseTime);
            
        } catch (Exception e) {
            log.error("Failed to log API call: {}", e.getMessage());
        }
    }
}
