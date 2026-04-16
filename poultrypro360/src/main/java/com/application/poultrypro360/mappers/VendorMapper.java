package com.application.poultrypro360.mappers;

import com.application.poultrypro360.dto.VendorDTO;
import com.application.poultrypro360.dto.VendorPaymentDTO;
import com.application.poultrypro360.entities.Vendor;
import com.application.poultrypro360.entities.VendorPayment;
import org.mapstruct.BeanMapping;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;
import org.mapstruct.MappingTarget;
import org.mapstruct.NullValuePropertyMappingStrategy;
import org.mapstruct.factory.Mappers;

import java.util.List;

@Mapper(componentModel = "spring")
public interface VendorMapper {

    VendorMapper INSTANCE = Mappers.getMapper(VendorMapper.class);

    @Mapping(target = "vendorPayments", source = "vendorPayments")
    VendorDTO vendorToVendorDTO(Vendor vendor);

    @Mapping(target = "vendorPayments", source = "vendorPayments")
    Vendor vendorDTOToVendor(VendorDTO vendorDTO);

    @BeanMapping(nullValuePropertyMappingStrategy = NullValuePropertyMappingStrategy.IGNORE)
    @Mapping(target = "purchases", ignore = true)
    @Mapping(target = "vendorPayments", ignore = true)
    void updateVendorFromDTO(VendorDTO vendorDTO, @MappingTarget Vendor vendor);

    // Vendor Payment Mappers
    VendorPaymentDTO vendorPaymentToVendorPaymentDTO(VendorPayment vendorPayment);
    VendorPayment vendorPaymentDTOToVendorPayment(VendorPaymentDTO vendorPaymentDTO);

    List<VendorPaymentDTO> vendorPaymentsToVendorPaymentDTOs(List<VendorPayment> vendorPayments);
    List<VendorPayment> vendorPaymentsDTOToVendorPayments(List<VendorPaymentDTO> vendorPaymentDTOs);
}
