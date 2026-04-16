package com.application.poultrypro360.controllers;

import com.application.poultrypro360.dto.VehicleDTO;
import com.application.poultrypro360.responses.ApiResponse;
import com.application.poultrypro360.services.VehicleService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Optional;

@RestController
@RequestMapping("/api/vehicles")
public class VehicleController {

    private final VehicleService vehicleService;

    @Autowired
    public VehicleController(VehicleService vehicleService) {
        this.vehicleService = vehicleService;
    }

    @PostMapping
    public ResponseEntity<ApiResponse<VehicleDTO>> createVehicle(@RequestBody VehicleDTO vehicleDTO) {
        VehicleDTO createdVehicle = vehicleService.createVehicle(vehicleDTO);
        ApiResponse<VehicleDTO> response = ApiResponse.<VehicleDTO>builder()
                .responseCode(HttpStatus.OK.value())
                .responseMessage("Vehicle created successfully")
                .responseData(createdVehicle)
                .build();
        return ResponseEntity.ok(response);
    }

    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<VehicleDTO>> getVehicleById(@PathVariable Long id) {
        Optional<VehicleDTO> vehicle = vehicleService.getVehicleById(id);
        if (vehicle.isPresent()) {
            ApiResponse<VehicleDTO> response = ApiResponse.<VehicleDTO>builder()
                    .responseCode(HttpStatus.OK.value())
                    .responseMessage("Vehicle retrieved successfully")
                    .responseData(vehicle.get())
                    .build();
            return ResponseEntity.ok(response);
        } else {
            ApiResponse<VehicleDTO> response = ApiResponse.<VehicleDTO>builder()
                    .responseCode(HttpStatus.NOT_FOUND.value())
                    .responseMessage("Vehicle not found")
                    .errorCode("VEHICLE_NOT_FOUND")
                    .build();
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(response);
        }
    }

    @GetMapping
    public ResponseEntity<ApiResponse<List<VehicleDTO>>> getAllVehicles() {
        List<VehicleDTO> vehicles = vehicleService.getAllVehicles();
        ApiResponse<List<VehicleDTO>> response = ApiResponse.<List<VehicleDTO>>builder()
                .responseCode(HttpStatus.OK.value())
                .responseMessage("Vehicles retrieved successfully")
                .responseData(vehicles)
                .build();
        return ResponseEntity.ok(response);
    }

    @PutMapping("/{id}")
    public ResponseEntity<ApiResponse<VehicleDTO>> updateVehicle(@PathVariable Long id, @RequestBody VehicleDTO vehicleDTO) {
        VehicleDTO updatedVehicle = vehicleService.updateVehicle(id, vehicleDTO);
        if (updatedVehicle != null) {
            ApiResponse<VehicleDTO> response = ApiResponse.<VehicleDTO>builder()
                    .responseCode(HttpStatus.OK.value())
                    .responseMessage("Vehicle updated successfully")
                    .responseData(updatedVehicle)
                    .build();
            return ResponseEntity.ok(response);
        } else {
            ApiResponse<VehicleDTO> response = ApiResponse.<VehicleDTO>builder()
                    .responseCode(HttpStatus.NOT_FOUND.value())
                    .responseMessage("Vehicle not found")
                    .errorCode("VEHICLE_NOT_FOUND")
                    .build();
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(response);
        }
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<ApiResponse<Void>> deleteVehicle(@PathVariable Long id) {
        boolean deleted = vehicleService.deleteVehicle(id);
        if (deleted) {
            ApiResponse<Void> response = ApiResponse.<Void>builder()
                    .responseCode(HttpStatus.NO_CONTENT.value())
                    .responseMessage("Vehicle deleted successfully")
                    .build();
            return ResponseEntity.noContent().build();
        } else {
            ApiResponse<Void> response = ApiResponse.<Void>builder()
                    .responseCode(HttpStatus.NOT_FOUND.value())
                    .responseMessage("Vehicle not found")
                    .errorCode("VEHICLE_NOT_FOUND")
                    .build();
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(response);
        }
    }
}
