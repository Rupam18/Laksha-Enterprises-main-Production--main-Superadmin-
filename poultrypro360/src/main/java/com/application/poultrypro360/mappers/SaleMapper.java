package com.application.poultrypro360.mappers;

import com.application.poultrypro360.dto.SaleDTO;
import com.application.poultrypro360.dto.SaleInvoiceDTO;
import com.application.poultrypro360.entities.Sale;
import com.application.poultrypro360.entities.SaleInvoice;
import org.mapstruct.*;

@Mapper(componentModel = "spring")
public interface SaleMapper {

    @Mapping(source = "customer.id", target = "customerId")
    @Mapping(source = "vehicle.id", target = "vehicleId")
    SaleDTO toDto(Sale sale);

    @Mapping(source = "customerId", target = "customer.id")
    @Mapping(source = "vehicleId", target = "vehicle.id")
    Sale toEntity(SaleDTO saleDTO);

    // Mapping for SaleInvoice to SaleInvoiceDTO
    SaleInvoiceDTO saleInvoiceToSaleInvoiceDTO(SaleInvoice saleInvoice);
    SaleInvoice saleInvoiceDTOToSaleInvoice(SaleInvoiceDTO saleInvoiceDTO);
}
