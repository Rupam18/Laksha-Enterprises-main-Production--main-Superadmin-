package com.application.poultrypro360.dto;

import lombok.*;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class VehiclePurchaseDTO {
    private Long id;
    private String sourceFarm;
    private Integer quantity;
    private Double totalWeight;
    private Double totalAmount;
}
