package com.application.poultrypro360.mappers;

import com.application.poultrypro360.dto.RetailSaleDTO;
import com.application.poultrypro360.entities.RetailSale;
import com.application.poultrypro360.entities.Purchase;
import org.mapstruct.*;

@Mapper(componentModel = "spring")
public interface RetailSaleMapper {

	@Mapping(source = "customer.id", target = "customerId")
	@Mapping(source = "purchase.id", target = "purchaseId")
	@Mapping(source = "purchase", target = "purchaseReference", qualifiedByName = "purchaseToReference")
	RetailSaleDTO toDto(RetailSale entity);

	@Mapping(source = "customerId", target = "customer.id")
	@Mapping(target = "purchase", ignore = true) // Ignore purchase mapping - handled in service
	RetailSale toEntity(RetailSaleDTO dto);
	
	@Named("purchaseToReference")
	default String purchaseToReference(Purchase purchase) {
		if (purchase == null) return null;
		String vendorName = "Unknown Vendor";
		if (purchase.getVendor() != null && purchase.getVendor().getName() != null) {
			vendorName = purchase.getVendor().getName();
		}
		return String.format("Purchase #%d - %s", purchase.getId(), vendorName);
	}
}










