package com.application.poultrypro360.services.impl;

import com.application.poultrypro360.config.JwtUtil;
import com.application.poultrypro360.config.RolePermissionConfig;
import com.application.poultrypro360.dto.LoginRequest;
import com.application.poultrypro360.dto.LoginResponse;
import com.application.poultrypro360.dto.RegisterRequest;
import com.application.poultrypro360.dto.UserDTO;
import com.application.poultrypro360.entities.User;
import com.application.poultrypro360.entities.UserRole;
import com.application.poultrypro360.exceptions.UnauthorizedException;
import com.application.poultrypro360.mappers.UserMapper;
import com.application.poultrypro360.repositories.UserRepository;
import com.application.poultrypro360.repositories.CompanyRepository;
import com.application.poultrypro360.entities.Company;
import com.application.poultrypro360.services.AuthenticationService;
import com.application.poultrypro360.services.UserService;
import lombok.RequiredArgsConstructor;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.AuthenticationException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.Map;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

@Service
@RequiredArgsConstructor
@Transactional
public class AuthenticationServiceImpl implements AuthenticationService {

    private static final Logger log = LoggerFactory.getLogger(AuthenticationServiceImpl.class);

    private final AuthenticationManager authenticationManager;
    private final UserRepository userRepository;
    private final UserMapper userMapper;
    private final JwtUtil jwtUtil;
    private final RolePermissionConfig rolePermissionConfig;
    private final UserService userService;
    private final CompanyRepository companyRepository;
    private final org.springframework.security.crypto.password.PasswordEncoder passwordEncoder;

    @Override
    public LoginResponse login(LoginRequest loginRequest) {
        try {
            // Authenticate user
            // Allow username or email in the username field
            Authentication authentication = authenticationManager.authenticate(
                    new UsernamePasswordAuthenticationToken(
                            loginRequest.getUsername(),
                            loginRequest.getPassword()
                    )
            );

            User user = (User) authentication.getPrincipal();
            
            // Check if user is active
            if (!user.isEnabled()) {
                log.warn("Login attempt for disabled account: {}", loginRequest.getUsername());
                throw new UnauthorizedException("User account is disabled");
            }

            log.info("Successful login for user: {}", loginRequest.getUsername());

            // Generate JWT token with user role
            Map<String, Object> extraClaims = new HashMap<>();
            extraClaims.put("role", user.getRole().name());
            extraClaims.put("userId", user.getId());
            if (user.getCompany() != null) {
                extraClaims.put("companyId", user.getCompany().getId());
            }
            
            String token = jwtUtil.generateToken(user, extraClaims);

            // Update last login
            userService.updateLastLogin(user.getUsername());

            // Effective permissions: if custom overrides exist, use them only; otherwise use role defaults
            java.util.Set<com.application.poultrypro360.entities.Permission> permissions;
            if (user.getCustomPermissions() != null && !user.getCustomPermissions().isEmpty()) {
                permissions = new java.util.HashSet<>(user.getCustomPermissions());
            } else {
                permissions = new java.util.HashSet<>(rolePermissionConfig.getPermissionsForRole(user.getRole()));
            }

            UserDTO userDTO = userMapper.toDTO(user);

            return LoginResponse.builder()
                    .token(token)
                    .user(userDTO)
                    .permissions(permissions)
                    .loginTime(LocalDateTime.now())
                    .expiresIn(jwtUtil.getExpirationTime())
                    .companyId(user.getCompany() != null ? user.getCompany().getId() : null)
                    .build();

        } catch (AuthenticationException e) {
            log.warn("Failed login attempt for username: {}", loginRequest.getUsername());
            throw new UnauthorizedException("Invalid username or password");
        }
    }

    @Override
    public void logout(String token) {
        // In a production system, you might want to blacklist the token
        // For now, we'll just validate that the token exists
        if (!jwtUtil.validateToken(token)) {
            throw new UnauthorizedException("Invalid token");
        }
        // Token will naturally expire, or you can implement a blacklist mechanism
    }

    @Override
    public LoginResponse refreshToken(String refreshToken) {
        if (!jwtUtil.validateToken(refreshToken)) {
            throw new UnauthorizedException("Invalid refresh token");
        }

        String username = jwtUtil.extractUsername(refreshToken);
        User user = userRepository.findByUsername(username)
                .orElseThrow(() -> new UnauthorizedException("User not found"));

        if (!user.isEnabled()) {
            throw new UnauthorizedException("User account is disabled");
        }

        // Generate new token
        Map<String, Object> extraClaims = new HashMap<>();
        extraClaims.put("role", user.getRole().name());
        extraClaims.put("userId", user.getId());
        if (user.getCompany() != null) {
            extraClaims.put("companyId", user.getCompany().getId());
        }
        
        String newToken = jwtUtil.generateToken(user, extraClaims);
        var permissions = rolePermissionConfig.getPermissionsForRole(user.getRole());
        UserDTO userDTO = userMapper.toDTO(user);
        if (user.getCompany() != null) {
            userDTO.setCompanyId(user.getCompany().getId());
        }

        return LoginResponse.builder()
                .token(newToken)
                .user(userDTO)
                .permissions(permissions)
                .loginTime(LocalDateTime.now())
                .expiresIn(jwtUtil.getExpirationTime())
                .companyId(user.getCompany() != null ? user.getCompany().getId() : null)
                .build();
    }

    @Override
    public boolean validateToken(String token) {
        return jwtUtil.validateToken(token);
    }

    @Override
    public String extractUsername(String token) {
        return jwtUtil.extractUsername(token);
    }

    @Override
    public LoginResponse registerAdmin(RegisterRequest request) {
        if (request.getEmail() == null || request.getEmail().isBlank()) {
            throw new UnauthorizedException("Email is required");
        }
        if (request.getPhone() == null || request.getPhone().isBlank()) {
            throw new UnauthorizedException("Phone is required");
        }
        if (request.getCompanyName() == null || request.getCompanyName().isBlank()) {
            throw new UnauthorizedException("Company name is required for registration");
        }
        
        log.info("Registering new Admin user: {} for company: {}", request.getUsername(), request.getCompanyName());

        // Create new Company
        Company company = Company.builder()
                .name(request.getCompanyName())
                .build();
        company = companyRepository.save(company);

        User user = User.builder()
                .username(request.getUsername())
                .password(passwordEncoder.encode(request.getPassword()))
                .email(request.getEmail())
                .fullName(request.getFullName())
                .phone(request.getPhone())
                .role(UserRole.ADMIN)
                .company(company)
                .isActive(true)
                .isAccountNonExpired(true)
                .isAccountNonLocked(true)
                .isCredentialsNonExpired(true)
                .createdBy("SYSTEM")
                .build();

        userRepository.save(user);

        Map<String, Object> extraClaims = new HashMap<>();
        extraClaims.put("role", user.getRole().name());
        extraClaims.put("userId", user.getId());
        extraClaims.put("companyId", company.getId());
        String token = jwtUtil.generateToken(user, extraClaims);

        var permissions = rolePermissionConfig.getPermissionsForRole(user.getRole());
        UserDTO userDTO = userMapper.toDTO(user);
        userDTO.setCompanyId(company.getId());

        return LoginResponse.builder()
                .token(token)
                .user(userDTO)
                .permissions(permissions)
                .loginTime(LocalDateTime.now())
                .expiresIn(jwtUtil.getExpirationTime())
                .companyId(company.getId())
                .build();
    }
}
