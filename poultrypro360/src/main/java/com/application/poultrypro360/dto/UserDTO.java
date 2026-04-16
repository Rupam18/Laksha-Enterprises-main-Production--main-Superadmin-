package com.application.poultrypro360.dto;

import com.application.poultrypro360.entities.UserRole;
import com.application.poultrypro360.entities.Permission;
import lombok.*;

import java.time.LocalDateTime;
import java.util.Set;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class UserDTO {

    private Long id;
    private String username;
    private String email;
    private String fullName;
    private String phone;
    private UserRole role;
    private Boolean isActive;
    private LocalDateTime lastLogin;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
    private String createdBy;
    private String companyLogo;
    private Long companyId;
    private Set<Permission> permissions;
}
