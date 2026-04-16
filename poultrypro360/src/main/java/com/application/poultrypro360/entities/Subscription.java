package com.application.poultrypro360.entities;

import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;
import java.time.LocalDateTime;

@Entity
@Table(name = "subscriptions")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Subscription {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "company_id", nullable = false)
    private Company company;

    @Column(name = "plan_name", nullable = false)
    private String planName;

    @Column(nullable = false)
    private Double price;

    @Column(name = "billing_cycle")
    private String billingCycle; // e.g., MONTHLY, YEARLY

    @Column(nullable = false)
    private String status; // e.g., ACTIVE, EXPIRED, CANCELLED

    @Column(name = "payment_status")
    private String paymentStatus; // e.g., PAID, PENDING, FAILED

    @Column(name = "start_date")
    private LocalDateTime startDate;

    @Column(name = "end_date")
    private LocalDateTime endDate;

    @CreationTimestamp
    @Column(name = "created_at", updatable = false)
    private LocalDateTime createdAt;
}
