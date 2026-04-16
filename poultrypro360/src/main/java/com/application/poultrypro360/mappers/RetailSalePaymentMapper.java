package com.application.poultrypro360.mappers;

import com.application.poultrypro360.dto.RetailSalePaymentDTO;
import com.application.poultrypro360.entities.RetailSalePayment;
import org.mapstruct.*;

@Mapper(componentModel = "spring")
public interface RetailSalePaymentMapper {

	@Mapping(source = "retailSale.id", target = "retailSaleId")
	RetailSalePaymentDTO toDto(RetailSalePayment entity);

	@Mapping(source = "retailSaleId", target = "retailSale.id")
	RetailSalePayment toEntity(RetailSalePaymentDTO dto);
}






























































