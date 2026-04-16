package com.application.poultrypro360.dto;

import lombok.*;
import java.time.LocalDateTime;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class IncomeDTO {
    private Long id;
    private LocalDateTime incomeDate;
    private Double amount;
    private String accountType;
    private String category;
    private String note;
    private String description;
    private String attachmentPath;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
}



