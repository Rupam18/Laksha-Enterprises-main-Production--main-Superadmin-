package com.application.poultrypro360.mappers;

import com.application.poultrypro360.dto.VehicleDTO;
import com.application.poultrypro360.dto.VehiclePurchaseDTO;
import com.application.poultrypro360.entities.Purchase;
import com.application.poultrypro360.entities.Vehicle;
import org.mapstruct.*;

import java.util.List;
import java.util.stream.Collectors;

@Mapper(componentModel = "spring")
public interface VehicleMapper {

    VehicleDTO toDto(Vehicle vehicle);

    Vehicle toEntity(VehicleDTO dto);

    // helper to map purchases list -> VehiclePurchaseDTO list
    default List<VehiclePurchaseDTO> mapPurchases(List<Purchase> purchases) {
        if (purchases == null) return null;
        return purchases.stream()
                .map(p -> VehiclePurchaseDTO.builder()
                        .id(p.getId())
                        .sourceFarm(p.getSourceFarm())
                        .quantity(p.getQuantity())
                        .totalWeight(p.getTotalWeight())
                        .totalAmount(p.getTotalAmount())
                        .build())
                .collect(Collectors.toList());
    }
}