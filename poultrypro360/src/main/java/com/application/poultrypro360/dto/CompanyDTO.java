package com.application.poultrypro360.dto;

import lombok.*;
import java.time.LocalDateTime;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class CompanyDTO {
    private Long id;
    private String name;
    private String ownerName;
    private String email;
    private String phone;
    private Double farmSize;
    private Integer birdCapacity;
    private String businessType;
    private String subscriptionPlan;
    private String subscriptionStatus;
    private LocalDateTime createdAt;
    private LocalDateTime lastActiveAt;
    private Boolean isActive;
}
