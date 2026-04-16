package com.application.poultrypro360.dto;

import lombok.*;
import java.time.LocalDateTime;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class RetailSalePaymentDTO {
	private Long id;
	private Long retailSaleId;
	private LocalDateTime paymentDate;
	private Double paymentAmount;
	private String paymentMode;
	private String referenceNumber;
	private String remarks;
	private LocalDateTime createdAt;
	private LocalDateTime updatedAt;
}






























































