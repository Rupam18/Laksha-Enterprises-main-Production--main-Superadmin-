package com.application.poultrypro360.entities;

public enum Permission {
    // Purchase Management
    PURCHASE_CREATE,
    PURCHASE_READ,
    PURCHASE_UPDATE,
    PURCHASE_DELETE,
    
    // Sales Management
    SALE_CREATE,
    SALE_READ,
    SALE_UPDATE,
    SALE_DELETE,
    
    // Vendor Management
    VENDOR_CREATE,
    VENDOR_READ,
    VENDOR_UPDATE,
    VENDOR_DELETE,
    
    // Customer Management
    CUSTOMER_CREATE,
    CUSTOMER_READ,
    CUSTOMER_UPDATE,
    CUSTOMER_DELETE,
    
    // Expense Management
    EXPENSE_CREATE,
    EXPENSE_READ,
    EXPENSE_UPDATE,
    EXPENSE_DELETE,
    
    // Financial Operations
    PAYMENT_CREATE,
    PAYMENT_READ,
    PAYMENT_UPDATE,
    PAYMENT_DELETE,
    
    // Reporting & Analytics
    REPORT_VIEW,
    ANALYTICS_VIEW,
    PROFIT_ANALYSIS_VIEW,
    
    // User Management (Admin only)
    USER_CREATE,
    USER_READ,
    USER_UPDATE,
    USER_DELETE,
    
    // System Operations
    AUDIT_LOG_VIEW,
    FILE_UPLOAD,
    FILE_DOWNLOAD,
    
    // Mortality Tracking
    MORTALITY_CREATE,
    MORTALITY_READ,
    MORTALITY_UPDATE,
    MORTALITY_DELETE
}
