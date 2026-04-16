package com.application.poultrypro360.entities;

import jakarta.persistence.*;
import lombok.*;

import java.time.LocalDateTime;
import java.util.List;
import com.application.poultrypro360.enums.VendorType;

@Entity
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Vendor {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "created_by")
    private User createdBy;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "company_id")
    private Company company;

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

  // Opening outstanding balance carried forward from previous period/manual entry
  private Double outstandingOpeningBalance;

    @Enumerated(EnumType.STRING)
    private VendorType vendorType;

    @OneToMany(mappedBy = "vendor", cascade = CascadeType.ALL, orphanRemoval = true)
    private List<Purchase> purchases; // Vendor's purchase history

    @OneToMany(mappedBy = "vendor", cascade = CascadeType.ALL, orphanRemoval = true)
    private List<VendorPayment> vendorPayments; // Payment ledger for the vendor

    private LocalDateTime createdAt;  // Timestamp when vendor is created
    private LocalDateTime updatedAt;  // Timestamp when vendor is last updated
}
