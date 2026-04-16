package com.application.poultrypro360.entities;

import com.application.poultrypro360.entities.PaymentMode;
import jakarta.persistence.*;
import lombok.*;



import java.time.LocalDateTime;

@Entity
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class PurchasePayment {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "company_id")
    private Company company;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "purchase_id")
    private Purchase purchase;

    private LocalDateTime paymentDate;
    private Double amountPaid;

    @Enumerated(EnumType.STRING)
    private PaymentMode mode;

    private String transactionRef;
    private String remarks;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "bank_account_id")
    private BankAccount bankAccount;
}
