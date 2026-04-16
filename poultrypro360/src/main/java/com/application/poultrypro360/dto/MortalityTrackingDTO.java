package com.application.poultrypro360.dto;

import lombok.*;
import java.time.LocalDateTime;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class MortalityTrackingDTO {

    private Long id;
    private Long purchaseId;
    private Long saleId;
    private Long vehicleId;
    private String vehicleNumber;
    
    private LocalDateTime recordDate;
    private Integer mortalityCount;
    private String mortalityReason;
    private String stage; // TRANSPORT, FARM, CUSTOMER_END
    
    private Double estimatedLoss; // Financial impact
    private String remarks;
    
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
}
