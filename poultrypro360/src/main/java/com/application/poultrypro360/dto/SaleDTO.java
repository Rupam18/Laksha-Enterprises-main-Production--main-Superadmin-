package com.application.poultrypro360.dto;

import com.application.poultrypro360.entities.PaymentStatus;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import lombok.*;
import java.time.LocalDateTime;
import java.util.List;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class SaleDTO {

    private Long id;

    @NotNull(message = "Sale date is required")
    private LocalDateTime saleDate;
    
    @NotNull(message = "Customer ID is required")
    private Long customerId;
    
    private String customerName;
    
    private Long vehicleId;
    private String vehicleNumber;
    
    @NotNull(message = "Quantity is required")
    @Min(value = 1, message = "Quantity must be at least 1")
    private Integer quantity;

    @NotNull(message = "Total weight is required")
    @Positive(message = "Total weight must be positive")
    private Double totalWeight;

    private Double avgWeightPerItem;

    @NotNull(message = "Rate per unit is required")
    @Positive(message = "Rate per unit must be positive")
    private Double ratePerUnit;
    private Double actualRate;
    private Double profit;
    private Integer mortalityCount;
    private Double saleAmount;
    
    // Payment information
    private Double paidAmount;
    private Double balanceAmount;
    private PaymentStatus paymentStatus;
    
    private String invoicePath;
    
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
    
    // Nested DTOs for child relations
    private List<SalePaymentDTO> payments;
}
