package com.application.poultrypro360.mappers;

import com.application.poultrypro360.dto.VendorPaymentDTO;
import com.application.poultrypro360.entities.VendorPayment;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;

@Mapper(componentModel = "spring", uses = {BankAccountMapper.class})
public interface VendorPaymentMapper {

    @Mapping(source = "vendor.id", target = "vendorId")
    @Mapping(source = "bankAccount.id", target = "bankAccountId")
    @Mapping(source = "bankAccount", target = "bankAccount")
    VendorPaymentDTO toDTO(VendorPayment vendorPayment);

    @Mapping(target = "id", ignore = true)
    @Mapping(target = "vendor", ignore = true)
    @Mapping(target = "bankAccount", ignore = true)
    @Mapping(target = "createdAt", ignore = true)
    @Mapping(target = "updatedAt", ignore = true)
    VendorPayment toEntity(VendorPaymentDTO vendorPaymentDTO);
}
