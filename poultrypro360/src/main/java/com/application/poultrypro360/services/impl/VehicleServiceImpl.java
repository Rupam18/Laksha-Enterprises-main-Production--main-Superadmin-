package com.application.poultrypro360.services.impl;

import com.application.poultrypro360.dto.VehicleDTO;
import com.application.poultrypro360.entities.Vehicle;
import com.application.poultrypro360.entities.User;
import com.application.poultrypro360.mappers.VehicleMapper;
import com.application.poultrypro360.repositories.VehicleRepository;
import com.application.poultrypro360.services.VehicleService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;

@Service
public class VehicleServiceImpl implements VehicleService {

    private final VehicleRepository vehicleRepository;
    private final VehicleMapper vehicleMapper;

    @Autowired
    public VehicleServiceImpl(VehicleRepository vehicleRepository, VehicleMapper vehicleMapper) {
        this.vehicleRepository = vehicleRepository;
        this.vehicleMapper = vehicleMapper;
    }

    private User getCurrentUser() {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        if (authentication == null || !(authentication.getPrincipal() instanceof User)) {
            throw new RuntimeException("User not authenticated");
        }
        return (User) authentication.getPrincipal();
    }

    @Override
    public VehicleDTO createVehicle(VehicleDTO vehicleDTO) {
        Vehicle vehicle = vehicleMapper.toEntity(vehicleDTO);
        vehicle.setCreatedBy(getCurrentUser());
        vehicle.setCompany(getCurrentUser().getCompany());
        Vehicle savedVehicle = vehicleRepository.save(vehicle);
        return vehicleMapper.toDto(savedVehicle);
    }

    @Override
    public Optional<VehicleDTO> getVehicleById(Long id) {
        return vehicleRepository.findByIdAndCompanyId(id, getCurrentUser().getCompany().getId())
                .map(vehicleMapper::toDto);
    }

    @Override
    public List<VehicleDTO> getAllVehicles() {
        List<Vehicle> vehicles = vehicleRepository.findByCompanyId(getCurrentUser().getCompany().getId());
        return vehicles.stream()
                .map(vehicleMapper::toDto)
                .toList();
    }

    @Override
    public VehicleDTO updateVehicle(Long id, VehicleDTO vehicleDTO) {
        Long companyId = getCurrentUser().getCompany().getId();
        return vehicleRepository.findByIdAndCompanyId(id, companyId)
                .map(existing -> {
                    Vehicle vehicle = vehicleMapper.toEntity(vehicleDTO);
                    vehicle.setId(id);
                    vehicle.setCompany(existing.getCompany());
                    vehicle.setCreatedBy(existing.getCreatedBy());
                    return vehicleMapper.toDto(vehicleRepository.save(vehicle));
                })
                .orElse(null);
    }

    @Override
    public boolean deleteVehicle(Long id) {
        Long companyId = getCurrentUser().getCompany().getId();
        if (vehicleRepository.findByIdAndCompanyId(id, companyId).isPresent()) {
            vehicleRepository.deleteById(id);
            return true;
        }
        return false;
    }
}
