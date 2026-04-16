package com.application.poultrypro360.mappers;

import com.application.poultrypro360.dto.RetailSaleInvoiceDTO;
import com.application.poultrypro360.entities.RetailSaleInvoice;
import org.mapstruct.*;

@Mapper(componentModel = "spring")
public interface RetailSaleInvoiceMapper {

	@Mapping(source = "retailSale.id", target = "retailSaleId")
	RetailSaleInvoiceDTO toDto(RetailSaleInvoice entity);

	@Mapping(source = "retailSaleId", target = "retailSale.id")
	RetailSaleInvoice toEntity(RetailSaleInvoiceDTO dto);
}






























































