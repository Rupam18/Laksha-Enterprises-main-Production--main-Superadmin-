package com.application.poultrypro360.mappers;

import com.application.poultrypro360.dto.SalePaymentDTO;
import com.application.poultrypro360.entities.SalePayment;
import com.application.poultrypro360.entities.Sale;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;

@Mapper(componentModel = "spring")
public interface SalePaymentMapper {

    @Mapping(source = "sale.id", target = "saleId")
    SalePaymentDTO toDTO(SalePayment salePayment);

    @Mapping(target = "id", ignore = true)
    @Mapping(source = "saleId", target = "sale")
    @Mapping(target = "createdAt", ignore = true)
    @Mapping(target = "updatedAt", ignore = true)
    SalePayment toEntity(SalePaymentDTO salePaymentDTO);
    
    default Sale mapSaleIdToSale(Long saleId) {
        if (saleId == null) {
            return null;
        }
        Sale sale = new Sale();
        sale.setId(saleId);
        return sale;
    }
}
