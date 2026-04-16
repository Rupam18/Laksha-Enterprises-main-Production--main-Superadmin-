package com.application.poultrypro360.dto;

import lombok.*;
import java.time.LocalDateTime;
import java.util.List;
import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import com.application.poultrypro360.enums.VendorType;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
@JsonIgnoreProperties(ignoreUnknown = true)
public class VendorDTO {
    private Long id;
    private String name;
    private String contactPerson;
    private String email;
    private String contactEmail;
    private String contactPhone;
    private String altContactPhone;
    private String phone;
    private String address;
    private String gstNumber;
    private String paymentTerms;  // Payment terms (e.g., 30 days, 60 days)
  private Double outstandingOpeningBalance;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;

    private List<VendorPaymentDTO> vendorPayments; // Payment ledger for the vendor

    private VendorType vendorType;
}
