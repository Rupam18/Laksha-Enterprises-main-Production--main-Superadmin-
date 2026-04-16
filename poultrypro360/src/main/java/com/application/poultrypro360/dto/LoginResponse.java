package com.application.poultrypro360.dto;

import com.application.poultrypro360.entities.Permission;
import com.application.poultrypro360.entities.UserRole;
import lombok.*;

import java.time.LocalDateTime;
import java.util.Set;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class LoginResponse {

    private String token;
    @Builder.Default
    private String tokenType = "Bearer";
    private UserDTO user;
    private Set<Permission> permissions;
    private LocalDateTime loginTime;
    private Long expiresIn; // Token expiration time in seconds
    private Long companyId;
}
