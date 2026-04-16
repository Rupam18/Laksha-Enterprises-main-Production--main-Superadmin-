package com.application.poultrypro360.dto;

import lombok.*;
import java.time.LocalDateTime;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class VendorPaymentDTO {
    private Long id;
    private Long vendorId;
    private LocalDateTime paymentDate;
    private Double paymentAmount;
    private String paymentMode;
    private String referenceNumber;
    private String remarks;
    private Long bankAccountId;
    private BankAccountDTO bankAccount;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
}
