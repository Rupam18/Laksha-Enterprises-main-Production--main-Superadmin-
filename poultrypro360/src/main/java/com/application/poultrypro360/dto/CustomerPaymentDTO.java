package com.application.poultrypro360.dto;

import lombok.*;
import java.time.LocalDateTime;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class CustomerPaymentDTO {

    private Long id;
    private Long customerId;  // Reference to the customer (without exposing full entity)
    private LocalDateTime paymentDate;
    private Double paymentAmount;
    private String paymentMode;  // Cash, Bank Transfer, Cheque, etc.
    private String referenceNumber;
    private String remarks;
    private Long bankAccountId;
    private BankAccountDTO bankAccount;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
}
