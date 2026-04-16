package com.application.poultrypro360.aspects;

import com.application.poultrypro360.annotations.RequirePermission;
import com.application.poultrypro360.config.RolePermissionConfig;
import com.application.poultrypro360.entities.Permission;
import com.application.poultrypro360.entities.User;
import com.application.poultrypro360.exceptions.ForbiddenException;
import lombok.RequiredArgsConstructor;
import org.aspectj.lang.JoinPoint;
import org.aspectj.lang.annotation.Aspect;
import org.aspectj.lang.annotation.Before;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Component;

@Aspect
@Component
@RequiredArgsConstructor
public class PermissionAspect {

    private final RolePermissionConfig rolePermissionConfig;

    @Before("@annotation(requirePermission)")
    public void checkPermission(JoinPoint joinPoint, RequirePermission requirePermission) {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        
        if (authentication == null || !authentication.isAuthenticated()) {
            throw new ForbiddenException("User not authenticated");
        }

        User user = (User) authentication.getPrincipal();
        Permission[] requiredPermissions = requirePermission.value();

        for (Permission permission : requiredPermissions) {
            if (!rolePermissionConfig.hasPermission(user.getRole(), permission)) {
                throw new ForbiddenException("Insufficient permissions to access this resource");
            }
        }
    }
}
