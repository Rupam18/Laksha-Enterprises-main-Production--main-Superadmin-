package com.application.poultrypro360.config;

import com.application.poultrypro360.entities.Permission;
import com.application.poultrypro360.entities.UserRole;
import org.springframework.stereotype.Component;

import java.util.EnumSet;
import java.util.Map;
import java.util.Set;

@Component
public class RolePermissionConfig {

    private static final Map<UserRole, Set<Permission>> ROLE_PERMISSIONS = Map.of(
        UserRole.ADMIN, EnumSet.allOf(Permission.class), // Admin has all permissions
        
        UserRole.ACCOUNTANT, EnumSet.of(
            // Financial operations
            Permission.PAYMENT_CREATE,
            Permission.PAYMENT_READ,
            Permission.PAYMENT_UPDATE,
            Permission.PAYMENT_DELETE,
            
            // Expense management
            Permission.EXPENSE_CREATE,
            Permission.EXPENSE_READ,
            Permission.EXPENSE_UPDATE,
            Permission.EXPENSE_DELETE,
            
            // Purchase/Sale read access for financial tracking
            Permission.PURCHASE_READ,
            Permission.SALE_READ,
            Permission.VENDOR_READ,
            Permission.CUSTOMER_READ,
            
            // Reporting and analytics
            Permission.REPORT_VIEW,
            Permission.ANALYTICS_VIEW,
            Permission.PROFIT_ANALYSIS_VIEW,
            
            // File operations for receipts/invoices
            Permission.FILE_UPLOAD,
            Permission.FILE_DOWNLOAD
        ),
        
        UserRole.STAFF, EnumSet.of(
            // Basic data entry operations
            Permission.PURCHASE_CREATE,
            Permission.PURCHASE_READ,
            Permission.PURCHASE_UPDATE,
            
            Permission.SALE_CREATE,
            Permission.SALE_READ,
            Permission.SALE_UPDATE,
            
            Permission.VENDOR_READ,
            Permission.CUSTOMER_READ,
            
            // Mortality tracking
            Permission.MORTALITY_CREATE,
            Permission.MORTALITY_READ,
            Permission.MORTALITY_UPDATE,
            
            // Basic file operations
            Permission.FILE_UPLOAD,
            Permission.FILE_DOWNLOAD
        )
    );

    public Set<Permission> getPermissionsForRole(UserRole role) {
        return ROLE_PERMISSIONS.getOrDefault(role, EnumSet.noneOf(Permission.class));
    }

    public boolean hasPermission(UserRole role, Permission permission) {
        return getPermissionsForRole(role).contains(permission);
    }
}
