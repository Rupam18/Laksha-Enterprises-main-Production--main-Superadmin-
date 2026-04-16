package com.application.poultrypro360.utils;

import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

public class QueryOptimizationUtils {

    // Default page size for optimal performance
    public static final int DEFAULT_PAGE_SIZE = 20;
    public static final int MAX_PAGE_SIZE = 100;

    /**
     * Create optimized pageable with proper sorting
     */
    public static Pageable createOptimizedPageable(int page, int size, String sortBy, String sortDirection) {
        // Limit page size to prevent performance issues
        size = Math.min(size, MAX_PAGE_SIZE);
        
        Sort.Direction direction = "desc".equalsIgnoreCase(sortDirection) ? 
            Sort.Direction.DESC : Sort.Direction.ASC;
        
        Sort sort = Sort.by(direction, sortBy != null ? sortBy : "id");
        return PageRequest.of(page, size, sort);
    }

    /**
     * Optimize date range queries by adding time boundaries
     */
    public static LocalDateTime optimizeStartDate(LocalDateTime startDate) {
        if (startDate == null) {
            // Default to last 3 months for performance
            return LocalDateTime.now().minusMonths(3);
        }
        return startDate.withHour(0).withMinute(0).withSecond(0).withNano(0);
    }

    public static LocalDateTime optimizeEndDate(LocalDateTime endDate) {
        if (endDate == null) {
            return LocalDateTime.now();
        }
        return endDate.withHour(23).withMinute(59).withSecond(59).withNano(999999999);
    }

    /**
     * Create query hints for better performance
     */
    public static List<String> getQueryHints() {
        List<String> hints = new ArrayList<>();
        hints.add("USE_INDEX");
        hints.add("FORCE_INDEX");
        return hints;
    }

    /**
     * Validate search parameters to prevent inefficient queries
     */
    public static void validateSearchParameters(String searchTerm) {
        if (searchTerm != null && searchTerm.length() < 2) {
            throw new IllegalArgumentException("Search term must be at least 2 characters long");
        }
    }

    /**
     * Optimize string search for database performance
     */
    public static String optimizeSearchTerm(String searchTerm) {
        if (searchTerm == null || searchTerm.trim().isEmpty()) {
            return null;
        }
        
        // Remove special characters that might cause issues
        String optimized = searchTerm.trim().replaceAll("[^a-zA-Z0-9\\s]", "");
        
        // Add wildcard for LIKE queries
        return "%" + optimized + "%";
    }

    /**
     * Check if query should use index hint
     */
    public static boolean shouldUseIndexHint(int expectedResultSize) {
        return expectedResultSize > 1000;
    }

    /**
     * Get recommended batch size for bulk operations
     */
    public static int getOptimalBatchSize() {
        return 500; // Optimal for most database operations
    }
}
