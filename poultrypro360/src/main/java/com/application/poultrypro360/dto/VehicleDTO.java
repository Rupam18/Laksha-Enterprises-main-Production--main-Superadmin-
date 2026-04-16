package com.application.poultrypro360.dto;

import lombok.*;

import java.time.LocalDateTime;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class VehicleDTO {
    private Long id;
    private String vehicleNumber;
    private String driverName;
    private String driverContact;
    private String vehicleType;
    private Double capacity;
    private Boolean isActive;
    private String remarks;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
}
