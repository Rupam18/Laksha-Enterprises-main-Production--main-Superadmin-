package com.application.poultrypro360.dto;

import com.application.poultrypro360.entities.PaymentMode;
import lombok.*;

import java.time.LocalDateTime;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class PaymentSearchCriteria {
    
    // Pagination
    private int page = 0;
    private int size = 10;
    private String sortBy = "paymentDate";
    private String sortDirection = "desc";
    
    // Search filters
    private Long vendorId;
    private Long purchaseId;
    
    // Date range
    private LocalDateTime startDate;
    private LocalDateTime endDate;
    
    // Amount range
    private Double minAmount;
    private Double maxAmount;
    
    // Payment mode
    private PaymentMode mode;
    
    // Transaction reference
    private String transactionRef;
}
