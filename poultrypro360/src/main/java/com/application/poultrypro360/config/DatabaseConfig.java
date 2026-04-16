package com.application.poultrypro360.config;

import org.springframework.context.annotation.Configuration;
import org.springframework.data.jpa.repository.config.EnableJpaRepositories;
import org.springframework.transaction.annotation.EnableTransactionManagement;

import jakarta.annotation.PostConstruct;
import javax.sql.DataSource;
import org.springframework.beans.factory.annotation.Autowired;
import java.sql.Connection;
import java.sql.Statement;

@Configuration
@EnableJpaRepositories(basePackages = "com.application.poultrypro360.repositories")
@EnableTransactionManagement
public class DatabaseConfig {

    @Autowired
    private DataSource dataSource;

    @PostConstruct
    public void optimizeDatabase() {
        try (Connection connection = dataSource.getConnection();
             Statement statement = connection.createStatement()) {
            
            // MySQL specific optimizations
            statement.execute("SET SESSION query_cache_type = ON");
            statement.execute("SET SESSION query_cache_size = 67108864"); // 64MB
            
            // Enable slow query log for monitoring
            // statement.execute("SET GLOBAL slow_query_log = 'ON'");
            // statement.execute("SET GLOBAL long_query_time = 2");
            
        } catch (Exception e) {
            // Log the error but don't fail application startup
            System.err.println("Failed to apply database optimizations: " + e.getMessage());
        }
    }
}
