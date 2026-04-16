package com.application.poultrypro360.dto;

import lombok.*;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ExpenseCategoryDTO {

    private Long id;
    private String categoryName;
    private String description;
    private Boolean isActive;
}
