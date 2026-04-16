package com.application.poultrypro360.mappers;

import com.application.poultrypro360.dto.CustomerDTO;
import com.application.poultrypro360.entities.Customer;
import org.mapstruct.*;

@Mapper(componentModel = "spring", unmappedTargetPolicy = ReportingPolicy.IGNORE)
public interface CustomerMapper {

    @Mappings({
        @Mapping(source = "buyerType", target = "buyerType")
    })
    CustomerDTO customerToCustomerDTO(Customer customer);

    @Mappings({
        @Mapping(source = "buyerType", target = "buyerType")
    })
    Customer customerDTOToCustomer(CustomerDTO customerDTO);

    @BeanMapping(nullValuePropertyMappingStrategy = NullValuePropertyMappingStrategy.IGNORE)
    void updateCustomerFromDTO(CustomerDTO dto, @MappingTarget Customer entity);
}