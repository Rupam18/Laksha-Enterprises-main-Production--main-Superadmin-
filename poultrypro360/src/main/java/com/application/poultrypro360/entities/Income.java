package com.application.poultrypro360.entities;

import jakarta.persistence.*;
import lombok.*;

import java.time.LocalDateTime;

@Entity
@Table(name = "income")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Income {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "company_id")
    private Company company;

    @Column(name = "income_date", nullable = false)
    private LocalDateTime incomeDate;

    @Column(name = "amount", nullable = false)
    private Double amount;

    @Enumerated(EnumType.STRING)
    @Column(name = "account_type")
    private AccountType accountType; // CASH/BANK/CARD

    @Column(name = "category")
    private String category; // e.g., Customer Payment

    @Column(name = "note")
    private String note;

    @Column(name = "description")
    private String description;

    @Column(name = "attachment_path")
    private String attachmentPath;

    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
}



