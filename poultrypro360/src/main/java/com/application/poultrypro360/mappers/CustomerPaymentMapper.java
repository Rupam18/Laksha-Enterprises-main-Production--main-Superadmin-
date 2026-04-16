package com.application.poultrypro360.mappers;

import com.application.poultrypro360.dto.CustomerPaymentDTO;
import com.application.poultrypro360.entities.CustomerPayment;
import org.mapstruct.*;

@Mapper(componentModel = "spring", uses = {BankAccountMapper.class})
public interface CustomerPaymentMapper {

    @Mapping(source = "customer.id", target = "customerId")
    @Mapping(source = "bankAccount.id", target = "bankAccountId")
    @Mapping(source = "bankAccount", target = "bankAccount")
    CustomerPaymentDTO toDTO(CustomerPayment customerPayment);

    @Mapping(target = "customer", ignore = true)
    @Mapping(target = "bankAccount", ignore = true)
    CustomerPayment toEntity(CustomerPaymentDTO customerPaymentDTO);
}
