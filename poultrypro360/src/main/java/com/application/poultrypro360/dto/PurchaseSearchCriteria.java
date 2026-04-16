package com.application.poultrypro360.dto;

import com.application.poultrypro360.entities.PaymentStatus;
import lombok.*;

import java.time.LocalDateTime;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class PurchaseSearchCriteria {
    
    // Pagination
    private int page = 0;
    private int size = 10;
    private String sortBy = "purchaseDate";
    private String sortDirection = "desc";
    
    // Search filters
    private String query; // General search term
    private Long vendorId;
    private String vendorName;
    private String vehicleNumber;
    private String sourceFarm;
    private String driverName;
    private String driverPhone;
    
    // Date range
    private LocalDateTime startDate;
    private LocalDateTime endDate;
    
    // Amount range
    private Double minAmount;
    private Double maxAmount;
    private Double minPaidAmount;
    private Double maxPaidAmount;
    
    // Quantity range
    private Integer minQuantity;
    private Integer maxQuantity;
    
    // Weight range
    private Double minWeight;
    private Double maxWeight;
    
    // Payment status
    private PaymentStatus paymentStatus;
    
    // Boolean filters
    private Boolean hasBalance; // Filter purchases with outstanding balance
    private Boolean hasMortality; // Filter purchases with mortality count > 0
}
