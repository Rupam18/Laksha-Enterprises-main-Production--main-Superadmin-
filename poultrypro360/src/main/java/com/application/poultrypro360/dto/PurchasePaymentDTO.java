package com.application.poultrypro360.dto;

import com.application.poultrypro360.entities.PaymentMode;
import lombok.*;
import com.fasterxml.jackson.annotation.JsonIgnoreProperties;

import java.time.LocalDateTime;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
@JsonIgnoreProperties(ignoreUnknown = true)
public class PurchasePaymentDTO {

    private Long id;
    private Long purchaseId;
    private LocalDateTime paymentDate;
    private Double amountPaid;
    private PaymentMode mode;
    private String transactionRef;
    private String remarks;
}
