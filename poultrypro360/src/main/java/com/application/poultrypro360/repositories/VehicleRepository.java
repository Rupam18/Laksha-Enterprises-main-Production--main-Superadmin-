package com.application.poultrypro360.repositories;

import com.application.poultrypro360.entities.Vehicle;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface VehicleRepository extends JpaRepository<Vehicle, Long> {
    java.util.List<Vehicle> findByCompanyId(Long companyId);
    java.util.Optional<Vehicle> findByIdAndCompanyId(Long id, Long companyId);
    // Find vehicles by owner and company
    java.util.List<Vehicle> findAllByCreatedByAndCompanyId(com.application.poultrypro360.entities.User createdBy, Long companyId);
    java.util.Optional<Vehicle> findByVehicleNumberAndCompanyId(String vehicleNumber, Long companyId);
}
