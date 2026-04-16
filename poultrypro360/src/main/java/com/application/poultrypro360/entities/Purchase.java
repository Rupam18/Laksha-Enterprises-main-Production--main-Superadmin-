package com.application.poultrypro360.entities;

import com.application.poultrypro360.entities.PaymentStatus;
import jakarta.persistence.*;
import lombok.*;

import java.time.LocalDateTime;
import java.util.List;


@Entity
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Purchase {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "created_by")
    private User createdBy;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "company_id")
    private Company company;

    private LocalDateTime purchaseDate;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "vendor_id")
    private Vendor vendor;
    
    @Column(name = "company_name")
    private String companyName;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "vehicle_id")
    private Vehicle vehicle;

    private String sourceFarm;
    private Integer quantity;
    private Double totalWeight;
    private Double avgWeightPerChick;
    private Double ratePerUnit;
    private Integer mortalityCount;
    private Double totalAmount;
    
    // Remove driver fields - use Vehicle entity instead
    
    // Payment information
    private Double paidAmount;
    private Double balanceAmount;

    @Enumerated(EnumType.STRING)
    private PaymentStatus paymentStatus;

    private String invoicePath; // path for uploaded receipt
    
    @Column(columnDefinition = "TEXT")
    private String notes; // Additional notes about the purchase

    // New optional fields
    private Double shrinkage; // Shrinkage percentage
    private Double shrinkageAmount; // Shrinkage amount in currency
    private Double weightShrinkage; // Weight difference between purchase and total sales (in kg)
    private Double lifting; // Lifting amount
    private Double puneRate; // Pune rate
    private Double puneDistrictRate; // Pune district rate
    private LocalDateTime vehicleFillingDate; // Vehicle filling date

    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;

    @OneToMany(mappedBy = "purchase", cascade = CascadeType.ALL, orphanRemoval = true)
    private List<PurchasePayment> payments;

    @OneToMany(mappedBy = "purchase", cascade = CascadeType.ALL, orphanRemoval = true)
    private List<Expense> expenses;
}
