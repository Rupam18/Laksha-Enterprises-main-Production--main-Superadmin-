package com.application.poultrypro360.mappers;

import com.application.poultrypro360.dto.PurchasePaymentDTO;
import com.application.poultrypro360.entities.PurchasePayment;
import org.mapstruct.*;

@Mapper(componentModel = "spring")
public interface PurchasePaymentMapper {
    @Mappings({
        @Mapping(target = "purchaseId", source = "purchase.id")
    })
    PurchasePaymentDTO toDto(PurchasePayment entity);

    @Mappings({
        @Mapping(target = "purchase", ignore = true)
    })
    PurchasePayment toEntity(PurchasePaymentDTO dto);
}
