package com.application.poultrypro360.entities;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class SaleInvoice {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "company_id")
    private Company company;

    private String invoicePath;  // Path to the invoice file (can be stored in cloud or locally)

    @OneToOne(mappedBy = "saleInvoice")
    private Sale sale;  // Link to the sale entity
}
