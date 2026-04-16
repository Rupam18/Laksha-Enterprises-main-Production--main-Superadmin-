package com.application.poultrypro360.entities;

import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDateTime;
import java.util.List;

@Entity
@Table(name = "customers")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Customer {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "created_by")
    private User createdBy;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "company_id")
    private Company company;

    @Column(name = "name", nullable = false)
    private String name;
    
    @Column(name = "contact_person")
    private String contactPerson;
    
    @Column(name = "phone")
    private String phone;
    
    @Column(name = "email")
    private String email;
    
    @Column(name = "address")
    private String address;
    
    @Column(name = "gst_number")
    private String gstNumber;
    
    @Column(name = "payment_terms")
    private String paymentTerms;  // Payment terms for customers (e.g., 30 days)
    
    // Opening receivable balance carried forward from previous period/manual entry
    @Column(name = "outstanding_opening_balance")
    private Double outstandingOpeningBalance;

    @Builder.Default
    @Enumerated(EnumType.STRING)
    @Column(name = "buyer_type", nullable = false)
    private BuyerType buyerType = BuyerType.RETAILER;

    @Builder.Default
    @Column(name = "is_active")
    private Boolean isActive = true;
    
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;

    @OneToMany(mappedBy = "customer", cascade = CascadeType.ALL, fetch = FetchType.LAZY)
    private List<Sale> sales; // Customer's sales history

    @OneToMany(mappedBy = "customer", cascade = CascadeType.ALL, fetch = FetchType.LAZY)
    private List<CustomerPayment> customerPayments; // Customer's payment ledger
}
