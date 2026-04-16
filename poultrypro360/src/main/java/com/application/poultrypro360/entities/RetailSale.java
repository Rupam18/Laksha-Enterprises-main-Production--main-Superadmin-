package com.application.poultrypro360.entities;

import jakarta.persistence.*;
import lombok.*;

import java.time.LocalDateTime;

@Entity
@Table(name = "retail_sales")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class RetailSale {

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "company_id")
    private Company company;

	@ManyToOne(fetch = FetchType.LAZY)
	@JoinColumn(name = "customer_id", nullable = false)
	private Customer customer; // shop or retailer

	@ManyToOne(fetch = FetchType.LAZY)
	@JoinColumn(name = "purchase_id")
	private Purchase purchase; // linked purchase for inventory tracking

	@Column(name = "sale_date", nullable = false)
	private LocalDateTime saleDate;

	@Column(name = "quantity", nullable = false)
	private Integer quantity;

	@Column(name = "total_weight")
	private Double totalWeight;

	@Column(name = "paper_rate")
	private Double paperRate; // listed rate

	@Column(name = "minus_rate")
	private Double minusRate; // discount or minus

	@Column(name = "minus_rate_str")
	private String minusRateStr; // original minus rate string with + support

	@Column(name = "lif_rate")
	private Double lifRate; // LIF rate per weight unit

	@Column(name = "use_special_calculation")
	private Boolean useSpecialCalculation; // 35% weight deduction for amount calculation

	@Column(name = "actual_rate")
	private Double actualRate; // auto-calculated: paperRate - minusRate

	@Column(name = "amount")
	private Double amount; // auto-calculated: actualRate * weight

	@Column(name = "lif_amount")
	private Double lifAmount; // auto-calculated: lifRate * weight

	@Column(name = "difference")
	private Double difference; // auto-calculated: amount - lifAmount

	@Column(name = "sale_amount", nullable = false)
	private Double saleAmount;

	@Column(name = "profit")
	private Double profit;

	@Column(name = "paid_amount")
	private Double paidAmount;

	@Column(name = "balance_amount")
	private Double balanceAmount;

	@Enumerated(EnumType.STRING)
	@Column(name = "payment_status")
	private PaymentStatus paymentStatus;

	@Column(name = "invoice_path")
	private String invoicePath;
	
	@Column(name = "notes", columnDefinition = "TEXT")
	private String notes; // Additional notes for the retail sale

	@OneToOne
	@JoinColumn(name = "retail_sale_invoice_id")
	private RetailSaleInvoice retailSaleInvoice;

	// Shrinkage fields - calculated per sale (per day)
	@Column(name = "weight_shrinkage")
	private Double weightShrinkage; // Weight difference for this sale (purchase weight - this sale weight)

	@Column(name = "shrinkage_percentage")
	private Double shrinkagePercentage; // Shrinkage % for this sale

	@Column(name = "shrinkage_amount")
	private Double shrinkageAmount; // Shrinkage amount for this sale

	private LocalDateTime createdAt;
	private LocalDateTime updatedAt;
}


