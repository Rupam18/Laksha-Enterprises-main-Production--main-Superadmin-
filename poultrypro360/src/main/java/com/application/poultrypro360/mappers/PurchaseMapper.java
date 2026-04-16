package com.application.poultrypro360.mappers;

import com.application.poultrypro360.dto.*;
import com.application.poultrypro360.entities.Purchase;
import org.mapstruct.*;

@Mapper(componentModel = "spring", uses = {ExpenseMapper.class, PurchasePaymentMapper.class})
public interface PurchaseMapper {

    @Mapping(source = "vendor.id", target = "vendorId")
    @Mapping(source = "vendor.name", target = "vendorName")
    @Mapping(source = "vehicle.id", target = "vehicleId")
    @Mapping(source = "vehicle.vehicleNumber", target = "vehicleNumber")
    @Mapping(target = "balance", expression = "java(calculateBalance(purchase))")
    PurchaseDTO toDto(Purchase purchase);

    // Map back from DTO → Entity without accidentally creating transient Vehicle
    @Mapping(target = "vendor.id", source = "vendorId")
    @Mapping(target = "vendor", ignore = true) // will set id below via @AfterMapping
    @Mapping(target = "vehicle", ignore = true) // avoid transient vehicle; vehicle is optional
    @Mapping(target = "payments", ignore = true)
    @Mapping(target = "expenses", ignore = true)
    @Mapping(source = "companyName", target = "companyName") // Explicit mapping for companyName
    @Mapping(source = "notes", target = "notes") // Explicit mapping for notes
    Purchase toEntity(PurchaseDTO dto);

    @AfterMapping
    default void linkVendor(@MappingTarget Purchase purchase, PurchaseDTO dto) {
        if (dto.getVendorId() != null) {
            var v = new com.application.poultrypro360.entities.Vendor();
            v.setId(dto.getVendorId());
            purchase.setVendor(v);
        }
    }
    
    @AfterMapping
    default void setCompanyData(@MappingTarget Purchase purchase, PurchaseDTO dto) {
        if (dto.getNotes() != null) {
            purchase.setNotes(dto.getNotes());
        }
    }

    // Custom balance calculation
    default Double calculateBalance(Purchase purchase) {
        double paid = purchase.getPayments() != null
                ? purchase.getPayments().stream()
                .mapToDouble(p -> p.getAmountPaid() != null ? p.getAmountPaid() : 0.0)
                .sum()
                : 0.0;
        Double totalAmount = purchase.getTotalAmount();
        if (totalAmount == null) {
            return null; // unknown balance if total is missing
        }
        return totalAmount - paid;
    }
}
