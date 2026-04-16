package com.application.poultrypro360.config;

import com.application.poultrypro360.services.impl.CustomUserDetailsService;
import lombok.RequiredArgsConstructor;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.CorsConfigurationSource;
import org.springframework.web.cors.UrlBasedCorsConfigurationSource;
import java.util.List;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.AuthenticationProvider;
import org.springframework.security.authentication.dao.DaoAuthenticationProvider;
import org.springframework.security.config.annotation.authentication.configuration.AuthenticationConfiguration;
import org.springframework.security.config.annotation.method.configuration.EnableMethodSecurity;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;

@Configuration
@EnableWebSecurity
@EnableMethodSecurity(prePostEnabled = true)
@RequiredArgsConstructor
public class SecurityConfig {

    private final CustomUserDetailsService userDetailsService;
    private final JwtAuthenticationEntryPoint jwtAuthenticationEntryPoint;
    private final JwtAuthenticationFilter jwtAuthenticationFilter;

    @Bean
    public PasswordEncoder passwordEncoder() {
        return new BCryptPasswordEncoder();
    }

    @Bean
    public AuthenticationProvider authenticationProvider() {
        DaoAuthenticationProvider authProvider = new DaoAuthenticationProvider();
        authProvider.setUserDetailsService(userDetailsService);
        authProvider.setPasswordEncoder(passwordEncoder());
        return authProvider;
    }

    @Bean
    public AuthenticationManager authenticationManager(AuthenticationConfiguration config) throws Exception {
        return config.getAuthenticationManager();
    }

    @Bean
    public SecurityFilterChain securityFilterChain(HttpSecurity http) throws Exception {
        http
                .csrf(csrf -> csrf.disable())
                .cors(cors -> cors.configurationSource(corsConfigurationSource()))
                .sessionManagement(session -> session.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
                .authorizeHttpRequests(authorize -> authorize
                        // 1. Explicitly permit authentication and public endpoints
                        .requestMatchers("/api/auth/**").permitAll()
                        .requestMatchers(org.springframework.http.HttpMethod.OPTIONS, "/**").permitAll()
                        .requestMatchers("/swagger-ui/**", "/v3/api-docs/**").permitAll()
                        
                        // 0. ── SUPER ADMIN ONLY ─────────────────────────────────────
                        .requestMatchers("/api/superadmin/**").hasRole("SUPER_ADMIN")

                        // 1. ── ADMIN ONLY ──────────────────────────────────────────
                        .requestMatchers("/api/users/**").hasRole("ADMIN")
                        .requestMatchers("/api/audit-logs/**").hasRole("ADMIN")

                        // 3. Bank accounts: DELETE → ADMIN only, others → ADMIN + ACCOUNTANT
                        .requestMatchers(org.springframework.http.HttpMethod.DELETE, "/api/bank-accounts/**").hasRole("ADMIN")
                        .requestMatchers("/api/bank-accounts/**").hasAnyRole("ADMIN", "ACCOUNTANT")

                        // 4. ── PAYMENT APIs → ADMIN + ACCOUNTANT only ───────────────
                        .requestMatchers("/api/purchase-payments/**", "/api/sale-payments/**", 
                                       "/api/vendor-payments/**", "/api/customer-payments/**", 
                                       "/api/retail-sale-payments/**").hasAnyRole("ADMIN", "ACCOUNTANT")

                        // 5. ── FINANCIAL MODULES → ADMIN + ACCOUNTANT ───────────────
                        .requestMatchers("/api/expenses/**", "/api/reports/**", 
                                       "/api/profit-analysis/**", "/api/income-categories/**", 
                                       "/api/expense-categories/**").hasAnyRole("ADMIN", "ACCOUNTANT")

                        // 6. ── OPERATIONAL MODULES: Shared access for all roles ─────
                        .requestMatchers("/api/purchases/**", "/api/sales/**", "/api/retail-sales/**",
                                       "/api/vendors/**", "/api/customers/**", "/api/vehicles/**",
                                       "/api/mortality-tracking/**").hasAnyRole("ADMIN", "ACCOUNTANT", "STAFF")

                        // 7. ── SHARED ALL-ROLE RESOURCES ────────────────────────────
                        .requestMatchers("/api/file-attachments/**", "/api/profile/**")
                        .hasAnyRole("ADMIN", "ACCOUNTANT", "STAFF")

                        .anyRequest().authenticated()
                )
                .authenticationProvider(authenticationProvider())
                .addFilterBefore(jwtAuthenticationFilter, UsernamePasswordAuthenticationFilter.class)
                .exceptionHandling(exception -> exception.authenticationEntryPoint(jwtAuthenticationEntryPoint));

        return http.build();
    }

    @Bean
    public CorsConfigurationSource corsConfigurationSource() {
        CorsConfiguration configuration = new CorsConfiguration();
        configuration.setAllowedOrigins(List.of("http://localhost:3000", "http://localhost:3001", "http://localhost:3002"));
        configuration.setAllowedMethods(List.of("GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"));
        configuration.setAllowedHeaders(List.of("Authorization", "Content-Type", "X-Requested-With", "Accept", "Origin"));
        configuration.setExposedHeaders(List.of("Authorization"));
        configuration.setAllowCredentials(true);
        configuration.setMaxAge(3600L);

        UrlBasedCorsConfigurationSource source = new UrlBasedCorsConfigurationSource();
        source.registerCorsConfiguration("/api/**", configuration);
        return source;
    }
}