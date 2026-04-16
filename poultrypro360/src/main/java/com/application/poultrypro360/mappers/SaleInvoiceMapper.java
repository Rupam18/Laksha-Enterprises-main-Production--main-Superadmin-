package com.application.poultrypro360.mappers;

import com.application.poultrypro360.dto.SaleInvoiceDTO;
import com.application.poultrypro360.entities.SaleInvoice;
import org.mapstruct.*;

@Mapper(componentModel = "spring")
public interface SaleInvoiceMapper {

    SaleInvoiceDTO toDto(SaleInvoice saleInvoice);

    SaleInvoice toEntity(SaleInvoiceDTO saleInvoiceDTO);
}
