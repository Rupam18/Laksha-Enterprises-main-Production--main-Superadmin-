package com.application.poultrypro360.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import lombok.*;

import java.time.LocalDateTime;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ExpenseDTO {

    private Long id;

    @NotNull(message = "Category ID is required")
    private Long categoryId;

    private String categoryName;
    private Long purchaseId;
    private Long saleId;
    private Long vehicleId;
    private String vehicleNumber;

    @NotBlank(message = "Description is required")
    private String description;

    @NotNull(message = "Amount is required")
    @Positive(message = "Amount must be positive")
    private Double amount;

    private String accountType;
    private String note;
    private LocalDateTime expenseDate;
    private String receiptPath;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
}
