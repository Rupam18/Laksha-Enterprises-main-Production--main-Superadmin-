package com.application.poultrypro360.dto;

import lombok.*;
import java.time.LocalDateTime;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class SalePaymentDTO {

    private Long id;
    private Long saleId;
    private LocalDateTime paymentDate;
    private Double paymentAmount;
    private String paymentMode;
    private String referenceNumber;
    private String remarks;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
}
