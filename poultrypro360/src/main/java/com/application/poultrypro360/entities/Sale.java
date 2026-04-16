package com.application.poultrypro360.entities;

import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDateTime;
import java.util.List;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;

@Entity
@Table(name = "sales")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Sale {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "created_by")
    private User createdBy;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "company_id")
    private Company company;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "customer_id", nullable = false)
    private Customer customer;

    @Column(name = "created_at", nullable = false)
    private LocalDateTime saleDate;

    @CreationTimestamp
    @Column(name = "created_at", nullable = false, updatable = false, insertable = false)
    private LocalDateTime createdAt;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "vehicle_id")
    private Vehicle vehicle;

    @Column(name = "quantity", nullable = false)
    private Integer quantity;
    
    @Column(name = "total_weight")
    private Double totalWeight;
    
    @Column(name = "avg_weight_per_item")
    private Double avgWeightPerItem;
    
    @Column(name = "rate_per_unit", nullable = false)
    private Double ratePerUnit;
    
    @Column(name = "actual_rate")
    private Double actualRate;
    
    @Column(name = "profit")
    private Double profit;
    
    @Column(name = "mortality_count")
    private Integer mortalityCount;
    
    @Column(name = "total_amount", nullable = false)
    private Double saleAmount;
    
    // Payment information
    @Column(name = "paid_amount")
    private Double paidAmount;
    
    @Column(name = "balance_amount")
    private Double balanceAmount;

    @Enumerated(EnumType.STRING)
    @Column(name = "payment_status")
    private PaymentStatus paymentStatus;

    @Column(name = "invoice_path")
    private String invoicePath;

    @OneToOne
    @JoinColumn(name = "sale_invoice_id")
    private SaleInvoice saleInvoice;

    @org.hibernate.annotations.UpdateTimestamp
    private LocalDateTime updatedAt;
    
    @OneToMany(mappedBy = "sale", cascade = CascadeType.ALL, fetch = FetchType.LAZY)
    private List<SalePayment> payments;
}
