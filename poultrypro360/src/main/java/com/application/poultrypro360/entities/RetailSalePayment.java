package com.application.poultrypro360.entities;

import jakarta.persistence.*;
import lombok.*;

import java.time.LocalDateTime;

@Entity
@Table(name = "retail_sale_payments")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class RetailSalePayment {

	@Id
	@GeneratedValue(strategy = GenerationType.IDENTITY)
	private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "company_id")
    private Company company;

	@ManyToOne(fetch = FetchType.LAZY)
	@JoinColumn(name = "retail_sale_id", nullable = false)
	private RetailSale retailSale;

	@Column(name = "payment_date", nullable = false)
	private LocalDateTime paymentDate;

	@Column(name = "payment_amount", nullable = false)
	private Double paymentAmount;

	@Column(name = "payment_mode")
	private String paymentMode;

	@Column(name = "reference_number")
	private String referenceNumber;

	@Column(name = "remarks")
	private String remarks;

	@ManyToOne(fetch = FetchType.LAZY)
	@JoinColumn(name = "bank_account_id")
	private BankAccount bankAccount;

	private LocalDateTime createdAt;
	private LocalDateTime updatedAt;
}






























































