package com.application.poultrypro360.dto;

import lombok.*;
import java.time.LocalDateTime;
import com.application.poultrypro360.entities.BuyerType;
import com.fasterxml.jackson.annotation.JsonIgnoreProperties;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
@JsonIgnoreProperties(ignoreUnknown = true)
public class CustomerDTO {

    private Long id;
    private String name;
    private String contactPerson;
    private String phone;
    private String email;
    private String address;
    private String gstNumber;
    private String paymentTerms;
    private BuyerType buyerType;
    private Boolean isActive;
    private Double outstandingOpeningBalance;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
}
