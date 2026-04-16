package com.application.poultrypro360.entities;

import jakarta.persistence.*;
import lombok.*;

import java.time.LocalDateTime;
import java.util.List;

@Entity
@Table(name = "vehicles")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Vehicle {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "created_by")
    private User createdBy;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "company_id")
    private Company company;

    @Column(name = "vehicle_number", unique = true, nullable = false)
    private String vehicleNumber;
    
    @Column(name = "driver_name")
    private String driverName;
    
    @Column(name = "driver_contact")
    private String driverContact;
    
    @Column(name = "vehicle_type")
    private String vehicleType; // Truck, Mini-truck, etc.
    
    @Column(name = "capacity")
    private Double capacity; // Load capacity
    
    @Column(name = "is_active")
    private Boolean isActive = true;
    
    private String remarks;
    
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;

    @OneToMany(mappedBy = "vehicle", cascade = CascadeType.ALL, fetch = FetchType.LAZY)
    private List<Purchase> purchases;
    
    @OneToMany(mappedBy = "vehicle", cascade = CascadeType.ALL, fetch = FetchType.LAZY)
    private List<Sale> sales;
}
