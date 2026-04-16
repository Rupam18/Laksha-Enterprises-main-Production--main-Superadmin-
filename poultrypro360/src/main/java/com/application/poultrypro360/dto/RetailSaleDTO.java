package com.application.poultrypro360.dto;

import com.application.poultrypro360.entities.PaymentStatus;
import com.fasterxml.jackson.annotation.JsonProperty;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import lombok.*;

import java.time.LocalDateTime;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class RetailSaleDTO {

    private Long id;
    
    @NotNull(message = "Sale date is required")
    private LocalDateTime saleDate;

    @NotNull(message = "Customer ID is required")
    private Long customerId;
	private String customerName;
	
	private Long purchaseId;
	private String purchaseReference; // For display purposes
	
	@NotNull(message = "Quantity is required")
	@Min(value = 1, message = "Quantity must be at least 1")
	private Integer quantity;

	@NotNull(message = "Total weight is required")
	@Positive(message = "Total weight must be positive")
	private Double totalWeight;

	@NotNull(message = "Paper rate is required")
	@Positive(message = "Paper rate must be positive")
	private Double paperRate;

	private Double minusRate;
	private String minusRateStr; // original minus rate string with + support
	private Double lifRate;
	
	@JsonProperty("useSpecialCalculation")
	private Boolean useSpecialCalculation; // 35% weight deduction for amount calculation
	
	// New auto-calculated fields
	private Double actualRate; // paperRate - minusRate
	private Double amount; // actualRate * weight
	private Double lifAmount; // lifRate * weight
	private Double difference; // amount - lifAmount
	
	private Double saleAmount;
	private Double profit;

	private Double paidAmount;
	private Double balanceAmount;
	private PaymentStatus paymentStatus;
	
	private String notes; // Additional notes for the retail sale

	// Shrinkage fields - calculated per sale (per day)
	private Double weightShrinkage; // Weight difference for this sale
	private Double shrinkagePercentage; // Shrinkage % for this sale
	private Double shrinkageAmount; // Shrinkage amount for this sale

	private LocalDateTime createdAt;
	private LocalDateTime updatedAt;
}










