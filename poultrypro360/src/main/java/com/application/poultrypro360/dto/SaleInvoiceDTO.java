package com.application.poultrypro360.dto;

import lombok.*;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class SaleInvoiceDTO {

    private Long id;
    private String invoicePath;  // Path to the invoice file (can be stored in cloud or locally)
    private Long saleId;  // Reference to the Sale entity without exposing full entity
}
