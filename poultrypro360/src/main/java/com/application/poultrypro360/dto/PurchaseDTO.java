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
public class PurchaseDTO {

    private Long id;

    @NotNull(message = "Purchase date is required")
    private LocalDateTime purchaseDate;

    @NotNull(message = "Vendor ID is required")
    private Long vendorId;
    
    private String vendorName;
    private String companyName;

    private Long vehicleId;
    private String vehicleNumber;

    private String sourceFarm;

    @NotNull(message = "Quantity is required")
    @Min(value = 1, message = "Quantity must be at least 1")
    private Integer quantity;

    @NotNull(message = "Total weight is required")
    @Positive(message = "Total weight must be positive")
    private Double totalWeight;

    private Double avgWeightPerChick;

    @NotNull(message = "Rate per unit is required")
    @Positive(message = "Rate per unit must be positive")
    private Double ratePerUnit;
    private Integer mortalityCount;
    private Double totalAmount;
    private Double tcsAmount;   // if you added this column
    
    // Driver information now comes from Vehicle entity
    
    // Payment information
    private Double paidAmount;
    private Double balanceAmount;

    private PaymentStatus paymentStatus;
    private String invoicePath;
    private String notes; // Additional notes about the purchase

    // New optional fields
    private Double shrinkage; // Shrinkage percentage
    private Double shrinkageAmount; // Shrinkage amount in currency
    private Double weightShrinkage; // Weight difference between purchase and total sales (in kg)
    private Double lifting; // Lifting amount
    private Double puneRate; // Pune rate
    private Double puneDistrictRate; // Pune district rate
    private LocalDateTime vehicleFillingDate; // Vehicle filling date

    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;

    // Nested DTOs for child relations
    private List<PurchasePaymentDTO> payments;
    private List<ExpenseDTO> expenses;

    // Calculated field (not in DB)
    private Double balance;
}
