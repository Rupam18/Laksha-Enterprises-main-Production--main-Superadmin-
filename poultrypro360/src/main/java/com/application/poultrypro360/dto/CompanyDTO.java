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
    private LocalDateTime createdAt;
    private LocalDateTime lastActiveAt;
    private Boolean isActive;
}
