package com.application.poultrypro360.mappers;

import com.application.poultrypro360.dto.MortalityTrackingDTO;
import com.application.poultrypro360.entities.MortalityTracking;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;

@Mapper(componentModel = "spring")
public interface MortalityTrackingMapper {

    @Mapping(source = "purchase.id", target = "purchaseId")
    @Mapping(source = "sale.id", target = "saleId")
    @Mapping(source = "vehicle.id", target = "vehicleId")
    @Mapping(source = "vehicle.vehicleNumber", target = "vehicleNumber")
    MortalityTrackingDTO toDTO(MortalityTracking mortalityTracking);

    @Mapping(target = "purchase", ignore = true)
    @Mapping(target = "sale", ignore = true)
    @Mapping(target = "vehicle", ignore = true)
    @Mapping(target = "createdAt", ignore = true)
    @Mapping(target = "updatedAt", ignore = true)
    MortalityTracking toEntity(MortalityTrackingDTO mortalityTrackingDTO);
}
