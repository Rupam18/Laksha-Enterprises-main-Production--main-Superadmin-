package com.application.poultrypro360.services;

import com.application.poultrypro360.dto.VehicleDTO;

import java.util.List;
import java.util.Optional;

public interface VehicleService {

    VehicleDTO createVehicle(VehicleDTO vehicleDTO);

    Optional<VehicleDTO> getVehicleById(Long id);

    List<VehicleDTO> getAllVehicles();

    VehicleDTO updateVehicle(Long id, VehicleDTO vehicleDTO);

    boolean deleteVehicle(Long id);
}
